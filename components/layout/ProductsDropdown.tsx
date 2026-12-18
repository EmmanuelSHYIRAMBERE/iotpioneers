"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, ChevronDown, LayoutDashboard, ShoppingBag } from "lucide-react";
import type { ProductEntry } from "@/content/types";
import { cn } from "@/lib/cn";
import { distance, ease, s, timing } from "@/lib/motion";
import { ICON_STROKE } from "@/lib/tokens";
import { NavIndicator } from "./NavIndicator";

export interface ProductsDropdownProps {
  label: string;
  products: readonly ProductEntry[];
  active: boolean;
}

/**
 * Disclosure navigation (WAI-ARIA disclosure pattern for site menus). Opens on click, Enter,
 * Space or Arrow Down; closes on Escape (focus returns to the trigger), outside click and when
 * focus leaves the panel. Each item scrolls to its section; a separate link opens the live site.
 */
export function ProductsDropdown({ label, products, active }: ProductsDropdownProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent): void => {
      if (
        rootRef.current &&
        event.target instanceof Node &&
        !rootRef.current.contains(event.target)
      )
        setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const focusFirst = (): void => {
    requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLElement>("a")?.focus();
    });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  return (
    <div
      ref={rootRef}
      className="relative"
      onKeyDown={onKeyDown}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          setOpen((value) => !value);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setOpen(true);
            focusFirst();
          }
        }}
        className={cn(
          "relative inline-flex min-h-11 items-center gap-1 rounded-full px-4 text-small font-medium transition-colors duration-150 ease-out",
          open
            ? "bg-subtle text-fg"
            : active
              ? "text-fg"
              : "text-fg-muted hover:bg-subtle hover:text-fg",
        )}
      >
        {/* The navigation's sliding active pill (shared with the other links). */}
        {active ? <NavIndicator /> : null}
        <span className="relative">{label}</span>
        <ChevronDown
          aria-hidden="true"
          size={16}
          strokeWidth={ICON_STROKE}
          className={cn("relative transition-transform duration-150 ease-out", open && "rotate-180")}
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            ref={panelRef}
            id={panelId}
            initial={{ opacity: 0, x: "-50%", y: -distance.small }}
            animate={{ opacity: 1, x: "-50%", y: 0 }}
            exit={{
              opacity: 0,
              x: "-50%",
              y: -distance.small,
              transition: { duration: s(timing.illustrationOut), ease: ease.out },
            }}
            transition={{ duration: s(timing.solutionPanel), ease: ease.out }}
            className="absolute top-full left-1/2 mt-2 w-[320px] rounded-lg border border-line bg-raised p-2 shadow-lg"
          >
            <ul className="flex flex-col gap-1">
              {products.map((product) => {
                const Icon = product.id === "iotdatahub" ? LayoutDashboard : ShoppingBag;
                return (
                  <li
                    key={product.id}
                    className="flex items-stretch gap-1 rounded-md transition-colors duration-150 ease-out hover:bg-subtle"
                  >
                    <a
                      href={product.sectionHref}
                      onClick={() => {
                        setOpen(false);
                      }}
                      className="flex min-w-0 flex-1 items-start gap-4 rounded-md p-4"
                    >
                      <Icon
                        aria-hidden="true"
                        size={24}
                        strokeWidth={ICON_STROKE}
                        className="shrink-0 text-accent-text"
                      />
                      <span className="min-w-0">
                        <span className="block font-display text-body font-semibold text-fg">
                          {product.name}
                        </span>
                        <span className="block text-small text-fg-muted">
                          {product.description}
                        </span>
                      </span>
                    </a>
                    <a
                      href={product.externalHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open the ${product.name} website (opens in a new tab)`}
                      className="flex w-11 shrink-0 items-center justify-center rounded-md text-fg-muted transition-colors duration-150 ease-out hover:bg-subtle hover:text-fg"
                    >
                      <ArrowUpRight aria-hidden="true" size={18} strokeWidth={ICON_STROKE} />
                    </a>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
