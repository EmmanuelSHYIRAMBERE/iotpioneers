"use client";

import { setManualReducedMotion, useManualReducedMotion } from "@/hooks/useReducedMotionPreference";
import { cn } from "@/lib/cn";

/**
 * The site's own "Reduce motion" switch (footer). Stored in localStorage (inside try and catch)
 * and applied site wide: transitions and reveals become instant and every ambient loop (the
 * globe, live demo data, network backgrounds) shows a still frame. The system's reduced motion
 * setting alone keeps those loops running gently with their pause buttons visible
 * (hooks/useAmbientMotion.ts).
 */
export function ReduceMotionToggle() {
  const on = useManualReducedMotion();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => {
        setManualReducedMotion(!on);
      }}
      className="group inline-flex min-h-11 items-center gap-3 text-small text-fg-muted transition-colors duration-200 hover:text-fg"
    >
      <span
        aria-hidden="true"
        className={cn(
          "relative h-5 w-9 rounded-full border transition-colors duration-200",
          on ? "border-accent bg-accent/20" : "border-line-strong bg-subtle",
        )}
      >
        <span
          className={cn(
            "absolute top-1/2 left-0.5 size-3.5 -translate-y-1/2 rounded-full transition-transform duration-200",
            on ? "translate-x-4 bg-accent" : "bg-fg-muted",
          )}
        />
      </span>
      Reduce motion
    </button>
  );
}
