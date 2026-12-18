import Image from "next/image";
import { partners, partnersHeading } from "@/content/partners";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { Reveal } from "@/components/ui/Reveal";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { cn } from "@/lib/cn";

/**
 * Partner cards: owner-supplied logos only, in full colour at full opacity. Every card has the same
 * plate, coloured to suit the file: white behind logos drawn on an opaque white background, navy
 * behind light artwork on transparency (the deepest navy in the dark theme, so the plate still
 * reads against the navy card). Each logo's display height evens out the different shapes;
 * a logo narrower than its plate scales down whole (object-contain). A description and a website
 * link appear only once the owner supplies them (none yet: see the todos in content/partners.ts).
 *
 * Phones: one column of horizontal cards, plate on the left. From sm: three columns, plate on top.
 * A compact band (64px padding instead of the 96px rhythm), framed by hairlines.
 */
export function PartnersSection() {
  if (partners.length === 0) return null;
  return (
    <section
      id="partners"
      aria-labelledby="partners-title"
      className="border-y border-line bg-surface py-16"
    >
      <div className="container-page">
        <Reveal>
          <VerifyMarker verified={partnersHeading.verified} className="reveal-cascade">
            <p className="eyebrow-rule">{partnersHeading.eyebrow}</p>
            <h2 id="partners-title" className="mt-2 font-display text-h3 text-fg">
              {partnersHeading.title}
            </h2>
          </VerifyMarker>
        </Reveal>
        <ul className="mt-8 grid gap-4 sm:grid-cols-3 lg:gap-6">
          {partners.map((partner, index) => {
            const width = Math.round(
              (partner.logo.width / partner.logo.height) * partner.displayHeight,
            );
            return (
              <Reveal as="li" key={partner.id} index={index}>
                <VerifyMarker verified={partner.verified} className="h-full">
                  <article className="flex h-full overflow-hidden rounded-lg border border-line bg-raised shadow-sm sm:flex-col">
                    <div
                      className={cn(
                        "flex h-24 w-32 shrink-0 items-center justify-center p-4 sm:h-36 sm:w-auto sm:px-8",
                        partner.plate === "dark"
                          ? "bg-neutral-900 dark:bg-neutral-950"
                          : "bg-white",
                      )}
                    >
                      <Image
                        src={partner.logo.src}
                        alt={partner.logo.alt}
                        width={width}
                        height={partner.displayHeight}
                        sizes={`${String(width)}px`}
                        loading="lazy"
                        className="block max-h-full object-contain"
                      />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 border-l border-line px-4 py-4 sm:border-t sm:border-l-0 sm:px-6">
                      {/* Long names ("Kigali Independent University (ULK)") wrap on balanced
                          lines at every width; words never break. */}
                      <h3 className="font-display text-h4 text-balance text-fg">{partner.name}</h3>
                      {partner.description ? (
                        <p className="text-small text-fg-muted">{partner.description}</p>
                      ) : null}
                      {partner.url ? (
                        <AnimatedButton
                          href={partner.url}
                          external
                          variant="link"
                          ariaLabel={`${partnersHeading.linkLabel}: ${partner.name} (opens in a new tab)`}
                          className="self-start"
                        >
                          {partnersHeading.linkLabel}
                        </AnimatedButton>
                      ) : null}
                    </div>
                  </article>
                </VerifyMarker>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
