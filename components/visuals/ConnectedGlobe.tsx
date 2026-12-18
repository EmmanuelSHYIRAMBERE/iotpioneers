"use client";

import { useEffect, useRef, type ComponentType } from "react";
import {
  Cloud,
  Cpu,
  Droplets,
  Router,
  Thermometer,
  Wifi,
  type LucideProps,
} from "lucide-react";
import { useAmbientMotion, type AmbientMotion } from "@/hooks/useAmbientMotion";
import { useInView } from "@/hooks/useInView";
import { mediaQueries, useMediaQuery } from "@/hooks/useMediaQuery";
import { usePageVisibility } from "@/hooks/usePageVisibility";
import { cn } from "@/lib/cn";
import { globe, timing } from "@/lib/motion";
import { ICON_STROKE } from "@/lib/tokens";
import { StaticGlobe } from "./StaticNetwork";
import {
  decodeGlobePoints,
  GlobeRenderer,
  spinFacing,
  type GlobeFrame,
  type Orientation,
} from "./globeEngine";

export interface ConnectedGlobeProps {
  /** Mobile composition: no orbits, 4 arcs, 30 frames per second. */
  compact: boolean;
  /** Paused by the visitor (the hero's pause button, WCAG 2.2.2): holds the current frame. */
  paused?: boolean;
  className?: string;
}

/**
 * The devices on the orbits, two per orbit in orbit order (globe.devicesPerOrbit): sensors and a
 * microcontroller collect readings, Wi-Fi and a gateway carry them, the cloud is the platform.
 */
const DEVICE_ICONS: readonly ComponentType<LucideProps>[] = [
  Thermometer,
  Wifi,
  Droplets,
  Router,
  Cpu,
  Cloud,
];
const DEG = Math.PI / 180;
/** Pixels of horizontal movement before a touch counts as a drag (vertical scroll stays free). */
const DRAG_SLOP = 8;
/** Horizontal must dominate vertical by this factor to start a drag. */
const DRAG_DOMINANCE = 1.5;

type GlobeState = "loading" | "running" | "paused" | "static";

/**
 * Motion modes (hooks/useAmbientMotion; second improvement pass, replacing "all motion off under
 * reduced motion", which left the globe frozen for every visitor with Windows "Show animations"
 * off):
 * - "full": one turn in 40s, orbiting devices with their uplinks and data packets, arc packets,
 *   pointer tilt and touch drag.
 * - "gentle" (the system's reduced motion setting): one turn in 75s, orbits, uplink packets and
 *   the Kigali ring at 0.6 of their speed, 30 frames per second, no pointer tilt or drag. The
 *   hero's pause button stays visible.
 * - "off" (the site's own "Reduce motion" switch): the still frame, Kigali facing, arcs and device
 *   links drawn, nothing moving.
 * The hero's pause button (remembered between visits) holds the current frame in either moving
 * mode.
 */
type GlobeMode = AmbientMotion;

interface DrawOptions {
  animated: boolean;
  orbits: boolean;
  edges: boolean;
}

/** The still frame: devices, arcs and device links drawn, no packets or rings. */
const STILL_FRAME: DrawOptions = { animated: false, orbits: true, edges: true };

function markState(wrapper: HTMLElement | null, value: GlobeState): void {
  wrapper?.setAttribute("data-globe-state", value);
}

/**
 * The hero's connected globe (connected-globe-hero skill): Canvas 2D dotted Earth with Kigali as
 * the origin of every arc. Decorative and hidden from assistive technology. It turns continuously
 * and pauses off screen, in a hidden tab or from the hero's pause button, resuming from the same
 * angle. See `GlobeMode` for the reduced motion behaviour. `data-globe-mode` reports "full",
 * "gentle" or "off"; `data-globe-state` reports "loading", "running", "paused" or "static";
 * `data-globe-angle` (radians) and `data-globe-edges` support tests.
 */
export default function ConnectedGlobe({
  compact,
  paused = false,
  className,
}: ConnectedGlobeProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const staticRef = useRef<HTMLDivElement>(null);
  const iconRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const rendererRef = useRef<GlobeRenderer | null>(null);
  const drawRef = useRef<((options: DrawOptions) => void) | null>(null);
  const stateRef = useRef({
    elapsed: 0,
    /** Accumulated rotation (radians): pausing or switching modes never jumps. */
    angle: 0,
    dragSpin: 0,
    velocity: 0,
    tiltOffset: 0,
    yawOffset: 0,
    targetTilt: 0,
    targetYaw: 0,
  });

  /** The last frame's options, so a resize repaints the same kind of frame (a still stays whole). */
  const lastDrawRef = useRef<DrawOptions>(STILL_FRAME);

  const inView = useInView(wrapperRef, { amount: 0 });
  const pageVisible = usePageVisibility();
  const mode: GlobeMode = useAmbientMotion();
  /** Pointer tilt and touch drag only at full motion. */
  const interactive = mode === "full";
  const finePointer = useMediaQuery(mediaQueries.finePointer);

  // Load the point data lazily and build the renderer.
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let cancelled = false;
    let observer: ResizeObserver | null = null;

    void import("@/lib/globePoints").then(({ GLOBE_ROWS, GLOBE_STEP_DEG }) => {
      if (cancelled) return;
      const renderer = new GlobeRenderer(ctx, decodeGlobePoints(GLOBE_ROWS, GLOBE_STEP_DEG), {
        arcs: compact ? globe.arcsMobile : globe.arcsDesktop,
        orbits: !compact,
      });
      rendererRef.current = renderer;

      const draw = ({ animated, orbits, edges }: DrawOptions): void => {
        lastDrawRef.current = { animated, orbits, edges };
        const s = stateRef.current;
        const orientation: Orientation = {
          spin: spinFacing(globe.kigaliLon) + s.angle + s.dragSpin,
          tilt: globe.staticTiltDeg * DEG + s.tiltOffset,
          yaw: s.yawOffset,
        };
        const frame: GlobeFrame = { timeMs: s.elapsed, orientation, animated, orbits, edges };
        renderer.draw(frame);
        wrapper.dataset.globeAngle = s.angle.toFixed(4);
        wrapper.dataset.globeEdges = String(renderer.edgeCount);
        const bodies = renderer.orbitBodies(frame);
        bodies.forEach((body, index) => {
          const icon = iconRefs.current[index];
          if (!icon) return;
          if (!orbits) {
            icon.style.opacity = "0";
            return;
          }
          const scale = body.behind ? 0.85 : 1;
          icon.style.transform = `translate3d(${body.x.toFixed(1)}px, ${body.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${String(scale)})`;
          icon.style.opacity = body.behind ? "0.6" : "1";
          icon.style.zIndex = body.behind ? "0" : "2";
        });
      };
      drawRef.current = draw;

      observer = new ResizeObserver(() => {
        renderer.resize(wrapper.clientWidth, window.devicePixelRatio || 1);
        // Repaint the last kind of frame: a paused or still globe keeps its devices and links.
        draw(lastDrawRef.current);
      });
      observer.observe(wrapper);
      // Reveal the canvas and retire the static frame directly: a DOM sync, not React state.
      canvas.style.opacity = "1";
      if (staticRef.current) staticRef.current.style.opacity = "0";
      wrapper.setAttribute("data-globe-ready", "true");
      if (wrapper.getAttribute("data-globe-state") === "loading") markState(wrapper, "paused");
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      rendererRef.current = null;
      drawRef.current = null;
    };
  }, [compact]);

  // Run while in view, the tab is visible and the visitor has not paused it. The site's own
  // "Reduce motion" switch ("off") paints the still frame.
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    let frameId = 0;
    let readyPoll = 0;

    if (mode === "off") {
      // Still frame: Kigali facing, tilted, arcs and device links drawn, no packets.
      const paint = (): void => {
        const draw = drawRef.current;
        if (!draw) {
          readyPoll = requestAnimationFrame(paint);
          return;
        }
        const s = stateRef.current;
        s.elapsed = 0;
        s.angle = 0;
        s.dragSpin = 0;
        s.velocity = 0;
        s.tiltOffset = 0;
        s.yawOffset = 0;
        draw(STILL_FRAME);
        markState(wrapper, "static");
      };
      paint();
      return () => {
        cancelAnimationFrame(readyPoll);
      };
    }

    if (!inView || !pageVisible || paused) {
      markState(wrapper, drawRef.current ? "paused" : "loading");
      return;
    }

    // "gentle" (the system's reduced motion setting): a slower turn and slower orbits and packets.
    const gentle = mode === "gentle";
    const turnMs = gentle ? globe.gentleTurnMs : globe.turnMs;
    const timeScale = gentle ? globe.gentleTimeScale : 1;
    const lowPower =
      gentle ||
      compact ||
      (typeof navigator !== "undefined" && (navigator.hardwareConcurrency || 8) <= 4);
    // Adaptive frame rate: start at 60fps (30 on phones, 4 or fewer cores and gentle motion) and
    // drop to 30 for the rest of the session if the average draw cost over 60 frames exceeds the
    // budget. It only lowers the frame rate; the loop itself never stops while the globe is visible.
    let minInterval = 1000 / (lowPower ? globe.fpsLow : globe.fpsDesktop);
    let last = performance.now();
    let stats = { frames: 0, total: 0, max: 0 };

    const loop = (now: number): void => {
      frameId = requestAnimationFrame(loop);
      const draw = drawRef.current;
      if (!draw) {
        last = now;
        return;
      }
      const delta = now - last;
      if (delta < minInterval - 1) return;
      last = now;
      const dt = Math.min(delta, 50);
      const s = stateRef.current;
      s.elapsed += dt * timeScale;
      s.angle += (dt / turnMs) * Math.PI * 2;
      // Touch inertia decays over about dragDecayMs.
      if (Math.abs(s.velocity) > 1e-5) {
        s.dragSpin += s.velocity * dt;
        s.velocity *= Math.exp(-dt / (globe.dragDecayMs / 3));
      }
      s.tiltOffset += (s.targetTilt - s.tiltOffset) * globe.pointerSmoothing;
      s.yawOffset += (s.targetYaw - s.yawOffset) * globe.pointerSmoothing;
      const t0 = performance.now();
      draw({ animated: true, orbits: true, edges: true });
      const cost = performance.now() - t0;
      stats.frames += 1;
      stats.total += cost;
      stats.max = Math.max(stats.max, cost);
      if (stats.frames >= 60) {
        const average = stats.total / stats.frames;
        if (average > globe.drawBudgetMs) {
          minInterval = 1000 / globe.fpsLow;
          wrapper.dataset.globeFps = String(globe.fpsLow);
        }
        wrapper.dataset.frameAvgMs = average.toFixed(2);
        wrapper.dataset.frameMaxMs = stats.max.toFixed(2);
        stats = { frames: 0, total: 0, max: 0 };
      }
    };
    markState(wrapper, "running");
    frameId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [mode, inView, pageVisible, paused, compact]);

  // Pointer tilt toward the cursor (fine pointers) and horizontal touch drag with inertia, at full
  // motion only.
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || !interactive) return;
    const s = stateRef.current;

    const onMove = (event: PointerEvent): void => {
      if (event.pointerType !== "mouse") return;
      const rect = wrapper.getBoundingClientRect();
      const nx = Math.max(
        -1,
        Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / (window.innerWidth / 2)),
      );
      const ny = Math.max(
        -1,
        Math.min(1, (event.clientY - (rect.top + rect.height / 2)) / (window.innerHeight / 2)),
      );
      s.targetYaw = nx * globe.pointerTiltMaxDeg * DEG;
      s.targetTilt = ny * globe.pointerTiltMaxDeg * DEG;
    };
    if (finePointer) window.addEventListener("pointermove", onMove, { passive: true });

    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastT = 0;
    let tracking = false;
    let dragging = false;
    const onDown = (event: PointerEvent): void => {
      if (event.pointerType === "mouse") return;
      tracking = true;
      dragging = false;
      startX = event.clientX;
      startY = event.clientY;
      lastX = event.clientX;
      lastT = event.timeStamp;
      s.velocity = 0;
    };
    const onTouchMove = (event: PointerEvent): void => {
      if (!tracking) return;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (!dragging) {
        if (Math.abs(dx) < DRAG_SLOP || Math.abs(dx) < Math.abs(dy) * DRAG_DOMINANCE) return;
        dragging = true;
      }
      const step = event.clientX - lastX;
      const dt = Math.max(1, event.timeStamp - lastT);
      const perPixel = Math.PI / Math.max(1, wrapper.clientWidth);
      s.dragSpin += step * perPixel;
      s.velocity = (step * perPixel) / dt;
      lastX = event.clientX;
      lastT = event.timeStamp;
    };
    const onUp = (): void => {
      tracking = false;
      dragging = false;
    };
    wrapper.addEventListener("pointerdown", onDown, { passive: true });
    wrapper.addEventListener("pointermove", onTouchMove, { passive: true });
    wrapper.addEventListener("pointerup", onUp, { passive: true });
    wrapper.addEventListener("pointercancel", onUp, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      wrapper.removeEventListener("pointerdown", onDown);
      wrapper.removeEventListener("pointermove", onTouchMove);
      wrapper.removeEventListener("pointerup", onUp);
      wrapper.removeEventListener("pointercancel", onUp);
      s.targetTilt = 0;
      s.targetYaw = 0;
      s.velocity = 0;
    };
  }, [interactive, finePointer]);

  const fadeMs = mode === "full" ? timing.canvasFade : timing.reducedFade;

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      data-globe-state="loading"
      data-globe-mode={mode}
      className={cn("relative aspect-square w-full touch-pan-y select-none", className)}
    >
      <div
        ref={staticRef}
        className="absolute inset-0 transition-opacity ease-out"
        style={{ transitionDuration: `${String(fadeMs)}ms` }}
      >
        <StaticGlobe compact={compact} />
      </div>
      {!compact
        ? DEVICE_ICONS.map((Icon, index) => (
            <span
              key={index}
              ref={(node) => {
                iconRefs.current[index] = node;
              }}
              className="pointer-events-none absolute top-0 left-0 flex size-10 items-center justify-center rounded-md border border-line-strong bg-raised text-accent-text opacity-0 shadow-md"
            >
              <Icon size={18} strokeWidth={ICON_STROKE} />
            </span>
          ))
        : null}
      <canvas
        ref={canvasRef}
        className="relative z-[1] h-full w-full opacity-0 transition-opacity ease-out"
        style={{ transitionDuration: `${String(fadeMs)}ms` }}
      />
    </div>
  );
}
