"use client";

import { MotionPauseButton } from "@/components/ui/MotionPauseButton";
import { MountWhenNear } from "@/components/ui/MountWhenNear";
import { useStoredFlag } from "@/hooks/useStoredFlag";
import { cn } from "@/lib/cn";
import { PAUSE_STORAGE_KEYS } from "@/lib/motion";
import { ParticleNetwork } from "./ParticleNetwork";

export interface AmbientNetworkProps {
  seed?: number;
  /** Position and size of the layer inside a `relative isolate` dark region. */
  className?: string;
  /** Position of the pause button (a corner of the region). */
  buttonClassName?: string;
}

/**
 * A faint, slowly drifting node network behind the heading of a dark section (second improvement
 * pass, stage 6), with its own pause button (WCAG 2.2.2; the choice is remembered). Decorative
 * and hidden from assistive technology; it mounts about one viewport away and stops off screen
 * and in hidden tabs. Motion follows hooks/useAmbientMotion.ts: half speed under the system's
 * reduced motion setting, a still frame under the site's "Reduce motion" switch (the button then
 * hides). The layer sits below the region's content (-z-10) and fades out toward its bottom edge.
 */
export function AmbientNetwork({ seed = 11, className, buttonClassName }: AmbientNetworkProps) {
  const [paused, setPaused] = useStoredFlag(PAUSE_STORAGE_KEYS.network);
  return (
    <>
      <MountWhenNear
        className={cn(
          "pointer-events-none absolute -z-10 overflow-hidden [mask-image:linear-gradient(to_bottom,#000_50%,transparent)]",
          className,
        )}
      >
        <ParticleNetwork mode="ambient" faint gentleMotion paused={paused} seed={seed} />
      </MountWhenNear>
      <MotionPauseButton
        paused={paused}
        onToggle={() => {
          setPaused(!paused);
        }}
        subject="background animation"
        className={cn("absolute z-10", buttonClassName)}
      />
    </>
  );
}
