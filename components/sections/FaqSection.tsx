import { Mail } from "lucide-react";
import { contact, contactSection } from "@/content/contact";
import { faqHeading, faqItems } from "@/content/faq";
import { Accordion } from "@/components/ui/Accordion";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { ICON_STROKE } from "@/lib/tokens";

/**
 * FAQ: the heading and a direct email link in the left four columns, the accordion in columns 6
 * to 12 at lg. The first answer starts open so the pattern explains itself. On the page canvas,
 * between the surface band of "Which do you need?" and the closing CTA banner.
 */
export function FaqSection() {
  const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(contactSection.emailSubject)}`;
  return (
    <section id="faq" aria-labelledby="faq-title" className="section-pad">
      <div className="container-page grid-page gap-y-12">
        <Reveal className="col-span-4 md:col-span-6 lg:col-span-4">
          <VerifyMarker verified={faqHeading.verified}>
            <SectionHeading
              id="faq-title"
              eyebrow={faqHeading.eyebrow}
              title={faqHeading.title}
              lead={faqHeading.lead}
            />
          </VerifyMarker>
          <a
            href={mailto}
            className="group mt-8 inline-flex min-h-11 items-center gap-2 rounded-sm font-medium text-accent-text underline-offset-4 hover:underline"
          >
            <Mail aria-hidden="true" size={16} strokeWidth={ICON_STROKE} />
            {contact.email}
          </a>
        </Reveal>

        <Reveal index={1} className="col-span-4 md:col-span-8 lg:col-span-7 lg:col-start-6">
          <VerifyMarker verified={faqItems.every((item) => item.verified)}>
            <Accordion
              idPrefix="faq"
              defaultOpen={faqItems[0] ? [faqItems[0].id] : []}
              items={faqItems.map((item) => ({
                id: item.id,
                title: item.question,
                content: <p className="max-w-prose text-body text-fg-muted">{item.answer}</p>,
              }))}
            />
          </VerifyMarker>
        </Reveal>
      </div>
    </section>
  );
}
