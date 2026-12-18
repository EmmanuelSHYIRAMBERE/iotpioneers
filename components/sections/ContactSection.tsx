"use client";

import { useRef } from "react";
import Image from "next/image";
import { Mail, MapPin, Phone } from "lucide-react";
import { contact, contactSection } from "@/content/contact";
import { ctaImage } from "@/content/images";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { CopyToClipboard } from "@/components/ui/CopyToClipboard";
import { MountWhenNear } from "@/components/ui/MountWhenNear";
import { Reveal } from "@/components/ui/Reveal";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { AnimatedBackground } from "@/components/visuals/AnimatedBackground";
import { ParticleNetwork } from "@/components/visuals/ParticleNetwork";
import { StaticNetwork } from "@/components/visuals/StaticNetwork";
import { ICON_STROKE } from "@/lib/tokens";

/**
 * Closing CTA: "How do I start?"
 *
 * A dark banner (`.theme-dark`, the same in both themes) over the page's second and last gradient
 * mesh. Asymmetric: the pitch and both buttons on the left, the direct contact details on the
 * right. The node network converges into one bright node in the empty space above the details,
 * never over text (audit issue 30), closing the "Signal to Insight" story.
 *
 * The banner straddles the top edge of the footer: the lower half of the banner's band is painted
 * in the footer's surface colour, so the panel reads as the bridge between page and footer.
 * The section's own 64 to 96px top padding separates the banner from the "Which do you need?"
 * band above it (that gap was the FAQ's bottom padding until the FAQ left the homepage).
 * No contact form (there is no verified endpoint).
 */
export function ContactSection() {
  const textRef = useRef<HTMLDivElement>(null);
  const focusRef = useRef<HTMLSpanElement>(null);
  const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(contactSection.emailSubject)}`;
  const tel = `tel:${contact.phone}`;

  const details = [
    {
      id: "email",
      icon: Mail,
      text: contact.email,
      href: `mailto:${contact.email}`,
      copyLabel: "email address",
    },
    { id: "phone", icon: Phone, text: contact.phoneDisplay, href: tel, copyLabel: "phone number" },
    { id: "place", icon: MapPin, text: contact.locality, href: null, copyLabel: "location" },
  ] as const;

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative isolate pt-16 lg:pt-24"
    >
      <div className="relative">
        {/* Lower half in the footer colour, with the footer's top hairline running behind the panel. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-1/2 border-t border-line bg-surface"
        />

        <div className="container-page">
          <div className="theme-dark relative isolate overflow-hidden rounded-lg border border-line shadow-lg">
            <AnimatedBackground variant="ctaMesh" className="-z-30" />
            {ctaImage.src ? (
              // Stand-in photo as a faint monochrome texture over the mesh; decorative only. At 5%
              // muted text stays above 4.5:1 even over a white pixel at the glow's peak (docs/05).
              <div aria-hidden="true" className="absolute inset-0 -z-20">
                <Image
                  src={ctaImage.src}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 1200px, 100vw"
                  className="object-cover opacity-5 mix-blend-luminosity grayscale"
                />
              </div>
            ) : null}
            <MountWhenNear
              className="absolute inset-0 -z-10"
              fallback={<StaticNetwork variant="converge" seed={23} focus={{ x: 0.8, y: 0.4 }} />}
            >
              <ParticleNetwork mode="converge" seed={23} calmRef={textRef} focusRef={focusRef} />
            </MountWhenNear>

            <div className="grid-page px-6 py-16 md:px-12 lg:px-16 lg:py-24">
              {/* Nodes stay at 0.3 opacity or less over this column. */}
              <div ref={textRef} className="col-span-4 md:col-span-8 lg:col-span-7">
                <Reveal>
                  <VerifyMarker verified={contactSection.verified} className="reveal-cascade">
                    <p className="eyebrow">{contactSection.eyebrow}</p>
                    <h2 id="contact-title" className="mt-4 font-display text-display-l text-fg">
                      {contactSection.titleLead}{" "}
                      <span className="text-accent-text">{contactSection.titleEmphasis}</span>
                    </h2>
                    <p className="mt-4 max-w-prose text-lead text-fg-muted">{contactSection.lead}</p>
                  </VerifyMarker>
                </Reveal>

                <Reveal index={1}>
                  <VerifyMarker
                    verified={contact.verified}
                    className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap"
                  >
                    <AnimatedButton href={mailto} size="lg" icon={Mail} iconPosition="left">
                      {contactSection.emailLabel}
                    </AnimatedButton>
                    <AnimatedButton
                      href={tel}
                      size="lg"
                      variant="secondary"
                      icon={Phone}
                      iconPosition="left"
                      ariaLabel={`${contactSection.callLabel} on ${contact.phoneDisplay}`}
                    >
                      {contactSection.callLabel}
                    </AnimatedButton>
                  </VerifyMarker>
                </Reveal>
              </div>

              {/* Five columns at lg so the email address fits on one line; four from xl. */}
              <div className="col-span-4 flex flex-col md:col-span-8 lg:col-span-5 lg:col-start-8 xl:col-span-4 xl:col-start-9">
                {/* Empty by design: the network converges in the middle of this space. 64px tall
                    on small screens, the rest of the column height from lg. */}
                <div aria-hidden="true" className="relative h-16 lg:h-auto lg:min-h-16 lg:flex-1">
                  <span
                    ref={focusRef}
                    data-converge-point=""
                    className="pointer-events-none absolute top-1/2 left-1/2 size-px"
                  />
                </div>

                <Reveal index={2}>
                  <VerifyMarker verified={contact.verified}>
                    <ul
                      aria-label="Contact details"
                      className="tabular divide-y divide-line border-y border-line text-small"
                    >
                      {details.map((detail) => {
                        const Icon = detail.icon;
                        return (
                          <li key={detail.id} className="flex items-center gap-4 py-2">
                            <span
                              aria-hidden="true"
                              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-line-strong text-accent-text"
                            >
                              <Icon size={16} strokeWidth={ICON_STROKE} />
                            </span>
                            {detail.href ? (
                              <a
                                href={detail.href}
                                className="inline-flex min-h-11 min-w-0 flex-1 items-center break-all text-fg underline-offset-4 hover:underline"
                              >
                                {detail.text}
                              </a>
                            ) : (
                              <span className="min-w-0 flex-1 text-fg">{detail.text}</span>
                            )}
                            <CopyToClipboard value={detail.text} label={detail.copyLabel} />
                          </li>
                        );
                      })}
                    </ul>
                  </VerifyMarker>
                </Reveal>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
