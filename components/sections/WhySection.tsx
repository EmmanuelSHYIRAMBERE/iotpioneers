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

/**
 * Bento placement per principle, in content order (second improvement pass): two even rows on 12
 * columns at lg, wide then narrow and narrow then wide (7 + 5, 5 + 7), so no card is taller than
 * its content. The tall engineering card used to leave an empty band between its text and the
 * layer stack, which sat at its very bottom, below the fold on laptops.
 */
const LAYOUT: Record<string, string> = {
  engineering: "md:col-span-6 lg:col-span-7",
  endtoend: "md:col-span-3 lg:col-span-5",
  practical: "md:col-span-3 lg:col-span-5",
  local: "md:col-span-6 lg:col-span-7",
};

/**
 * "From the hardware up": the about focus areas as a layer stack, hardware at the bottom. Each
 * layer steps in 12px from the one below it; labels wrap rather than clip, and the index never
 * shrinks, so the whole stack stays readable at 390px.
 */
function LayerStack() {
  const layers = [...about.focusAreas.items].reverse();
  return (
    <ol aria-hidden="true" className="flex min-w-0 flex-col gap-2">
      {layers.map((layer, index) => {
        const base = index === layers.length - 1;
        return (
          <li
            key={layer}
            className={cn(
              "flex min-h-12 min-w-0 items-center justify-between gap-4 rounded-md border px-4 py-2 text-small",
              base
                ? "border-accent bg-accent-soft font-medium text-fg"
                : "border-line bg-surface text-fg-muted",
            )}
            style={{ marginInlineStart: `${String((layers.length - 1 - index) * 12)}px` }}
          >
            <span className="min-w-0 text-pretty">{layer}</span>
            <span className="tabular shrink-0">
              {String(layers.length - index).padStart(2, "0")}
            </span>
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
 * columns in two even rows: the engineering card with its layer stack beside the text (from the
 * hardware up), a narrow card with the device-to-software chain, a narrow card with the target,
 * and a wider card with the still globe facing Kigali (beside its text on tablets, below it from
 * lg). The cards are not links, so they do not
 * lift on hover; only clickable cards do. The section ends on a bordered card above the bordered
 * Solutions band, so its bottom padding is 64px (the 210px section gap rule).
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
                    principle.id === "engineering" && "md:grid md:grid-cols-2 md:items-center",
                    (principle.id === "endtoend" || principle.id === "practical") &&
                      "justify-between",
                    // Side by side where the card spans the row (md); stacked at lg, where it is
                    // 7 of 12 columns and the text would squeeze beside the globe.
                    wide &&
                      "md:flex-row md:items-center md:justify-between lg:flex-col lg:items-start",
                  )}
                >
                  <div className={cn("min-w-0", wide && "md:max-w-[60ch]")}>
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
