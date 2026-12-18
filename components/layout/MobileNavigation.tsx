"use client";

import { useEffect, useRef, type RefObject } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import type { NavItem, ProductEntry } from "@/content/types";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { ease, distance, s, timing } from "@/lib/motion";
import { ICON_STROKE } from "@/lib/tokens";

export interface MobileNavigationProps {
  open: boolean;
  onClose: (returnFocus: boolean) => void;
  /** The menu button: part of the focus trap and where focus returns on close. */
  triggerRef: RefObject<HTMLButtonElement | null>;
  links: readonly NavItem[];
  products: readonly ProductEntry[];
  cta: { label: string; href: string };
  email: string;
  phone: string;
  phoneDisplay: string;
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Full screen menu dialog under the 64px header: focus trap (dialog plus the menu button), Escape
 * closes, body scroll locked, focus returns to the menu button. The panel slides down over 250ms
 * (200ms out) and the links fade in 40ms apart; under reduced motion only the fade remains.
 */
export function MobileNavigation({
  open,
  onClose,
  triggerRef,
  links,
  products,
  cta,
  email,
  phone,
  phoneDisplay,
}: MobileNavigationProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const main = document.getElementById("main-content");
    const footer = document.querySelector("footer");
    main?.setAttribute("inert", "");
    footer?.setAttribute("inert", "");

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose(true);
        return;
      }
      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      const trigger = triggerRef.current;
      if (!panel || !trigger) return;
      const items = [trigger, ...Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE))];
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    });
    return () => {
      document.body.style.overflow = previousOverflow;
      main?.removeAttribute("inert");
      footer?.removeAttribute("inert");
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose, triggerRef]);

  const item = (index: number) => ({
    initial: { opacity: 0, x: distance.enter },
    animate: {
      opacity: 1,
      x: 0,
      transition: {
        duration: s(timing.menuLinkIn),
        ease: ease.out,
        delay: s(timing.menuStagger * (index + 2)),
      },
    },
  });

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          ref={panelRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          initial={{ y: "-100%" }}
          animate={{ y: 0, transition: { duration: s(timing.menuOpen), ease: ease.out } }}
          exit={{ y: "-100%", transition: { duration: s(timing.menuClose), ease: ease.out } }}
          className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-canvas px-[var(--page-pad)] pt-24 pb-8"
        >
          <nav aria-label="Mobile">
            <ul className="flex flex-col">
              {links.map((link, index) => (
                <motion.li key={link.href} {...item(index)} className="border-b border-line">
                  <a
                    href={link.href}
                    onClick={() => {
                      onClose(false);
                    }}
                    className="flex min-h-16 items-center font-display text-h3 text-fg transition-colors duration-150 ease-out hover:text-accent-text"
                  >
                    {link.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.ul {...item(links.length)} className="mt-6 grid gap-4 sm:grid-cols-2">
              {products.map((product) => (
                <li
                  key={product.id}
                  className="flex items-stretch rounded-md border border-line bg-surface"
                >
                  <a
                    href={product.sectionHref}
                    onClick={() => {
                      onClose(false);
                    }}
                    className="min-w-0 flex-1 rounded-md p-4"
                  >
                    <span className="block font-display text-h4 text-fg">{product.name}</span>
                    <span className="mt-1 block text-small text-fg-muted">
                      {product.description}
                    </span>
                  </a>
                  <a
                    href={product.externalHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open the ${product.name} website (opens in a new tab)`}
                    className="flex w-12 shrink-0 items-center justify-center rounded-r-md border-l border-line text-fg-muted transition-colors duration-150 ease-out hover:text-fg"
                  >
                    <ArrowUpRight aria-hidden="true" size={20} strokeWidth={ICON_STROKE} />
                  </a>
                </li>
              ))}
            </motion.ul>
          </nav>
          <motion.div {...item(links.length + 1)} className="mt-auto flex flex-col gap-4 pt-12">
            <AnimatedButton
              href={cta.href}
              size="lg"
              className="w-full"
              onClick={() => {
                onClose(false);
              }}
            >
              {cta.label}
            </AnimatedButton>
            <div className="tabular flex flex-col font-sans text-small">
              <a
                href={`mailto:${email}`}
                className="inline-flex min-h-11 items-center gap-2 text-accent-text"
              >
                <Mail aria-hidden="true" size={16} strokeWidth={ICON_STROKE} />
                {email}
              </a>
              <a
                href={`tel:${phone}`}
                className="inline-flex min-h-11 items-center gap-2 text-accent-text"
              >
                <Phone aria-hidden="true" size={16} strokeWidth={ICON_STROKE} />
                {phoneDisplay}
              </a>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
