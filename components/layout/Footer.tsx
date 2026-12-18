import {
  ArrowUpRight,
  Facebook,
  Github,
  Instagram,
  Linkedin,
  Twitter,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import { contact } from "@/content/contact";
import { footerCompanyLinks, products } from "@/content/navigation";
import { site } from "@/content/site";
import { socialLinks } from "@/content/social";
import type { SocialPlatform } from "@/content/types";
import { ReduceMotionToggle } from "@/components/ui/ReduceMotionToggle";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { AnimatedBackground } from "@/components/visuals/AnimatedBackground";
import { ICON_STROKE } from "@/lib/tokens";
import { BackToTop } from "./BackToTop";
import { Logo } from "./Logo";
import { NewsletterSignup } from "./NewsletterSignup";

const SOCIAL_ICONS: Record<SocialPlatform, LucideIcon> = {
  linkedin: Linkedin,
  instagram: Instagram,
  youtube: Youtube,
  facebook: Facebook,
  x: Twitter,
  github: Github,
};

/** Footer links: muted until hovered, 44px tall for touch, 150ms colour change. */
const linkClass =
  "group inline-flex min-h-11 items-center gap-2 text-small text-fg-muted transition-colors duration-150 ease-out hover:text-fg";
const headingClass = "label text-fg";

/** Non-breaking space. */
const NBSP = String.fromCharCode(160);

/** Renders "IoT Pioneers Shop ↗" with the last word and the icon kept together on one line. */
function InlineIconText({ text }: { text: string }) {
  const words = text.split(" ");
  const last = words.pop() ?? "";
  const lead = words.join(" ");
  return (
    <>
      {lead ? `${lead} ` : null}
      <span className="whitespace-nowrap">
        {last}
        {NBSP}
        <ArrowUpRight
          aria-hidden="true"
          size={16}
          strokeWidth={ICON_STROKE}
          className="inline-block align-[-2px] transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      </span>
    </>
  );
}

/**
 * Footer on the surface tone (it continues the lower half of the closing CTA section, whose
 * hairline is the footer's top edge). Brand, Company, Products and Contact columns (four at lg,
 * two at md, one on phones), the product updates sign-up, then the copyright, the site's own
 * "Reduce motion" switch (it stops every ambient loop and still frames the globe, see
 * hooks/useAmbientMotion.ts) and Back to top. Nothing here uses Reveal: the bottom of the page may never scroll far enough to trigger it.
 */
export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative isolate bg-surface pt-16 pb-8 text-fg">
      {site.flags.imigongoTexture ? (
        <AnimatedBackground variant="imigongoTexture" className="-z-10" />
      ) : null}
      <div className="container-page">
        <div className="grid-page gap-y-12">
          {/* Brand */}
          <div className="col-span-4 md:col-span-8 lg:col-span-4">
            <Logo alt={site.name.text} size="footer" />
            <VerifyMarker verified={site.shortDescription.verified} className="mt-6">
              <p className="max-w-[40ch] text-small text-fg-muted">{site.shortDescription.text}</p>
            </VerifyMarker>
            {socialLinks.length > 0 ? (
              <ul aria-label="Social media" className="mt-6 flex flex-wrap gap-2">
                {socialLinks.map((social) => {
                  const Icon = SOCIAL_ICONS[social.platform];
                  return (
                    <li key={social.href}>
                      <VerifyMarker verified={social.verified} as="span" className="block">
                        <a
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${social.label} (opens in a new tab)`}
                          className="flex size-11 items-center justify-center rounded-full border border-line-strong bg-raised text-fg-muted transition-colors duration-150 ease-out hover:border-input hover:text-fg"
                        >
                          <Icon aria-hidden="true" size={18} strokeWidth={ICON_STROKE} />
                        </a>
                      </VerifyMarker>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>

          {/* Company */}
          <nav aria-labelledby="footer-company" className="col-span-2 lg:col-span-2 lg:col-start-6">
            <h2 id="footer-company" className={headingClass}>
              Company
            </h2>
            <ul className="mt-2 flex flex-col">
              {footerCompanyLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className={linkClass}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Products */}
          <nav aria-labelledby="footer-products" className="col-span-2 lg:col-span-2">
            <h2 id="footer-products" className={headingClass}>
              Products
            </h2>
            <ul className="mt-2 flex flex-col">
              {products.map((product) => (
                <li key={product.id}>
                  <a
                    href={product.externalHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    {/* Issue 34: the icon stays inline after the last word (no-wrap group with a
                        non-breaking space), so it never drifts to the far right. */}
                    <span>
                      <InlineIconText text={product.name} />
                    </span>
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div className="col-span-4 md:col-span-4 lg:col-span-3 lg:col-start-10">
            <h2 className={headingClass}>Contact</h2>
            <VerifyMarker verified={contact.verified} className="mt-2">
              <address className="flex flex-col not-italic">
                <a href={`mailto:${contact.email}`} className={`${linkClass} break-all`}>
                  {contact.email}
                </a>
                <a href={`tel:${contact.phone}`} className={`${linkClass} tabular`}>
                  {contact.phoneDisplay}
                </a>
                <p className="mt-2 max-w-[36ch] text-small text-fg-muted">{contact.address}</p>
                <p className="mt-2 text-small text-fg-muted">{contact.hours}</p>
              </address>
            </VerifyMarker>
          </div>
        </div>

        {/* Product updates sign-up (mailto based until a mailing list service is chosen). */}
        <NewsletterSignup className="mt-16 border-t border-line pt-12" />

        <div className="mt-12 flex flex-col gap-4 border-t border-line pt-6 md:flex-row md:items-center md:justify-between">
          <VerifyMarker verified={site.legalName.verified}>
            <p className="text-small text-fg-muted">
              © {year} {site.legalName.text}. All rights reserved.
            </p>
          </VerifyMarker>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
            <ReduceMotionToggle />
            <BackToTop />
          </div>
        </div>
      </div>
    </footer>
  );
}
