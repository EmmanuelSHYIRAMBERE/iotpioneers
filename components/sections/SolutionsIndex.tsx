import { solutions, solutionsHeading } from "@/content/solutions";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { SolutionsIndexClient } from "./SolutionsIndexClient";

/**
 * "What can you do for me?" The capability index as a scroll story with a sticky panel. The band
 * ends on the bordered panel card, so its bottom padding is 64px (the 210px section gap rule).
 */
export function SolutionsIndex() {
  return (
    <section
      id="solutions"
      aria-labelledby="solutions-title"
      className="section-pad border-y border-line bg-surface pb-16"
    >
      <div className="container-page">
        <Reveal className="max-w-3xl">
          <VerifyMarker verified={solutionsHeading.verified}>
            <SectionHeading
              id="solutions-title"
              eyebrow={solutionsHeading.eyebrow}
              title={solutionsHeading.title}
              lead={solutionsHeading.lead}
            />
          </VerifyMarker>
        </Reveal>
        <div className="mt-12 lg:mt-16">
          <SolutionsIndexClient solutions={solutions} />
        </div>
      </div>
    </section>
  );
}
