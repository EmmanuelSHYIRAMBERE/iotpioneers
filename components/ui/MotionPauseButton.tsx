"use client";

import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";
import { ICON_STROKE } from "@/lib/tokens";

export interface MotionPauseButtonProps {
  paused: boolean;
  onToggle: () => void;
  /** What the button pauses, for its label: "globe animation" reads "Pause globe animation". */
  subject: string;
  className?: string;
}

/**
 * The visible pause control of one ambient loop (WCAG 2.2.2): a 44px round button whose label
 * says what it will do ("Pause …" or "Resume …"), so it carries no aria-pressed as well. It stays
 * visible under the system's reduced motion setting, where the loop keeps running gently, and is
 * hidden only when the site's own "Reduce motion" switch is on (nothing moves then). The class
 * keys off <html data-reduce-motion>, which the boot script sets before first paint.
 */
export function MotionPauseButton({ paused, onToggle, subject, className }: MotionPauseButtonProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`${paused ? "Resume" : "Pause"} ${subject}`}
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-raised text-fg-muted shadow-sm transition-colors duration-150 ease-out hover:border-input hover:text-fg active:bg-subtle [[data-reduce-motion=true]_&]:hidden",
        className,
      )}
    >
      {paused ? (
        <Play aria-hidden="true" size={16} strokeWidth={ICON_STROKE} />
      ) : (
        <Pause aria-hidden="true" size={16} strokeWidth={ICON_STROKE} />
      )}
    </button>
  );
}
