"use client";

import { useId, useState, type ComponentType } from "react";
import {
  ArrowRight,
  Check,
  CircuitBoard,
  LayoutDashboard,
  ShoppingBag,
  type LucideProps,
} from "lucide-react";
import type { PathCard } from "@/content/types";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { IconTile } from "@/components/ui/IconTile";
import { Reveal } from "@/components/ui/Reveal";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { cn } from "@/lib/cn";
import { ICON_STROKE } from "@/lib/tokens";

const ICONS: Record<PathCard["id"], ComponentType<LucideProps>> = {
  engineering: CircuitBoard,
  iotdatahub: LayoutDashboard,
  shop: ShoppingBag,
};

export interface PathCardsProps {
  cards: readonly PathCard[];
  /** Accessible name of the radio group. */
  groupLabel: string;
  /** Prefix of each card's audience line ("Best for"). */
  bestForLabel: string;
  className?: string;
}

/**
 * The three "Which do you need?" cards as one radio group: native radio inputs (visually hidden),
 * so Tab reaches the group once, the arrow keys move between the cards and choose them, and Space
 * chooses the focused one. Each card's heading is its radio's label and stretches over the whole
 * card, so a click anywhere on it chooses it; the CTA sits above that layer and stays a plain
 * link. Nothing is chosen at first, so no card is promoted.
 *
 * Hovering, focusing or choosing a card raises its gold top bar (`.card-topbar`); the chosen card
 * also gets a gold border, a filled radio mark and the filled CTA. From lg the cards sit side by
 * side and each detail line fades in on hover, focus or choice (its space is kept, so nothing
 * moves); below lg they stack and every line shows, no hover needed. Under reduced motion the
 * changes are instant.
 */
export function PathCards({ cards, groupLabel, bestForLabel, className }: PathCardsProps) {
  const groupName = useId();
  const [chosen, setChosen] = useState<PathCard["id"] | null>(null);
  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className="sr-only">{groupLabel}</legend>
      <ul className="grid gap-6 lg:grid-cols-3">
        {cards.map((card, index) => {
          const selected = chosen === card.id;
          const Icon = ICONS[card.id];
          const inputId = `${groupName}-${card.id}`;
          const bestForId = `${inputId}-best-for`;
          const detailId = `${inputId}-detail`;
          return (
            <Reveal as="li" key={card.id} index={index} className="flex">
              <VerifyMarker verified={card.verified} className="flex w-full">
                <article className="card-lift flex w-full rounded-lg has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-focus">
                  <div
                    data-selected={selected ? "true" : undefined}
                    className={cn(
                      "card-topbar group flex w-full flex-col overflow-hidden rounded-lg border bg-raised p-6 shadow-sm transition-colors duration-200 ease-out reduce:transition-none lg:p-8",
                      selected ? "border-accent" : "border-line hover:border-line-strong",
                    )}
                  >
                    <input
                      type="radio"
                      id={inputId}
                      name={groupName}
                      value={card.id}
                      checked={selected}
                      onChange={() => {
                        setChosen(card.id);
                      }}
                      aria-describedby={`${bestForId} ${detailId}`}
                      className="sr-only"
                    />
                    <div className="flex items-start justify-between gap-4">
                      <IconTile icon={Icon} tone={card.id === "iotdatahub" ? "data" : "gold"} />
                      {/* The radio's visible mark: a ring, filled gold once chosen. */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-1 flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-150 ease-out reduce:transition-none",
                          selected ? "border-accent" : "border-line-strong",
                        )}
                      >
                        <span
                          className={cn(
                            "size-2.5 rounded-full bg-accent transition-transform duration-150 ease-out reduce:transition-none",
                            selected ? "scale-100" : "scale-0",
                          )}
                        />
                      </span>
                    </div>
                    <p className="label mt-6 text-fg-muted">{card.name}</p>
                    <h3 className="mt-2 font-display text-h4 text-balance text-fg">
                      <label
                        htmlFor={inputId}
                        className="cursor-pointer after:absolute after:inset-0 after:rounded-lg"
                      >
                        {card.title}
                      </label>
                    </h3>
                    <p id={bestForId} className="mt-3 text-small text-pretty text-fg-muted">
                      <span className="font-medium text-fg">{bestForLabel}:</span> {card.bestFor}
                    </p>
                    <ul className="mt-6 flex flex-col gap-3">
                      {card.benefits.map((benefit) => (
                        <li key={benefit} className="flex gap-3 text-small text-fg">
                          <Check
                            aria-hidden="true"
                            size={16}
                            strokeWidth={ICON_STROKE}
                            className="mt-0.5 shrink-0 text-accent-text"
                          />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                    <p
                      id={detailId}
                      className="mt-6 border-t border-line pt-4 text-small text-pretty text-fg-muted transition-opacity duration-200 ease-out reduce:transition-none lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100 lg:group-data-[selected]:opacity-100"
                    >
                      {card.detail}
                    </p>
                    <div className="relative z-10 mt-auto pt-8">
                      <AnimatedButton
                        href={card.href}
                        external={card.external}
                        variant={selected ? "primary" : "secondary"}
                        icon={ArrowRight}
                        ariaLabel={`${card.ctaAccessibleName}${card.external ? " (opens in a new tab)" : ""}`}
                      >
                        {card.ctaLabel}
                      </AnimatedButton>
                    </div>
                  </div>
                </article>
              </VerifyMarker>
            </Reveal>
          );
        })}
      </ul>
    </fieldset>
  );
}
