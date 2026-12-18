import Image from "next/image";
import { partners, partnersHeading } from "@/content/partners";
import { VerifyMarker } from "@/components/ui/VerifyMarker";

/**
 * Partner logo band: owner-supplied logos only, in muted grayscale. Two of the files are opaque
 * (white backgrounds), so the logos blend instead of sitting in boxes: multiply on the light theme
 * (white drops out), inverted and screened on the dark theme (the white turns navy and the marks
 * read light). Logos are images with alt text, not links: no partner URLs have been supplied.
 *
 * No scroll reveal here on purpose: a fading or moving parent becomes its own stacking context,
 * which would isolate the blend and flash the white boxes while the reveal runs.
 *
 * A compact band (64px padding instead of the 96px section rhythm), framed by hairlines.
 */
export function PartnersSection() {
  if (partners.length === 0) return null;
  return (
    <section
      id="partners"
      aria-labelledby="partners-title"
      className="border-y border-line bg-surface py-16"
    >
      <div className="container-page grid-page items-center gap-y-8">
        <VerifyMarker
          verified={partnersHeading.verified}
          className="col-span-4 md:col-span-8 lg:col-span-3"
        >
          <p className="label text-accent-text">{partnersHeading.eyebrow}</p>
          <h2 id="partners-title" className="mt-2 font-display text-h4 text-fg">
            {partnersHeading.title}
          </h2>
        </VerifyMarker>
        <ul className="col-span-4 flex flex-wrap items-center gap-x-16 gap-y-8 md:col-span-8 lg:col-span-9 lg:justify-end">
          {partners.map((partner) => {
            const width = Math.round(
              (partner.logo.width / partner.logo.height) * partner.displayHeight,
            );
            return (
              <li key={partner.id} className="flex items-center">
                <VerifyMarker verified={partner.verified} as="span" className="block">
                  <Image
                    src={partner.logo.src}
                    alt={partner.logo.alt}
                    width={width}
                    height={partner.displayHeight}
                    sizes={`${String(width)}px`}
                    loading="lazy"
                    className="block max-w-none opacity-80 mix-blend-multiply contrast-125 grayscale dark:opacity-90 dark:mix-blend-screen dark:invert"
                  />
                </VerifyMarker>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
