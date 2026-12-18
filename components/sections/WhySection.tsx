import { AppWindow, Cpu, Database, Target, Wifi, type LucideIcon } from "lucide-react";
import { about } from "@/content/about";
import { contact } from "@/content/contact";
import { principles, whyHeading } from "@/content/principles";
import type { Principle } from "@/content/types";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { StaticGlobe } from "@/components/visuals/StaticNetwork";
import { cn } from "@/lib/cn";
import { globe } from "@/lib/motion";
import { ICON_STROKE } from "@/lib/tokens";

/** Bento placement per principle, in content order: a tall card, two small, one wide. */
const LAYOUT: Record<string, string> = {
  engineering: "md:col-span-6 lg:col-span-7 lg:row-span-2",
  endtoend: "md:col-span-3 lg:col-span-5",
  practical: "md:col-span-3 lg:col-span-5",
  local: "md:col-span-6 lg:col-span-12",
};

/** "From the hardware up": the about focus areas as a layer stack, hardware at the bottom. */
function LayerStack() {
  const layers = [...about.focusAreas.items].reverse();
  return (
    <ol aria-hidden="true" className="flex flex-col gap-2">
      {layers.map((layer, index) => {
        const base = index === layers.length - 1;
        return (
          <li
            key={layer}
            className={cn(
              "flex min-h-12 items-center justify-between gap-4 rounded-md border px-4 text-small",
              base
                ? "border-accent bg-accent-soft font-medium text-fg"
                : "border-line bg-surface text-fg-muted",
            )}
            style={{ marginInlineStart: `${String((layers.length - 1 - index) * 16)}px` }}
          >
            <span>{layer}</span>
            <span className="tabular">{String(layers.length - index).padStart(2, "0")}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** "One team": device to software as one connected chain. */
function Chain() {
  const nodes: LucideIcon[] = [Cpu, Wifi, Database, AppWindow];
  return (
    <div aria-hidden="true" className="relative flex items-center justify-between">
      <span className="absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-line-strong" />
      {nodes.map((Icon, index) => (
        <span
          key={index}
          className={cn(
            "relative flex size-12 items-center justify-center rounded-full border bg-raised",
            index === 0 ? "border-accent text-accent-text" : "border-line text-fg-muted",
          )}
        >
          <Icon size={20} strokeWidth={ICON_STROKE} />
        </span>
      ))}
    </div>
  );
}

function Visual({ principle }: { principle: Principle }) {
  switch (principle.id) {
    case "engineering":
      return <LayerStack />;
    case "endtoend":
      return <Chain />;
    case "practical":
      return (
        <span
          aria-hidden="true"
          className="flex size-12 items-center justify-center rounded-md border border-line bg-surface text-accent-text"
        >
          <Target size={24} strokeWidth={ICON_STROKE} />
        </span>
      );
    default:
      return null;
  }
}

/**
 * "Why work with IoT Pioneers": the four principles as a bento grid. Mixed card sizes on 12
 * columns: a tall card with the layer stack (engineering from the hardware up), two small cards,
 * and a wide closing card with the still globe facing Kigali. The cards are not links, so they
 * do not lift on hover; only clickable cards do. The section ends on a bordered card above the
 * bordered Solutions band, so its bottom padding is 64px (the 210px section gap rule).
 */
export function WhySection() {
  return (
    <section id="why" aria-labelledby="why-title" className="section-pad pb-16">
      <div className="container-page">
        <Reveal className="max-w-3xl">
          <VerifyMarker verified={whyHeading.verified}>
            <SectionHeading
              id="why-title"
              eyebrow={whyHeading.eyebrow}
              title={whyHeading.title}
              lead={whyHeading.intro}
            />
          </VerifyMarker>
        </Reveal>

        <ol className="mt-12 grid grid-cols-1 gap-[var(--grid-gap)] md:grid-cols-6 lg:mt-16 lg:grid-cols-12">
          {principles.map((principle, index) => {
            const wide = principle.id === "local";
            return (
              <Reveal
                as="li"
                key={principle.id}
                index={index}
                className={cn(
                  "rounded-lg border border-line bg-raised p-6 shadow-sm md:p-8",
                  LAYOUT[principle.id],
                )}
              >
                <VerifyMarker
                  verified={principle.verified}
                  className={cn(
                    "flex h-full flex-col gap-8",
                    principle.id === "engineering" && "justify-between",
                    wide && "md:flex-row md:items-end md:justify-between",
                  )}
                >
                  <div className={cn(wide && "md:max-w-[60ch]")}>
                    <p className="label text-fg-muted">{principle.index}</p>
                    <h3 className="mt-2 font-display text-h3 text-fg">{principle.title}</h3>
                    <p className="mt-2 max-w-prose text-body text-fg-muted">{principle.text}</p>
                  </div>
                  {wide ? (
                    <div className="flex items-center gap-6">
                      <div className="relative size-32 shrink-0">
                        <StaticGlobe compact />
                      </div>
                      <p className="label text-fg-muted">
                        <span className="block text-fg">{contact.locality}</span>
                        <span className="tabular">
                          {Math.abs(globe.kigaliLat).toFixed(2)}° S, {globe.kigaliLon.toFixed(2)}° E
                        </span>
                      </p>
                    </div>
                  ) : (
                    <Visual principle={principle} />
                  )}
                </VerifyMarker>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
