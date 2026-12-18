"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { ICON_STROKE } from "@/lib/tokens";

export interface AccordionEntry {
  id: string;
  title: string;
  content: ReactNode;
}

export interface AccordionProps {
  items: readonly AccordionEntry[];
  /** Prefix for the header and panel ids (keeps them readable and stable). */
  idPrefix: string;
  /** Heading level of each question: one below the section heading. */
  headingLevel?: 3 | 4;
  /** Ids open on first render. */
  defaultOpen?: readonly string[];
  className?: string;
}

/**
 * Accordion (WAI-ARIA APG accordion pattern): each header is a heading holding a button with
 * aria-expanded and aria-controls; each panel is a region labelled by its button. Any number can
 * be open. Enter and Space toggle (native buttons); Arrow Up and Arrow Down move between headers,
 * Home and End jump to the first and last.
 *
 * Panels are hidden with the `hidden` attribute, so collapsed answers are out of the
 * accessibility tree. Without JavaScript the buttons cannot work, so app/globals.css shows every
 * panel when <html> lacks the `js` class. Opening fades the answer in (200ms); the chevron turns.
 */
export function Accordion({
  items,
  idPrefix,
  headingLevel = 3,
  defaultOpen = [],
  className,
}: AccordionProps) {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(defaultOpen));
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const Heading = headingLevel === 3 ? "h3" : "h4";

  const toggle = (id: string): void => {
    setOpen((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    const count = items.length;
    let next = -1;
    if (event.key === "ArrowDown") next = (index + 1) % count;
    else if (event.key === "ArrowUp") next = (index - 1 + count) % count;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;
    if (next < 0) return;
    event.preventDefault();
    buttons.current[next]?.focus();
  };

  return (
    <div className={cn("border-t border-line", className)}>
      {items.map((item, index) => {
        const expanded = open.has(item.id);
        const buttonId = `${idPrefix}-${item.id}-button`;
        const panelId = `${idPrefix}-${item.id}-panel`;
        return (
          <div key={item.id} className="border-b border-line">
            <Heading>
              <button
                ref={(node) => {
                  buttons.current[index] = node;
                }}
                id={buttonId}
                type="button"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() => {
                  toggle(item.id);
                }}
                onKeyDown={(event) => {
                  onKeyDown(event, index);
                }}
                className="group flex min-h-16 w-full items-center justify-between gap-6 rounded-sm py-4 text-left"
              >
                <span
                  className={cn(
                    "font-display text-h4 transition-colors duration-150 ease-out",
                    expanded ? "text-fg" : "text-fg group-hover:text-accent-text",
                  )}
                >
                  {item.title}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full border transition-[border-color,background-color] duration-150 ease-out",
                    expanded
                      ? "border-accent bg-accent-soft text-accent-text"
                      : "border-line-strong text-fg-muted group-hover:border-input",
                  )}
                >
                  <ChevronDown
                    size={16}
                    strokeWidth={ICON_STROKE}
                    className={cn(
                      "transition-transform duration-200 ease-out",
                      expanded && "rotate-180",
                    )}
                  />
                </span>
              </button>
            </Heading>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!expanded}
              data-accordion-panel=""
              className="accordion-panel pb-6"
            >
              {item.content}
            </div>
          </div>
        );
      })}
    </div>
  );
}
