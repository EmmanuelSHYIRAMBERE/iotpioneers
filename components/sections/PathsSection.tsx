import { pathCards, pathHeading } from "@/content/pathTable";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { PathCards } from "./PathCards";

/**
 * "Which do you need?" (#paths, second improvement pass): three interactive cards, one per
 * offering (engineering services, IoTDataHub, IoT Pioneers Shop), replacing the comparison table.
 * Each card keeps the table's CTA and destination: "Start a project" goes to #contact; IoTDataHub
 * and the Shop open in a new tab. The heading and the cards reveal in a stagger as they scroll in.
 */
export function PathsSection() {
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
        <PathCards
          cards={pathCards}
          groupLabel={pathHeading.groupLabel}
          bestForLabel={pathHeading.bestForLabel}
          className="mt-12"
        />
      </div>
    </section>
  );
}
