"use client";

import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useManualReducedMotion } from "@/hooks/useReducedMotionPreference";

/**
 * How slow, non-essential ambient loops behave (the hero globe, the IoTDataHub demo's live data,
 * the network backgrounds):
 * - "full": normal speed and pointer effects.
 * - "gentle": the operating system asks for reduced motion (Windows "Show animations" off, macOS
 *   and iOS "Reduce motion", Android "Remove animations"). A loop that shows its own visible
 *   pause button keeps running, slowly and without pointer effects, and starts playing (WCAG
 *   2.2.2: the visitor can pause it). A loop without a pause button shows a still frame.
 * - "off": the visitor turned on the site's own "Reduce motion" switch (footer): still frames
 *   everywhere and no pause buttons, since nothing moves.
 *
 * A visitor's explicit pause is remembered per loop (lib/motion.ts PAUSE_STORAGE_KEYS). Scroll
 * reveals and hover effects are not ambient loops: under either reduced motion setting they become
 * instant (the `reduce` CSS variant and MotionProvider).
 */
export type AmbientMotion = "full" | "gentle" | "off";

const SYSTEM_REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

export function useAmbientMotion(): AmbientMotion {
  const manual = useManualReducedMotion();
  const systemReduced = useMediaQuery(SYSTEM_REDUCED_QUERY);
  if (manual) return "off";
  return systemReduced ? "gentle" : "full";
}
