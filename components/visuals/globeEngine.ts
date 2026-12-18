/**
 * Connected globe engine (connected-globe-hero skill). No React: geometry is pure functions with
 * unit tests, and `GlobeRenderer` draws one frame onto a 2D canvas from a given state.
 *
 * Coordinates: unit sphere, y up, x right, z toward the viewer. Longitude 0 faces the viewer at
 * spin 0; increasing spin turns the globe west to east (the visible surface moves right).
 */
import { globe } from "@/lib/motion";
import { colors, hexToRgb } from "@/lib/tokens";

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const DEG = Math.PI / 180;

export function latLonToVec(latDeg: number, lonDeg: number): Vec3 {
  const lat = latDeg * DEG;
  const lon = lonDeg * DEG;
  return { x: Math.cos(lat) * Math.sin(lon), y: Math.sin(lat), z: Math.cos(lat) * Math.cos(lon) };
}

/** Rotation about the vertical axis (spin). */
export function rotateY(v: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return { x: v.x * c + v.z * s, y: v.y, z: -v.x * s + v.z * c };
}

/** Rotation about the horizontal axis. Positive tilts the north pole toward the viewer. */
export function rotateX(v: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return { x: v.x, y: v.y * c - v.z * s, z: v.y * s + v.z * c };
}

/** Rotation in the screen plane. */
export function rotateZ(v: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return { x: v.x * c - v.y * s, y: v.x * s + v.y * c, z: v.z };
}

/** Globe orientation: spin about y, then pointer yaw, then tilt about x. */
export interface Orientation {
  spin: number;
  tilt: number;
  yaw: number;
}

export function orient(v: Vec3, o: Orientation): Vec3 {
  return rotateX(rotateY(rotateY(v, o.spin), o.yaw), o.tilt);
}

/** Spin that puts a longitude facing the viewer. */
export function spinFacing(lonDeg: number): number {
  return -lonDeg * DEG;
}

/** Angle between two unit vectors (radians). */
export function angleBetween(a: Vec3, b: Vec3): number {
  const dot = Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z));
  return Math.acos(dot);
}

/** Spherical interpolation between two unit vectors. */
export function slerp(a: Vec3, b: Vec3, t: number): Vec3 {
  const omega = angleBetween(a, b);
  if (omega < 1e-6) return { ...a };
  const sinO = Math.sin(omega);
  const ka = Math.sin((1 - t) * omega) / sinO;
  const kb = Math.sin(t * omega) / sinO;
  return { x: a.x * ka + b.x * kb, y: a.y * ka + b.y * kb, z: a.z * ka + b.z * kb };
}

/** Lift of an arc at its midpoint, in sphere radii: longer arcs rise higher. */
export function arcLift(omega: number): number {
  return 0.06 + 0.22 * (omega / Math.PI);
}

/**
 * Great circle arc from `a` to `b`, lifted above the surface in proportion to its length.
 * Returns `samples + 1` points as a flat [x, y, z, ...] array in model space.
 */
export function arcPoints(a: Vec3, b: Vec3, samples: number): Float32Array {
  const out = new Float32Array((samples + 1) * 3);
  const lift = arcLift(angleBetween(a, b));
  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples;
    const p = slerp(a, b, t);
    const h = 1 + lift * Math.sin(Math.PI * t);
    out[i * 3] = p.x * h;
    out[i * 3 + 1] = p.y * h;
    out[i * 3 + 2] = p.z * h;
  }
  return out;
}

/** True when a point (in view space) is hidden behind the globe disc. */
export function isOccluded(v: Vec3): boolean {
  return v.z < 0 && v.x * v.x + v.y * v.y < 1;
}

/**
 * Decode the run-length land rows of lib/globePoints.ts into unit vectors (flat xyz array).
 * Must mirror the grid in scripts/generateGlobePoints.ts.
 */
export function decodeGlobePoints(rows: readonly string[], stepDeg: number): Float32Array {
  const vectors: number[] = [];
  rows.forEach((row, r) => {
    if (!row) return;
    const lat = 90 - stepDeg / 2 - r * stepDeg;
    const count = Math.max(1, Math.floor(360 / (stepDeg / Math.cos(lat * DEG))));
    for (const run of row.split(",")) {
      const [startText, endText] = run.split("-");
      const start = Number(startText);
      const end = endText === undefined ? start : Number(endText);
      for (let i = start; i <= end; i += 1) {
        const v = latLonToVec(lat, -180 + ((i + 0.5) * 360) / count);
        vectors.push(v.x, v.y, v.z);
      }
    }
  });
  return Float32Array.from(vectors);
}

/** A tilted circular orbit around the globe. */
export interface Orbit {
  /** Radius in globe radii (1.15 to 1.35). */
  radius: number;
  /** Inclination of the orbit plane (radians, about x). */
  inclination: number;
  /** Rotation of the orbit plane in the screen plane (radians, about z). */
  node: number;
  /** One revolution, in milliseconds. */
  periodMs: number;
  /** Starting angle (radians). */
  phase: number;
}

/** Position of a body on an orbit at angle `theta`, in view space (before pointer tilt). */
export function orbitPoint(orbit: Orbit, theta: number): Vec3 {
  const flat = { x: Math.cos(theta) * orbit.radius, y: 0, z: Math.sin(theta) * orbit.radius };
  return rotateZ(rotateX(flat, orbit.inclination), orbit.node);
}

/** Orbit angle at a time. */
export function orbitAngle(orbit: Orbit, timeMs: number): number {
  return orbit.phase + ((timeMs % orbit.periodMs) / orbit.periodMs) * Math.PI * 2;
}

/** Packet progress (0..1) on an arc at a time. */
export function packetProgress(periodMs: number, offsetMs: number, timeMs: number): number {
  return ((((timeMs + offsetMs) % periodMs) + periodMs) % periodMs) / periodMs;
}

/** Arc destinations: unlabelled regional points spread across continents (never named). */
export const ARC_TARGETS: readonly (readonly [number, number])[] = [
  [49, 10],
  [10, -2],
  [-26, 25],
  [22, 79],
  [40, -97],
  [-12, -55],
  [33, 108],
  [-25, 134],
];

/** Orbits: periods from the globe motion tokens. */
export const ORBITS: readonly Orbit[] = [
  {
    radius: globe.orbitRadiusMin,
    inclination: 18 * DEG,
    node: 14 * DEG,
    periodMs: globe.orbitPeriodsMs[0],
    phase: 0.4,
  },
  {
    radius: (globe.orbitRadiusMin + globe.orbitRadiusMax) / 2,
    inclination: -26 * DEG,
    node: -22 * DEG,
    periodMs: globe.orbitPeriodsMs[1],
    phase: 2.6,
  },
  {
    radius: globe.orbitRadiusMax,
    inclination: 64 * DEG,
    node: 72 * DEG,
    periodMs: globe.orbitPeriodsMs[2],
    phase: 4.4,
  },
];

/** Deterministic packet timings per arc, inside the token range. */
export function packetTimings(count: number): { periodMs: number; offsetMs: number }[] {
  const span = globe.packetMaxMs - globe.packetMinMs;
  return Array.from({ length: count }, (_, i) => {
    const k = ((i * 7) % count) / Math.max(1, count - 1);
    const periodMs = globe.packetMinMs + span * k;
    return { periodMs, offsetMs: (i * periodMs) / count };
  });
}

/* ---------------------------------------------------------------------------------------------
 * Renderer
 * ------------------------------------------------------------------------------------------- */

export interface GlobeFrame {
  timeMs: number;
  orientation: Orientation;
  /** Draw travelling packets and the Kigali ring (false for the static frame). */
  animated: boolean;
  /** Draw orbit paths (device icons are DOM elements positioned from `orbitBodies`). */
  orbits?: boolean;
  /** Draw the device uplinks: a line from each device to the globe and its data packet. */
  edges?: boolean;
}

export interface OrbitBody {
  x: number;
  y: number;
  /** Behind the globe disc. */
  behind: boolean;
  /** The point of the globe beneath the device (screen pixels) and whether it faces the viewer. */
  surfaceX: number;
  surfaceY: number;
  surfaceVisible: boolean;
}

const CYAN = hexToRgb(colors.cyan400);
const GOLD = hexToRgb(colors.gold400);
const GOLD_SOFT = hexToRgb(colors.gold300);
const NAVY = hexToRgb(colors.neutral950);
const NAVY_RAISED = hexToRgb(colors.neutral800);

function rgba(rgb: readonly [number, number, number], alpha: number): string {
  return `rgba(${String(rgb[0])}, ${String(rgb[1])}, ${String(rgb[2])}, ${alpha.toFixed(3)})`;
}

/** Dot alpha buckets: each bucket is one path and one fill per frame. */
const BUCKETS = 8;
const FRONT_MAX = 0.85;
const REGION_MAX = 0.95;
const BACK_MAX = 0.15;
const ARC_SAMPLES = 48;
/** Packet trail length, in arc samples. */
const TRAIL = 5;

export interface RendererOptions {
  arcs: number;
  orbits: boolean;
}

export class GlobeRenderer {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly points: Float32Array;
  /** 1 for land points within `globe.regionRadiusDeg` of Kigali (drawn in gold). */
  private readonly region: Uint8Array;
  private readonly arcs: Float32Array[];
  private readonly packets: { periodMs: number; offsetMs: number }[];
  private readonly kigali: Vec3;
  private readonly options: RendererOptions;
  private readonly frontStyles: string[];
  private readonly regionStyles: string[];
  private readonly backStyles: string[];
  private size = 0;
  private dpr = 1;
  private uplinks = 0;

  constructor(ctx: CanvasRenderingContext2D, points: Float32Array, options: RendererOptions) {
    this.ctx = ctx;
    this.points = points;
    this.options = options;
    this.kigali = latLonToVec(globe.kigaliLat, globe.kigaliLon);
    const limit = globe.regionRadiusDeg * DEG;
    this.region = new Uint8Array(points.length / 3);
    for (let i = 0; i < points.length; i += 3) {
      const v = { x: points[i] ?? 0, y: points[i + 1] ?? 0, z: points[i + 2] ?? 0 };
      this.region[i / 3] = angleBetween(v, this.kigali) < limit ? 1 : 0;
    }
    this.arcs = ARC_TARGETS.slice(0, options.arcs).map(([lat, lon]) =>
      arcPoints(this.kigali, latLonToVec(lat, lon), ARC_SAMPLES),
    );
    this.packets = packetTimings(this.arcs.length);
    this.frontStyles = Array.from({ length: BUCKETS }, (_, b) =>
      rgba(CYAN, (FRONT_MAX * (b + 1)) / BUCKETS),
    );
    this.regionStyles = Array.from({ length: BUCKETS }, (_, b) =>
      rgba(GOLD, (REGION_MAX * (b + 1)) / BUCKETS),
    );
    this.backStyles = Array.from({ length: BUCKETS }, (_, b) =>
      rgba(CYAN, (BACK_MAX * (b + 1)) / BUCKETS),
    );
  }

  resize(size: number, devicePixelRatio: number): void {
    this.size = size;
    this.dpr = Math.min(globe.maxDpr, Math.max(1, devicePixelRatio));
    const canvas = this.ctx.canvas;
    canvas.width = Math.round(size * this.dpr);
    canvas.height = Math.round(size * this.dpr);
  }

  /** Globe radius in CSS pixels: room for orbits when they are drawn. */
  get radius(): number {
    return (this.size / 2) * (this.options.orbits ? 0.66 : 0.9);
  }

  /**
   * Device positions for the DOM icons (CSS pixels from the canvas top left), two per orbit in
   * orbit order, with the point of the globe directly beneath each one.
   */
  orbitBodies(frame: GlobeFrame): OrbitBody[] {
    if (!this.options.orbits) return [];
    const c = this.size / 2;
    const r = this.radius;
    const view = (v: Vec3): Vec3 =>
      rotateX(rotateY(v, frame.orientation.yaw), frame.orientation.tilt - globe.staticTiltDeg * DEG);
    const bodies: OrbitBody[] = [];
    for (const orbit of ORBITS) {
      for (let k = 0; k < globe.devicesPerOrbit; k += 1) {
        const theta = orbitAngle(orbit, frame.timeMs) + (k * Math.PI * 2) / globe.devicesPerOrbit;
        const raw = orbitPoint(orbit, theta);
        const p = view(raw);
        const length = Math.hypot(raw.x, raw.y, raw.z) || 1;
        const n = view({ x: raw.x / length, y: raw.y / length, z: raw.z / length });
        bodies.push({
          x: c + p.x * r,
          y: c - p.y * r,
          behind: isOccluded(p) || p.z < 0,
          surfaceX: c + n.x * r,
          surfaceY: c - n.y * r,
          surfaceVisible: n.z > 0.05,
        });
      }
    }
    return bodies;
  }

  draw(frame: GlobeFrame): void {
    const { ctx } = this;
    const size = this.size;
    if (size === 0) return;
    const c = size / 2;
    const r = this.radius;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const orbits = this.options.orbits && frame.orbits !== false;
    if (orbits) this.drawOrbits(frame, c, r, true);

    // Atmosphere: a soft cyan halo just outside the disc.
    const halo = ctx.createRadialGradient(c, c, r * 0.92, c, c, r * 1.22);
    halo.addColorStop(0, rgba(CYAN, 0.22));
    halo.addColorStop(1, rgba(CYAN, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(c, c, r * 1.22, 0, Math.PI * 2);
    ctx.fill();

    // Disc: navy body lit from the upper left, so far-side items read as behind.
    const body = ctx.createRadialGradient(c - r * 0.4, c - r * 0.45, r * 0.05, c, c, r);
    body.addColorStop(0, rgba(NAVY_RAISED, 1));
    body.addColorStop(1, rgba(NAVY, 1));
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.fill();

    this.drawDots(frame.orientation, c, r);

    // Rim light on the upper left edge.
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = rgba(CYAN, 0.45);
    ctx.beginPath();
    ctx.arc(c, c, r - 0.75, Math.PI * 1.02, Math.PI * 1.62);
    ctx.stroke();

    this.drawArcs(frame, c, r);
    this.drawKigali(frame, c, r);

    if (orbits) this.drawOrbits(frame, c, r, false);
    if (orbits && frame.edges === true) this.drawUplinks(frame);
    else this.uplinks = 0;
  }

  /** Number of device uplinks drawn in the last frame (for tests and diagnostics). */
  get edgeCount(): number {
    return this.uplinks;
  }

  /**
   * Device uplinks: every device in front of the globe is linked to the point beneath it, and a
   * gold data packet travels the link toward the globe once per `globe.uplinkPeriodMs`. When it
   * lands, a small ring marks the arrival: the device has sent its reading to the platform.
   */
  private drawUplinks(frame: GlobeFrame): void {
    const { ctx } = this;
    const bodies = this.orbitBodies(frame);
    let drawn = 0;
    bodies.forEach((body, index) => {
      if (body.behind || !body.surfaceVisible) return;
      drawn += 1;
      const gradient = ctx.createLinearGradient(body.x, body.y, body.surfaceX, body.surfaceY);
      gradient.addColorStop(0, rgba(CYAN, 0.55));
      gradient.addColorStop(1, rgba(CYAN, 0.12));
      ctx.lineWidth = 1;
      ctx.strokeStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(body.x, body.y);
      ctx.lineTo(body.surfaceX, body.surfaceY);
      ctx.stroke();
      if (!frame.animated) return;
      const offset = (index * globe.uplinkPeriodMs) / bodies.length;
      const t = packetProgress(globe.uplinkPeriodMs, offset, frame.timeMs);
      const travel = Math.min(1, t / 0.7);
      const x = body.x + (body.surfaceX - body.x) * travel;
      const y = body.y + (body.surfaceY - body.y) * travel;
      if (t < 0.7) {
        this.glowDot(x, y, 2, 1);
      } else {
        // Arrival: a ring that grows and fades over the rest of the period.
        const k = (t - 0.7) / 0.3;
        ctx.lineWidth = 1.25;
        ctx.strokeStyle = rgba(GOLD, 0.8 * (1 - k));
        ctx.beginPath();
        ctx.arc(body.surfaceX, body.surfaceY, 2 + 8 * k, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
    this.uplinks = drawn;
  }

  /** A small gold dot with a soft halo (two fills; cheaper than canvas shadows). */
  private glowDot(x: number, y: number, radius: number, alpha: number): void {
    const { ctx } = this;
    ctx.fillStyle = rgba(GOLD_SOFT, 0.22 * alpha);
    ctx.beginPath();
    ctx.arc(x, y, radius * 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = rgba(GOLD, alpha);
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawDots(o: Orientation, c: number, r: number): void {
    const { ctx, points, region } = this;
    const cosS = Math.cos(o.spin + o.yaw);
    const sinS = Math.sin(o.spin + o.yaw);
    const cosT = Math.cos(o.tilt);
    const sinT = Math.sin(o.tilt);
    const front: Path2D[] = [];
    const gold: Path2D[] = [];
    const back: Path2D[] = [];
    for (let b = 0; b < BUCKETS; b += 1) {
      front[b] = new Path2D();
      gold[b] = new Path2D();
      back[b] = new Path2D();
    }
    const dot = 1.8;
    const half = dot / 2;
    for (let i = 0; i < points.length; i += 3) {
      const px = points[i] ?? 0;
      const py = points[i + 1] ?? 0;
      const pz = points[i + 2] ?? 0;
      // Spin (about y), then tilt (about x).
      const x1 = px * cosS + pz * sinS;
      const z1 = -px * sinS + pz * cosS;
      const y2 = py * cosT - z1 * sinT;
      const z2 = py * sinT + z1 * cosT;
      const sx = c + x1 * r;
      const sy = c - y2 * r;
      if (z2 >= 0) {
        // Front: fade in near the edge.
        const k = Math.min(1, z2 / 0.35);
        const b = Math.min(BUCKETS - 1, Math.floor(k * BUCKETS));
        (region[i / 3] === 1 ? gold : front)[b]?.rect(sx - half, sy - half, dot, dot);
      } else {
        // Back: skip dots past 70% of the radius (they crowd the rim).
        if (x1 * x1 + y2 * y2 > 0.49) continue;
        const k = Math.min(1, -z2 / 0.6);
        const b = Math.min(BUCKETS - 1, Math.floor(k * BUCKETS));
        back[b]?.rect(sx - half, sy - half, 1.2, 1.2);
      }
    }
    const fill = (paths: Path2D[], styles: string[]): void => {
      for (let b = 0; b < BUCKETS; b += 1) {
        const path = paths[b];
        if (!path) continue;
        ctx.fillStyle = styles[b] ?? "transparent";
        ctx.fill(path);
      }
    };
    fill(back, this.backStyles);
    fill(front, this.frontStyles);
    fill(gold, this.regionStyles);
  }

  private project(x: number, y: number, z: number, o: Orientation): Vec3 {
    return orient({ x, y, z }, o);
  }

  private drawArcs(frame: GlobeFrame, c: number, r: number): void {
    const { ctx } = this;
    this.arcs.forEach((arc, index) => {
      const path = new Path2D();
      let pen = false;
      let visibleSeen = false;
      for (let i = 0; i < arc.length; i += 3) {
        const p = this.project(arc[i] ?? 0, arc[i + 1] ?? 0, arc[i + 2] ?? 0, frame.orientation);
        const sx = c + p.x * r;
        const sy = c - p.y * r;
        if (isOccluded(p)) {
          pen = false;
          continue;
        }
        visibleSeen = true;
        if (pen) path.lineTo(sx, sy);
        else path.moveTo(sx, sy);
        pen = true;
      }
      if (!visibleSeen) return;
      // Glow: a wide faint stroke under a thin bright one.
      ctx.lineWidth = 4;
      ctx.strokeStyle = rgba(CYAN, 0.08);
      ctx.stroke(path);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = rgba(CYAN, 0.55);
      ctx.stroke(path);

      if (!frame.animated) return;
      const timing = this.packets[index];
      if (!timing) return;
      const t = packetProgress(timing.periodMs, timing.offsetMs, frame.timeMs);
      const samples = arc.length / 3 - 1;
      const head = Math.min(samples, Math.floor(t * samples));
      const fade = Math.min(1, t * 6, (1 - t) * 6);
      // Trail: the samples behind the head, fading out.
      for (let k = TRAIL; k >= 1; k -= 1) {
        const at = Math.max(0, head - k) * 3;
        const p = this.project(arc[at] ?? 0, arc[at + 1] ?? 0, arc[at + 2] ?? 0, frame.orientation);
        if (isOccluded(p)) continue;
        ctx.fillStyle = rgba(GOLD, 0.5 * fade * (1 - k / (TRAIL + 1)));
        ctx.beginPath();
        ctx.arc(c + p.x * r, c - p.y * r, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
      const at = head * 3;
      const p = this.project(arc[at] ?? 0, arc[at + 1] ?? 0, arc[at + 2] ?? 0, frame.orientation);
      if (isOccluded(p)) return;
      this.glowDot(c + p.x * r, c - p.y * r, 2.2, fade);
    });
  }

  private drawKigali(frame: GlobeFrame, c: number, r: number): void {
    const { ctx } = this;
    const p = orient(this.kigali, frame.orientation);
    if (p.z < -0.05) return;
    const sx = c + p.x * r;
    const sy = c - p.y * r;
    const edge = Math.min(1, Math.max(0, p.z / 0.2));
    if (frame.animated) {
      // Two rings half a period apart.
      for (const shift of [0, 0.5]) {
        const k = ((frame.timeMs / globe.kigaliPulseMs + shift) % 1 + 1) % 1;
        const ring =
          globe.kigaliNodePx / 2 + ((globe.kigaliRingMaxPx - globe.kigaliNodePx) / 2) * k;
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = rgba(GOLD, 0.85 * (1 - k) * edge);
        ctx.beginPath();
        ctx.arc(sx, sy, ring, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    this.glowDot(sx, sy, globe.kigaliNodePx / 2, edge);
  }

  private drawOrbits(frame: GlobeFrame, c: number, r: number, behind: boolean): void {
    const { ctx } = this;
    ctx.lineWidth = 1;
    ctx.strokeStyle = rgba(CYAN, behind ? 0.1 : 0.22);
    const segments = 72;
    for (const orbit of ORBITS) {
      ctx.beginPath();
      let pen = false;
      for (let i = 0; i <= segments; i += 1) {
        const p = rotateX(
          rotateY(orbitPoint(orbit, (i / segments) * Math.PI * 2), frame.orientation.yaw),
          frame.orientation.tilt - globe.staticTiltDeg * DEG,
        );
        const isBehind = p.z < 0;
        if (isBehind !== behind) {
          pen = false;
          continue;
        }
        const sx = c + p.x * r;
        const sy = c - p.y * r;
        if (pen) ctx.lineTo(sx, sy);
        else ctx.moveTo(sx, sy);
        pen = true;
      }
      ctx.stroke();
    }
  }
}
