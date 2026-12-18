import { dataHub } from "@/content/dataHub";
import { DataHubStoryLoader } from "@/components/dashboard/DataHubStoryLoader";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { AmbientNetwork } from "@/components/visuals/AmbientNetwork";

/**
 * "Show me proof": IoTDataHub on a dark product stage. The stage is a `.theme-dark` region, navy in
 * both themes (the dashboard is a dark product), framed with a 1px border and a 16px radius; on
 * the dark theme it reads as a raised panel. Its own 64 to 96px padding stands in for the section
 * rhythm, so the section itself has none.
 *
 * Inside: the heading, ownership line, lead, protocol tag and CTA on the left; the scroll-driven
 * story below (steps beside a pinned dashboard). Nothing above #iotdatahub-demo may carry a
 * transform, or the pinned dashboard would lose the viewport as its reference (the stage is
 * `relative isolate`, neither of which affects sticky positioning, and the ambient network behind
 * the heading is a sibling layer, not an ancestor).
 */
export function DataHubShowcase() {
  return (
    <section id="iotdatahub" aria-labelledby="iotdatahub-title">
      <div className="container-page">
        <div className="theme-dark relative isolate rounded-lg border border-line bg-surface px-6 py-16 shadow-lg md:px-12 lg:px-16 lg:py-24">
          <AmbientNetwork
            className="inset-x-0 top-0 h-[32rem] rounded-t-lg"
            buttonClassName="top-3 right-3 md:top-4 md:right-4"
          />
          <div className="grid-page items-end gap-y-8">
            <Reveal className="col-span-4 md:col-span-8 lg:col-span-7">
              <SectionHeading
                id="iotdatahub-title"
                eyebrow={dataHub.eyebrow}
                eyebrowStyle="pill"
                title={dataHub.title}
                lead={
                  <>
                    <VerifyMarker verified={dataHub.ownership.verified}>
                      <p className="text-small text-fg-muted">{dataHub.ownership.text}</p>
                    </VerifyMarker>
                    <VerifyMarker verified={dataHub.lead.verified} className="mt-4">
                      <p className="text-fg-muted">{dataHub.lead.text}</p>
                    </VerifyMarker>
                  </>
                }
              />
            </Reveal>
            <Reveal
              index={1}
              className="col-span-4 flex flex-wrap items-center gap-4 md:col-span-8 lg:col-span-4 lg:col-start-9 lg:justify-end"
            >
              <VerifyMarker verified={dataHub.protocols.verified}>
                <ul aria-label="Supported protocols" className="flex flex-wrap gap-2">
                  {dataHub.protocols.items.map((protocol) => (
                    <li
                      key={protocol}
                      className="tabular inline-flex min-h-8 items-center rounded-full border border-line-strong px-4 text-small text-fg"
                    >
                      {protocol}
                    </li>
                  ))}
                </ul>
              </VerifyMarker>
              <AnimatedButton href={dataHub.cta.href} external size="lg">
                {dataHub.cta.label}
              </AnimatedButton>
            </Reveal>
          </div>

          <div className="mt-16">
            <DataHubStoryLoader
              steps={dataHub.steps}
              labels={{
                sidebar: dataHub.sidebarTerms.items,
                address: new URL(dataHub.cta.href).hostname.replace(/^www\./, ""),
                caption: dataHub.demoCaption,
              }}
              productHref={dataHub.cta.href}
              productLabel={dataHub.cta.label}
            />
          </div>

          {/* The story is long: the product link waits at its end too. */}
          <div className="mt-12 border-t border-line pt-12">
            <AnimatedButton href={dataHub.cta.href} external size="lg">
              {dataHub.cta.label}
            </AnimatedButton>
          </div>
        </div>
      </div>
    </section>
  );
}
