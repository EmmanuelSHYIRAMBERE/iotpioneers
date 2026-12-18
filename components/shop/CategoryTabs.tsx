"use client";

import { useRef, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { transition } from "@/lib/motion";

export interface CategoryTab {
  id: string;
  label: string;
}

export interface CategoryTabsProps {
  tabs: readonly CategoryTab[];
  value: string;
  onChange: (id: string) => void;
  panelId: string;
  idPrefix: string;
}

/**
 * Pill filters with the WAI-ARIA tabs pattern (automatic activation, roving tabindex). Arrow keys
 * move between pills, Home and End jump. From md the pills wrap onto more lines, so no category
 * is ever cut off (audit issue 25); on phones they scroll sideways with edge fades. Selected: gold
 * fill with navy text (10.04:1) that slides between pills (200ms). Default: a 1px border and muted
 * text (7.58:1 light, 6.19:1 dark or better).
 */
export function CategoryTabs({ tabs, value, onChange, panelId, idPrefix }: CategoryTabsProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = Math.max(
    0,
    tabs.findIndex((tab) => tab.id === value),
  );

  const select = (next: number): void => {
    const count = tabs.length;
    const wrapped = (next + count) % count;
    const tab = tabs[wrapped];
    if (!tab) return;
    onChange(tab.id);
    const node = refs.current[wrapped];
    node?.focus();
    node?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    if (event.key === "ArrowRight") select(index + 1);
    else if (event.key === "ArrowLeft") select(index - 1);
    else if (event.key === "Home") select(0);
    else if (event.key === "End") select(tabs.length - 1);
    else return;
    event.preventDefault();
  };

  return (
    <div
      role="tablist"
      aria-label="Product categories"
      className="no-scrollbar -mx-[var(--page-pad)] flex gap-2 overflow-x-auto [mask-image:linear-gradient(to_right,transparent,#000_16px,#000_calc(100%-16px),transparent)] px-[var(--page-pad)] py-1 md:mx-0 md:flex-wrap md:overflow-visible md:[mask-image:none] md:px-0"
    >
      {tabs.map((tab, i) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id}
            ref={(node) => {
              refs.current[i] = node;
            }}
            id={`${idPrefix}-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={selected ? 0 : -1}
            onClick={() => {
              onChange(tab.id);
            }}
            onKeyDown={onKeyDown}
            className={cn(
              "relative isolate inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-small font-medium whitespace-nowrap transition-colors duration-150 ease-out",
              selected
                ? "border-accent text-on-accent"
                : "border-line bg-raised text-fg-muted hover:border-input hover:text-fg",
            )}
          >
            {selected ? (
              <motion.span
                aria-hidden="true"
                layoutId={`${idPrefix}-pill`}
                className="absolute inset-0 -z-10 rounded-full bg-accent"
                transition={transition.card}
              />
            ) : null}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
