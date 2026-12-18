"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";
import { ease, distance, timing, s } from "@/lib/motion";
import { ICON_STROKE } from "@/lib/tokens";

export interface CopyToClipboardProps {
  value: string;
  /** What is being copied, for the accessible label, for example "email address". */
  label: string;
  className?: string;
}

type CopyStatus = "idle" | "copied" | "failed";

/**
 * The legacy copy command, for pages where the Clipboard API is missing or refused (served over
 * plain http, for example on a local network address, or older browsers). Copies from a hidden
 * textarea, then gives focus back to the element that had it.
 */
function legacyCopy(text: string): void {
  const previous = document.activeElement;
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.setAttribute("aria-hidden", "true");
  area.style.position = "fixed";
  area.style.top = "0";
  area.style.left = "0";
  area.style.opacity = "0";
  area.style.pointerEvents = "none";
  document.body.appendChild(area);
  area.select();
  try {
    if (!document.execCommand("copy")) throw new Error("The copy command was refused");
  } finally {
    area.remove();
    if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
  }
}

/** Clipboard API first, then the legacy command. Throws when neither can copy. */
async function writeClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    // Unavailable or refused: try the legacy command below.
  }
  legacyCopy(text);
}

/**
 * Copies a value and confirms it: the button turns green with a check, and a small "Copied" pill
 * appears above it for 1.6 seconds (floating, so the row beside it never reflows), while a polite
 * status message announces it. Where copying is impossible both say it failed instead.
 */
export function CopyToClipboard({ value, label, className }: CopyToClipboardProps) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
    },
    [],
  );

  const copy = async (): Promise<void> => {
    window.clearTimeout(timer.current);
    try {
      await writeClipboard(value);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    timer.current = window.setTimeout(() => {
      setStatus("idle");
    }, timing.copied);
  };

  return (
    <span className={cn("relative inline-flex items-center", className)}>
      <button
        type="button"
        onClick={() => {
          void copy();
        }}
        aria-label={`Copy ${label}`}
        className={cn(
          "inline-flex size-11 items-center justify-center rounded-full transition-colors duration-150 ease-out",
          status === "copied"
            ? "bg-success/10 text-success"
            : status === "failed"
              ? "text-error"
              : "text-fg-muted hover:bg-subtle hover:text-fg active:bg-subtle",
        )}
      >
        {status === "copied" ? (
          // Check pops in over 200ms (MotionConfig turns it off with reduced motion).
          <motion.span
            initial={{ scale: distance.copyPopFrom }}
            animate={{ scale: 1 }}
            transition={{ duration: s(timing.copyPop), ease: ease.out }}
            className="inline-flex"
          >
            <Check aria-hidden="true" size={16} strokeWidth={ICON_STROKE} />
          </motion.span>
        ) : (
          <Copy aria-hidden="true" size={16} strokeWidth={ICON_STROKE} />
        )}
      </button>
      {status === "idle" ? null : (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute right-0 bottom-full z-10 mb-1 animate-[fade-in_150ms_ease-out] rounded-full border bg-raised px-2.5 py-1 font-sans text-small font-medium whitespace-nowrap shadow-sm",
            status === "copied" ? "border-success/40 text-success" : "border-error/40 text-error",
          )}
        >
          {status === "copied" ? "Copied" : "Copy failed"}
        </span>
      )}
      <span role="status" aria-live="polite" className="sr-only">
        {status === "copied"
          ? `${label} copied`
          : status === "failed"
            ? "Copy failed, select the text instead"
            : ""}
      </span>
    </span>
  );
}
