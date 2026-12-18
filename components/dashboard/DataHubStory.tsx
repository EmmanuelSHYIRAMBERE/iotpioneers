"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "@/hooks/useInView";
import { mediaQueries, useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";
import { DEMO_SEED } from "@/lib/demoData";
import {
  IoTDashboardPreview,
  STORY_STEPS,
  type DashboardLabels,
  type StoryStep,
} from "./IoTDashboardPreview";

export interface StoryStepContent {
  id: StoryStep;
  index: string;
  title: string;
  text: string;
  verified: boolean;
}

export interface DataHubStoryProps {
  steps: readonly StoryStepContent[];
  labels: DashboardLabels;
}

/**
 * The scroll-driven product showcase. At lg the four steps scroll past on the left (each about
 * half a viewport tall) while the dashboard stays pinned on the right with CSS `position: sticky`
 * (no scroll hijacking). The step crossing the middle of the viewport becomes current
 * (`aria-current="step"`) and the dashboard outlines the region it describes. Below lg the steps
 * stack above the dashboard and follow the scroll the same way.
 *
 * Every step keeps full-strength text whether current or not (4.5:1 or better on navy); the
 * current one is marked with a gold border and a filled index, never by dimming the others.
 * Under reduced motion nothing animates; the current step still follows the scroll.
 */
export function DataHubStory({ steps, labels }: DataHubStoryProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const tablet = useMediaQuery(mediaQueries.md);
  const inView = useInView(rootRef, { amount: 0 });
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    // A thin band across the middle of the viewport: the step inside it is the current one.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number((entry.target as HTMLElement).dataset.stepIndex);
          if (Number.isFinite(index)) setActiveIndex(index);
        }
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );
    items.current.forEach((item) => {
      if (item) observer.observe(item);
    });
    return () => {
      observer.disconnect();
    };
  }, [steps.length]);

  const activeStep: StoryStep | null = STORY_STEPS[activeIndex] ?? null;

  return (
    <div ref={rootRef} className="grid-page gap-y-12 lg:items-start">
      <ol className="col-span-4 flex flex-col gap-4 md:col-span-8 lg:col-span-5 lg:gap-0">
        {steps.map((step, index) => {
          const current = index === activeIndex;
          return (
            <li
              key={step.id}
              ref={(node) => {
                items.current[index] = node;
              }}
              data-step-index={index}
              aria-current={current ? "step" : undefined}
              className="lg:flex lg:min-h-[48svh] lg:items-center"
            >
              <div
                className={cn(
                  "w-full rounded-lg border p-6 transition-colors duration-200 ease-out",
                  current ? "border-accent/70 bg-raised" : "border-line bg-transparent",
                )}
              >
                <div className="flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "tabular flex size-8 shrink-0 items-center justify-center rounded-full border text-small font-semibold transition-colors duration-200 ease-out",
                      current
                        ? "border-accent bg-accent text-on-accent"
                        : "border-line-strong text-fg",
                    )}
                  >
                    {step.index}
                  </span>
                  <h3 className="font-display text-h4 text-fg">{step.title}</h3>
                </div>
                <p className="mt-4 text-body text-fg-muted">{step.text}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="col-span-4 md:col-span-8 lg:sticky lg:top-[calc(var(--spacing-nav)+24px)] lg:col-span-7 lg:col-start-6">
        <IoTDashboardPreview
          labels={labels}
          seed={DEMO_SEED}
          layout={tablet ? "desktop" : "mobile"}
          activeStep={activeStep}
          reachedStep={STORY_STEPS.length - 1}
          inView={inView}
        />
        <p className="mt-4 text-small text-fg-muted">{labels.caption}</p>
      </div>
    </div>
  );
}
