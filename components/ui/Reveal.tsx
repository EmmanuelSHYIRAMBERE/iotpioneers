import type { CSSProperties, ReactNode } from "react";
import { MAX_STAGGERED_ITEMS, stagger as staggerTokens } from "@/lib/motion";

export interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Position in a staggered group (capped at six steps). */
  index?: number;
  /** Named stagger token. Ignored when `stepMs` is given. */
  stagger?: keyof typeof staggerTokens;
  /** Stagger step in ms, from `stagger` in lib/motion. */
  stepMs?: number;
  /** Extra delay before this element, in ms. */
  delayMs?: number;
  as?: "div" | "li" | "section" | "article" | "p" | "span" | "figure";
  id?: string;
}

/**
 * The scroll entrance: a 16px fade-up over 250ms ease-out, once.
 *
 * This is markup only (no client JavaScript of its own), so server components can use it. The CSS
 * lives in app/globals.css (`[data-reveal]`), and one shared IntersectionObserver
 * (components/ui/RevealObserver.tsx) marks each element `data-revealed` when it enters the
 * viewport. Content is hidden only once the layout script has put `.js` on <html>, so it is always
 * visible without JavaScript, and never hidden under reduced motion.
 */
export function Reveal({
  children,
  className,
  index = 0,
  stagger = "cards",
  stepMs,
  delayMs = 0,
  as: Tag = "div",
  id,
}: RevealProps) {
  const step = stepMs ?? staggerTokens[stagger];
  const delay = Math.min(index, MAX_STAGGERED_ITEMS - 1) * step + delayMs;
  const style =
    delay > 0 ? ({ "--reveal-delay": `${String(delay)}ms` } as CSSProperties) : undefined;
  return (
    <Tag data-reveal="" id={id} className={className} style={style}>
      {children}
    </Tag>
  );
}
