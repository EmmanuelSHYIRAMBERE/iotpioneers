import { about } from "@/content/about";
import { Reveal } from "@/components/ui/Reveal";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { IntroImages } from "./IntroImages";

/**
 * About: "Can I trust you?" An asymmetric editorial split. The statement, lead and focus areas
 * take six columns on the left; the photo pair sits in five on the right, offset by one column
 * and dropped below the text's first line so the two columns never mirror each other.
 */
export function CompanyIntro() {
  const showMissionVision = about.mission?.verified === true && about.vision?.verified === true;

  return (
    <section id="about" aria-labelledby="about-title" className="section-pad">
      <div className="container-page grid-page gap-y-16">
        <div className="col-span-4 md:col-span-7 lg:col-span-6">
          <Reveal>
            <p className="eyebrow-rule">{about.eyebrow}</p>
            <VerifyMarker verified={about.statement.verified} className="mt-6">
              {/* One line per entry from lg (4 lines at 40px); free flowing below. */}
              <h2 id="about-title" className="font-display text-display-l text-fg">
                {about.statement.lines.map((line, index) => (
                  <span key={line} className="lg:block">
                    {line}
                    {index < about.statement.lines.length - 1 ? " " : null}
                  </span>
                ))}
              </h2>
            </VerifyMarker>
          </Reveal>
          <Reveal index={1}>
            <VerifyMarker verified={about.lead.verified} className="mt-8">
              <p className="max-w-prose text-lead text-fg-muted">{about.lead.text}</p>
            </VerifyMarker>
            <VerifyMarker verified={about.body.verified} className="mt-4">
              <p className="max-w-prose text-body text-fg-muted">{about.body.text}</p>
            </VerifyMarker>
          </Reveal>
          <VerifyMarker verified={about.focusAreas.verified} className="mt-12">
            <ul
              aria-label="Focus areas"
              className="grid grid-cols-1 gap-4 border-t border-line pt-8 sm:grid-cols-2"
            >
              {about.focusAreas.items.map((item, index) => (
                <Reveal
                  as="li"
                  key={item}
                  index={index}
                  stagger="items"
                  className="flex min-h-12 items-center gap-4 rounded-md border border-line bg-surface px-4"
                >
                  <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-accent" />
                  <span className="font-display text-body font-medium text-fg">{item}</span>
                </Reveal>
              ))}
            </ul>
          </VerifyMarker>
        </div>

        <div className="col-span-4 md:col-span-8 lg:col-span-5 lg:col-start-8 lg:pt-16">
          <IntroImages
            large={about.images.large}
            small={about.images.small}
            annotation={about.annotation.text}
            annotationVerified={about.annotation.verified}
          />
        </div>

        {showMissionVision && about.mission && about.vision ? (
          <div className="col-span-full grid gap-12 md:grid-cols-2">
            {[
              { label: "MISSION", text: about.mission.text },
              { label: "VISION", text: about.vision.text },
            ].map((block) => (
              <Reveal key={block.label}>
                <p className="label text-fg-muted">{block.label}</p>
                <div className="mt-2 h-px bg-line" />
                <p className="mt-6 font-display text-h3 text-fg">{block.text}</p>
              </Reveal>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
