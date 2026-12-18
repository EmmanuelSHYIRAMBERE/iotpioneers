"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { solutionImages } from "@/content/images";
import type { Solution } from "@/content/types";
import { Reveal } from "@/components/ui/Reveal";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { SolutionIllustration } from "@/components/visuals/SolutionIllustrations";
import { useInView } from "@/hooks/useInView";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import { cn } from "@/lib/cn";
import { ease, timing, s } from "@/lib/motion";
import { ICON_STROKE } from "@/lib/tokens";

export interface SolutionsIndexClientProps {
  solutions: readonly Solution[];
}

/** Two digit position, for the panel's "02 / 05" progress. */
function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * The capability panel: a navy frame with the capability photo at full colour under a navy
 * gradient (60% at the top, 90% at the bottom, so every text pair passes AA; measurements in
 * docs/05), a header row (FIG, name, progress), the line drawing in gold and cyan with travelling
 * packets, and the deliverables as gold outline tags. A `.theme-dark` region: it is navy in both
 * themes, so its tokens resolve to their dark values. Decorative here: the list beside it carries
 * the same content for assistive technology.
 */
function CapabilityPanel({
  solution,
  position,
  total,
  animated,
  pulsing,
  className,
}: {
  solution: Solution;
  position: number;
  total: number;
  animated: boolean;
  pulsing: boolean;
  className?: string;
}) {
  const photo = solutionImages[solution.id];
  return (
    <div
      aria-hidden="true"
      data-capability-panel={solution.id}
      className={cn(
        "theme-dark relative isolate flex flex-col overflow-hidden rounded-lg border border-line bg-raised text-fg shadow-lg",
        className,
      )}
    >
      {photo?.src ? (
        <Image
          src={photo.src}
          alt=""
          fill
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="-z-20 object-cover"
        />
      ) : null}
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-neutral-950/60 via-neutral-950/70 to-neutral-950/90" />

      <div className="flex items-center justify-between gap-4 px-6 pt-6">
        <p className="label min-w-0 truncate text-fg">
          FIG. {solution.index} · {solution.title}
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <span className="label text-fg">
            {pad(position)} / {pad(total)}
          </span>
          <span className="flex gap-1">
            {Array.from({ length: total }, (_, index) => (
              <span
                key={index}
                className={cn(
                  "size-1.5 rounded-full",
                  index + 1 === position ? "bg-accent" : "bg-white/30",
                )}
              />
            ))}
          </span>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 items-center justify-center px-6 py-4">
        <SolutionIllustration
          kind={solution.illustration}
          tone="dark"
          animated={animated}
          pulsing={pulsing}
          className="max-h-full"
        />
      </div>

      <ul className="flex flex-wrap gap-2 px-6 pb-6">
        {solution.deliverables.map((item) => (
          <li
            key={item}
            className="inline-flex min-h-8 items-center rounded-full border border-accent/60 px-4 text-small text-accent-text"
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function DiscussLink({ solution }: { solution: Solution }) {
  return (
    <a
      href="#contact"
      className="group/link mt-6 inline-flex min-h-11 items-center gap-2 rounded-sm font-medium text-accent-text underline-offset-4 hover:underline"
    >
      {solution.ctaLabel}
      <ArrowRight
        aria-hidden="true"
        size={16}
        strokeWidth={ICON_STROKE}
        className="transition-transform duration-150 ease-out group-hover/link:translate-x-0.5"
      />
    </a>
  );
}

function Deliverables({ items }: { items: readonly string[] }) {
  return (
    <ul aria-label="Example deliverables" className="mt-4 flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className="inline-flex min-h-8 items-center rounded-full border border-line bg-raised px-4 text-small text-fg"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

/**
 * "What we engineer" as a scroll story (improvement run 2, task 7).
 * - lg and up: the five capabilities scroll past on the left; the one crossing the middle of the
 *   viewport (IntersectionObserver on a centre line) expands and gets the gold bar, and the sticky
 *   panel on the right follows it. CSS position sticky only: no scroll hijacking. The panel releases
 *   when the last item has scrolled up. Clicking or pressing Enter on an item scrolls it to the
 *   middle and makes it active; arrow keys move between items.
 * - Below lg: five stacked cards, each with its panel above its text.
 * - Reduced motion: no packets or stroke drawing; the active item still follows the scroll.
 */
export function SolutionsIndexClient({ solutions }: SolutionsIndexClientProps) {
  const reduced = useReducedMotionPreference();
  const [activeId, setActiveId] = useState(solutions[0]?.id ?? "");
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelInView = useInView(panelRef);

  // The item crossing a thin band (2% of the viewport) at its centre is the active one; a
  // zero-height band is never reported as intersecting in WebKit. Below lg the
  // story list is display: none, so its items never intersect and nothing changes.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = (entry.target as HTMLElement).dataset.solutionId;
          if (id) setActiveId(id);
        }
      },
      { rootMargin: "-49% 0px -49% 0px", threshold: 0 },
    );
    items.current.forEach((item) => {
      if (item) observer.observe(item);
    });
    return () => {
      observer.disconnect();
    };
  }, [solutions.length]);

  const activate = (index: number): void => {
    const solution = solutions[index];
    const item = items.current[index];
    if (!solution || !item) return;
    setActiveId(solution.id);
    item.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    const count = solutions.length;
    let next = -1;
    if (event.key === "ArrowDown") next = (index + 1) % count;
    else if (event.key === "ArrowUp") next = (index - 1 + count) % count;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;
    if (next < 0) return;
    event.preventDefault();
    buttons.current[next]?.focus();
  };

  const activeIndex = Math.max(
    0,
    solutions.findIndex((item) => item.id === activeId),
  );
  const active = solutions[activeIndex];

  // Both layouts are in the server HTML and switch with CSS at lg, so hydration never changes the
  // page height (a JavaScript switch moved everything below by about 4000px after load).
  const cards = (
    <ol className="flex flex-col gap-12 lg:hidden">
      {solutions.map((solution, index) => (
        <Reveal as="li" key={solution.id}>
          <VerifyMarker verified={solution.verified}>
            <CapabilityPanel
              solution={solution}
              position={index + 1}
              total={solutions.length}
              animated={!reduced}
              pulsing
              className="aspect-[4/3]"
            />
            <h3 className="mt-6 flex items-baseline gap-4">
              <span className="tabular text-small text-fg-muted">{solution.index}</span>
              <span className="font-display text-h3 text-fg">{solution.title}</span>
            </h3>
            <p className="mt-2 max-w-prose text-body text-fg-muted">{solution.summary}</p>
            <Deliverables items={solution.deliverables} />
            <DiscussLink solution={solution} />
          </VerifyMarker>
        </Reveal>
      ))}
    </ol>
  );

  return (
    <>
      {cards}
      <div className="grid-page hidden lg:grid">
        <ol className="col-span-6 border-t border-line">
          {solutions.map((solution, index) => {
            const open = solution.id === active?.id;
            const headerId = `solution-${solution.id}-header`;
            const panelId = `solution-${solution.id}-panel`;
            return (
              <li
                key={solution.id}
                ref={(node) => {
                  items.current[index] = node;
                }}
                data-solution-id={solution.id}
                data-active={open || undefined}
                // Every item has the same layout active or not, so activation never shifts the list.
                className="relative flex flex-col justify-center border-b border-line py-6"
              >
                <Reveal className="relative" index={index} stagger="rows">
                  {/* Gold left bar on the active item (CSS transform, 200ms). */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-0 bottom-0 left-0 w-0.5 origin-top bg-accent transition-transform duration-200 ease-out",
                      open ? "scale-y-100" : "scale-y-0",
                    )}
                  />
                  <VerifyMarker verified={solution.verified}>
                    <h3>
                      <button
                        ref={(node) => {
                          buttons.current[index] = node;
                        }}
                        id={headerId}
                        type="button"
                        aria-expanded={open}
                        aria-controls={panelId}
                        onClick={() => {
                          activate(index);
                        }}
                        onKeyDown={(event) => {
                          onKeyDown(event, index);
                        }}
                        className="group flex min-h-11 w-full items-center gap-4 rounded-sm py-4 pr-1 pl-6 text-left"
                      >
                        <span className="tabular w-8 shrink-0 text-small text-fg-muted">
                          {solution.index}
                        </span>
                        <span
                          className={cn(
                            "flex-1 font-display text-h3 transition-colors duration-150 ease-out",
                            open ? "text-accent-text" : "text-fg group-hover:text-accent-text",
                          )}
                        >
                          {solution.title}
                        </span>
                      </button>
                    </h3>
                    {/* Always rendered so every item keeps the same height whether it is active or
                      not: if expanding changed the layout, the centre line could flip between two
                      items in a loop. Inactive content is hidden and inert. */}
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={headerId}
                      aria-hidden={!open}
                      inert={!open}
                      initial={false}
                      animate={{ opacity: open ? 1 : 0 }}
                      transition={{
                        duration: reduced ? 0 : s(timing.illustrationCrossfade),
                        ease: ease.out,
                      }}
                      className={cn("pr-1 pb-6 pl-18", !open && "pointer-events-none")}
                    >
                      <p className="max-w-prose text-body text-fg-muted">{solution.summary}</p>
                      <Deliverables items={solution.deliverables} />
                      <DiscussLink solution={solution} />
                    </motion.div>
                  </VerifyMarker>
                </Reveal>
              </li>
            );
          })}
        </ol>

        {/* Sticky panel: stays centred while the list scrolls past and changes with the active item. */}
        <div className="col-span-5 col-start-8">
          <div
            ref={panelRef}
            data-solutions-panel=""
            className="sticky top-[calc(50svh-min(34svh,270px))] h-[min(68svh,540px)]"
          >
            {active ? (
              <AnimatePresence initial={false}>
                <motion.div
                  key={active.id}
                  className="absolute inset-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: reduced ? 0 : s(timing.illustrationCrossfade),
                    ease: ease.out,
                  }}
                >
                  <CapabilityPanel
                    solution={active}
                    position={activeIndex + 1}
                    total={solutions.length}
                    animated={!reduced}
                    pulsing={panelInView}
                    className="h-full"
                  />
                </motion.div>
              </AnimatePresence>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
