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

/** Copies a value and announces the result politely. "Copied" shows for 1.6 seconds. */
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
      await navigator.clipboard.writeText(value);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    timer.current = window.setTimeout(() => {
      setStatus("idle");
    }, timing.copied);
  };

  return (
    <span className={cn("inline-flex items-center", className)}>
      <button
        type="button"
        onClick={() => {
          void copy();
        }}
        aria-label={`Copy ${label}`}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-2 text-fg-muted transition-colors duration-150 ease-out hover:bg-subtle hover:text-fg active:bg-subtle"
      >
        {status === "copied" ? (
          // Check pops in over 200ms (MotionConfig turns it off with reduced motion).
          <motion.span
            initial={{ scale: distance.copyPopFrom }}
            animate={{ scale: 1 }}
            transition={{ duration: s(timing.copyPop), ease: ease.out }}
            className="inline-flex"
          >
            <Check
              aria-hidden="true"
              size={16}
              strokeWidth={ICON_STROKE}
              className="text-success"
            />
          </motion.span>
        ) : (
          <Copy aria-hidden="true" size={16} strokeWidth={ICON_STROKE} />
        )}
        <span
          aria-hidden="true"
          className={cn("tabular font-sans text-small", status === "idle" && "sr-only")}
        >
          {status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : ""}
        </span>
      </button>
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
