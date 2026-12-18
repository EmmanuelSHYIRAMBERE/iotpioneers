import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { pathHeading, pathNeeds, pathOfferings } from "@/content/pathTable";
import type { PathOffering } from "@/content/types";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { ICON_STROKE } from "@/lib/tokens";

const linkClass =
  "group inline-flex min-h-11 items-center gap-2 font-medium text-accent-text underline-offset-4 hover:underline";

/** CTA for one offering. The visible label is short; the accessible name names the destination. */
function OfferingLink({ offering }: { offering: PathOffering }) {
  const Icon = offering.external ? ArrowUpRight : ArrowRight;
  return (
    <a
      href={offering.href}
      {...(offering.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      aria-label={`${offering.ctaAccessibleName}${offering.external ? " (opens in a new tab)" : ""}`}
      className={linkClass}
    >
      {offering.ctaLabel}
      <Icon
        aria-hidden="true"
        size={16}
        strokeWidth={ICON_STROKE}
        className="transition-transform duration-150 ease-out group-hover:translate-x-0.5"
      />
    </a>
  );
}

/** A gold check in a soft gold disc. Decorative: the cell's hidden "Yes" carries the meaning. */
function YesMark() {
  return (
    <>
      <span
        aria-hidden="true"
        className="mx-auto flex size-8 items-center justify-center rounded-full bg-accent-soft text-accent-text"
      >
        <Check size={16} strokeWidth={2} />
      </span>
      <span className="sr-only">Yes</span>
    </>
  );
}

/**
 * "Which do you need?" A real table on md and up (caption, column and row headers, Yes or No in
 * text for every cell); three stacked cards, one per offering, below md. Only one of the two is
 * displayed, and so exposed to assistive technology, at any width. IoT Pioneers' own offerings
 * only: no competitors, no crosses, no ratings.
 */
export function PathTableSection() {
  return (
    <section
      id="paths"
      aria-labelledby="paths-title"
      className="section-pad border-y border-line bg-surface"
    >
      <div className="container-page">
        <Reveal>
          <VerifyMarker verified={pathHeading.verified} className="max-w-3xl">
            <SectionHeading
              id="paths-title"
              eyebrow={pathHeading.eyebrow}
              title={pathHeading.title}
              lead={pathHeading.lead}
            />
          </VerifyMarker>
        </Reveal>

        {/* md and up: semantic table in one card. The whole card fades up once. */}
        <Reveal className="mt-12 hidden md:block">
          <div className="overflow-hidden rounded-lg border border-line bg-raised shadow-sm">
            <table className="w-full table-fixed border-collapse text-left">
              <caption className="sr-only">{pathHeading.caption}</caption>
              <thead>
                <tr className="border-b border-line bg-subtle">
                  <th scope="col" className="label w-[34%] px-6 py-4 text-fg-muted">
                    {pathHeading.needsHeader}
                  </th>
                  {pathOfferings.map((offering) => (
                    <th
                      key={offering.id}
                      scope="col"
                      className="px-4 py-4 text-center font-display text-h4 text-fg"
                    >
                      <VerifyMarker verified={offering.verified} as="span" className="inline-block">
                        {offering.name}
                      </VerifyMarker>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pathNeeds.map((need) => (
                  <tr key={need.id} className="border-b border-line">
                    <th scope="row" className="px-6 py-4 text-body font-medium text-fg">
                      {need.label}
                    </th>
                    {pathOfferings.map((offering) => (
                      <td key={offering.id} className="px-4 py-4 text-center">
                        {offering.serves.includes(need.id) ? (
                          <YesMark />
                        ) : (
                          <span className="sr-only">No</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" className="label px-6 py-4 text-fg-muted">
                    {pathHeading.ctaRowLabel}
                  </th>
                  {pathOfferings.map((offering) => (
                    <td key={offering.id} className="px-4 py-4 text-center">
                      <OfferingLink offering={offering} />
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
        </Reveal>

        {/* Below md: one card per offering, listing the needs it serves. Static cards: only the
            link inside is interactive, so the card does not lift. */}
        <ul className="mt-12 grid grid-cols-1 gap-4 md:hidden" aria-label={pathHeading.caption}>
          {pathOfferings.map((offering, index) => (
            <Reveal as="li" key={offering.id} index={index} className="h-full">
              <VerifyMarker
                verified={offering.verified}
                className="flex h-full flex-col rounded-lg border border-line bg-raised p-6 shadow-sm"
              >
                <h3 className="font-display text-h4 text-fg">{offering.name}</h3>
                <ul className="mt-4 flex flex-col gap-2">
                  {pathNeeds
                    .filter((need) => offering.serves.includes(need.id))
                    .map((need) => (
                      <li key={need.id} className="flex items-start gap-2 text-body text-fg-muted">
                        <Check
                          aria-hidden="true"
                          size={20}
                          strokeWidth={2}
                          className="mt-0.5 shrink-0 text-accent-text"
                        />
                        {need.label}
                      </li>
                    ))}
                </ul>
                <div className="mt-auto pt-4">
                  <OfferingLink offering={offering} />
                </div>
              </VerifyMarker>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
