"use client";

import { motion } from "motion/react";
import { transition } from "@/lib/motion";

/**
 * The desktop navigation's active pill (second improvement pass, stage 6). Rendered inside the
 * active link only; the shared layout id makes it slide from the previous link to the new one as
 * the visitor scrolls (200ms ease-out). Under reduced motion MotionProvider turns layout
 * animations off, so it moves instantly. Decorative: the link's aria-current carries the state.
 */
export function NavIndicator() {
  return (
    <motion.span
      layoutId="nav-active-indicator"
      aria-hidden="true"
      className="absolute inset-0 rounded-full bg-subtle"
      transition={transition.card}
    />
  );
}
