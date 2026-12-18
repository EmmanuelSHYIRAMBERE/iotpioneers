/**
 * Single source of truth for motion. Components import from here and never hardcode durations,
 * easings, staggers or distances.
 *
 * The system (docs/05_design_system.md): buttons 150ms, cards 200ms, section reveals 250ms, all
 * ease-out; reveals fade up 16px, once. Ambient loops (the globe, live data ticks, network
 * backgrounds, pulses) have their own periods below; they pause off screen and in hidden tabs.
 *
 * Reduced motion (second improvement pass, see hooks/useAmbientMotion.ts):
 * - the system setting (for example Windows "Show animations" off): transitions, scroll reveals
 *   and hover effects become instant; slow ambient loops that carry a visible pause control keep
 *   running gently (the `gentle` values below); loops without a pause control show a still frame;
 * - the site's own "Reduce motion" switch (footer): everything is still, loops included.
 */
import type { Transition } from "motion/react";

/** The three UI durations, in milliseconds. */
export const duration = {
  button: 150,
  card: 200,
  reveal: 250,
} as const;

/** Ease-out for every UI transition; the sine curve is for ambient loops only. */
export const ease = {
  out: [0.22, 1, 0.36, 1],
  inOutSine: [0.37, 0, 0.63, 1],
} as const satisfies Record<string, readonly [number, number, number, number]>;

export type EaseName = keyof typeof ease;

/** CSS cubic-bezier strings for CSS transitions and keyframes. */
export function cssEase(name: EaseName): string {
  return `cubic-bezier(${ease[name].join(", ")})`;
}

/** Convert milliseconds to the seconds Motion for React expects. */
export function s(ms: number): number {
  return ms / 1000;
}

/** Motion for React transitions: short fixed tweens, never springs. */
export const transition = {
  button: { type: "tween", duration: s(duration.button), ease: ease.out },
  card: { type: "tween", duration: s(duration.card), ease: ease.out },
  reveal: { type: "tween", duration: s(duration.reveal), ease: ease.out },
} as const satisfies Record<string, Transition>;

/**
 * Component timings in milliseconds. The transitions use the three durations above; the rest are
 * holds, intervals and loop periods, not transitions.
 */
export const timing = {
  /* Transitions */
  menuOpen: duration.reveal,
  menuClose: duration.card,
  menuLinkIn: duration.reveal,
  dropdown: duration.card,
  dataTween: duration.reveal,
  chartDraw: duration.reveal,
  illustrationOut: duration.button,
  illustrationDraw: duration.reveal,
  illustrationCrossfade: duration.reveal,
  solutionBar: duration.card,
  solutionPanel: duration.card,
  shopOut: duration.button,
  shopIn: duration.reveal,
  copyPop: duration.button,
  reducedFade: duration.button,
  /** Canvas fade-in once a heavy visual is ready (globe, network). */
  canvasFade: duration.reveal,
  /* Holds, intervals and loop periods */
  menuStagger: 40,
  copied: 1600,
  dataTick: 2000,
  deviceConnectGap: 250,
  /** Anchor arrival underline: 250ms grow, hold, 250ms fade. */
  anchorHighlight: 900,
  illustrationPulse: 2400,
} as const;

/** Distances in pixels (and one starting scale). */
export const distance = {
  /** Section reveal rise. */
  reveal: 16,
  /** Menu links and small entrances. */
  enter: 16,
  /** Card hover lift. */
  lift: 4,
  small: 8,
  large: 24,
  /** Copy to clipboard check pop starting scale. */
  copyPopFrom: 0.6,
} as const;

/** Staggers in milliseconds. */
export const stagger = {
  cards: 60,
  items: 60,
  rows: 60,
  pills: 40,
} as const;

/** Maximum number of items that get their own stagger step; the rest appear with the last. */
export const MAX_STAGGERED_ITEMS = 6;

/**
 * Stagger delay for item i (seconds), capped so long lists do not drag on. Section reveals are CSS
 * (components/ui/Reveal.tsx applies the same cap); this is for Motion for React sequences.
 */
export function staggerDelay(index: number, stepMs: number): number {
  return s(Math.min(index, MAX_STAGGERED_ITEMS - 1) * stepMs);
}

/** localStorage key for the footer's "Reduce motion" switch (the site's own setting). */
export const REDUCE_MOTION_STORAGE_KEY = "iotp-reduce-motion";

/**
 * localStorage keys that remember a visitor's explicit pause of one ambient loop (WCAG 2.2.2),
 * so a paused loop stays paused on the next visit. Absent means playing.
 */
export const PAUSE_STORAGE_KEYS = {
  globe: "iotp-globe-paused",
  liveData: "iotp-live-data-paused",
  network: "iotp-network-paused",
} as const;

/**
 * Ambient loops under the system's reduced motion setting ("gentle" mode, hooks/useAmbientMotion).
 * Each of these loops shows its own pause button in this mode.
 */
export const gentle = {
  /** Network background drift, as a fraction of normal speed. */
  networkSpeed: 0.5,
  /** Live demo data tick (normally timing.dataTick). */
  dataTickMs: 4000,
} as const;

/** localStorage key for the header theme toggle ("light" or "dark"; absent = follow the system). */
export const THEME_STORAGE_KEY = "iotp-theme";

/** Connected globe (connected-globe-hero skill). */
export const globe = {
  /** One full turn, west to east (normal motion). */
  turnMs: 40_000,
  /**
   * Under the system's reduced motion setting ("gentle" mode) the globe keeps turning slowly, one
   * turn in 75s, and its orbits, uplink packets and Kigali ring run at `gentleTimeScale` of their
   * normal speed. The pause button stays visible (WCAG 2.2.2). Only the visitor's pause or the
   * site's own "Reduce motion" switch freezes it; without JavaScript the still frame shows.
   */
  gentleTurnMs: 75_000,
  gentleTimeScale: 0.6,
  /**
   * Devices: two per orbit, each linked to the point of the globe beneath it while it is in
   * front. A data packet travels each link toward the globe once per period (offset per device).
   */
  devicesPerOrbit: 2,
  uplinkPeriodMs: 2200,
  /** Land dots within this angle of Kigali are drawn in gold, so Africa reads first. */
  regionRadiusDeg: 38,
  /** Kigali ring grows from 6px to 28px and fades over this period. */
  kigaliPulseMs: 2400,
  kigaliNodePx: 6,
  kigaliRingMaxPx: 28,
  kigaliLat: -1.95,
  kigaliLon: 30.06,
  /** Packet travel period range per arc. */
  packetMinMs: 3000,
  packetMaxMs: 6000,
  arcsDesktop: 8,
  arcsMobile: 4,
  /** Orbits at this multiple of the globe radius. */
  orbitRadiusMin: 1.15,
  orbitRadiusMax: 1.35,
  /** Pointer tilt toward the cursor and its smoothing factor. */
  pointerTiltMaxDeg: 10,
  pointerSmoothing: 0.08,
  /** Touch drag inertia decay. */
  dragDecayMs: 1200,
  /** Static frame tilt (the still frame: no JavaScript, a pause or the site's motion switch). */
  staticTiltDeg: 20,
  /** Frame rate caps. */
  fpsDesktop: 60,
  fpsLow: 30,
  /** Average draw cost (ms) above which the globe drops to fpsLow for the session. */
  drawBudgetMs: 6,
  /** Device pixel ratio cap. */
  maxDpr: 2,
  /** Rendered diameter (px). */
  sizeDesktop: 520,
  sizeTablet: 360,
  sizeMobile: 300,
  /** Orbit periods, inner to outer (the outer orbit matches one globe turn). */
  orbitPeriodsMs: [24_000, 32_000, 40_000],
} as const;
