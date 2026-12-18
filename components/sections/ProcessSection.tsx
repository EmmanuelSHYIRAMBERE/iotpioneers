import { ArrowRight } from "lucide-react";
import { primaryCta } from "@/content/navigation";
import { processHeading, processSteps } from "@/content/process";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { cn } from "@/lib/cn";

/**
 * "How we work": three steps on a connecting line. Asymmetric at lg: the heading and the call to
 * action hold the left five columns (static: a sticky heading left empty space above the steps),
 * the steps run down columns 7 to 12. The line runs through the step markers; the first marker
 * is filled gold, the next two are outlined, so the eye starts at the beginning. The section ends
 * on a bordered step card above the bordered IoTDataHub stage, so its bottom padding is 64px.
 */
export function ProcessSection() {
  return (
    <section id="process" aria-labelledby="process-title" className="section-pad pb-16">
      <div className="container-page grid-page gap-y-12">
        <div className="col-span-4 md:col-span-6 lg:col-span-5">
          <Reveal>
            <VerifyMarker verified={processHeading.verified}>
              <SectionHeading
                id="process-title"
                eyebrow={processHeading.eyebrow}
                title={processHeading.title}
                lead={processHeading.lead}
              />
            </VerifyMarker>
            <AnimatedButton href={primaryCta.href} icon={ArrowRight} className="mt-8">
              {primaryCta.label}
            </AnimatedButton>
          </Reveal>
        </div>

        <div className="relative col-span-4 md:col-span-8 lg:col-span-6 lg:col-start-7">
          {/* The connecting line, from the first marker's centre to the last's. Outside the list,
              which may only hold list items. */}
          <span
            aria-hidden="true"
            className="absolute top-6 bottom-6 left-6 w-px -translate-x-1/2 bg-linear-to-b from-accent via-line-strong to-line-strong"
          />
          <ol className="relative flex flex-col gap-12">
            {processSteps.map((step, index) => (
              <Reveal as="li" key={step.id} index={index} stagger="rows" className="relative pl-20">
                <span
                  aria-hidden="true"
                  className={cn(
                    "tabular absolute top-0 left-0 flex size-12 items-center justify-center rounded-full border text-small font-semibold",
                    index === 0
                      ? "border-accent bg-accent text-on-accent"
                      : "border-line-strong bg-canvas text-fg",
                  )}
                >
                  {step.index}
                </span>
                <VerifyMarker
                  verified={step.verified}
                  className="rounded-lg border border-line bg-raised p-6 shadow-sm md:p-8"
                >
                  <h3 className="font-display text-h3 text-fg">{step.title}</h3>
                  <p className="mt-2 max-w-prose text-body text-fg-muted">{step.text}</p>
                </VerifyMarker>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
