import type { CSSProperties } from "react";
import { ArrowRight, LayoutDashboard, ShoppingBag } from "lucide-react";
import type { ProductEntry } from "@/content/types";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { stagger } from "@/lib/motion";
import { ICON_STROKE } from "@/lib/tokens";
import { HeroGlobe } from "./HeroGlobe";

export interface HeroContent {
  eyebrow: string;
  lineOneLead: string;
  emphasis: string;
  lineTwo: string;
  lead: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  chips: readonly { id: string; label: string; href: string }[];
  verified: boolean;
}

export interface HeroSectionProps {
  content: HeroContent;
  /** The two products, for the descriptions on the featured card. */
  products: readonly ProductEntry[];
}

/** Entrance step for the CSS rise (60ms apart, 250ms each). */
function rise(step: number): CSSProperties {
  return { "--rise-delay": `${String(step * stagger.items)}ms` } as CSSProperties;
}

/**
 * Split hero. Left: the brand line as the h1, the lead, the two CTAs. Right: the connected globe
 * (devices sending data to the platform) with the "Our products" card resting on its lower edge.
 * Below lg the column stacks text, globe, then card, so the message and both actions come first
 * and the globe is still in the first screen on a phone.
 *
 * Server rendered; only the globe is a client island. The entrance is CSS (a 16px rise, 60ms
 * apart) so it runs before hydration; the h1 is the LCP element and only moves, it is never
 * transparent. Behind it all sits the first of the page's two gradient meshes.
 */
export function HeroSection({ content, products }: HeroSectionProps) {
  const cards = content.chips.map((chip) => ({
    ...chip,
    description: products.find((product) => product.id === chip.id)?.description ?? "",
    Icon: chip.id === "iotdatahub" ? LayoutDashboard : ShoppingBag,
  }));

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      // From lg the decorative globe column runs about 64px below the text, so the hero keeps only
      // 32px of its own bottom padding and the join with About stays within the 210px gap rule.
      className="hero-offset relative isolate pb-16 lg:pb-8"
    >
      <div aria-hidden="true" className="mesh-hero absolute inset-0 -z-10" />

      <div className="container-page grid-page items-center gap-y-12">
        <div className="col-span-4 md:col-span-8 lg:col-span-6">
          <VerifyMarker verified={content.verified} tagPosition="top-left">
            <p className="hero-rise eyebrow" style={rise(0)}>
              {content.eyebrow}
            </p>
            <h1
              id="hero-title"
              className="hero-rise-solid mt-6 font-display text-display-xl text-fg"
              style={rise(1)}
            >
              <span className="block">
                {content.lineOneLead} <span className="text-accent-text">{content.emphasis}</span>
              </span>
              <span className="block">{content.lineTwo}</span>
            </h1>
            <p className="hero-rise mt-6 max-w-lead text-lead text-fg-muted" style={rise(2)}>
              {content.lead}
            </p>
          </VerifyMarker>

          <div className="hero-rise mt-8 flex flex-col gap-4 sm:flex-row" style={rise(3)}>
            <AnimatedButton
              href={content.primaryCta.href}
              size="lg"
              icon={ArrowRight}
              className="w-full sm:w-auto"
            >
              {content.primaryCta.label}
            </AnimatedButton>
            <AnimatedButton
              href={content.secondaryCta.href}
              size="lg"
              variant="secondary"
              className="w-full sm:w-auto"
            >
              {content.secondaryCta.label}
            </AnimatedButton>
          </div>
        </div>

        <div className="relative col-span-4 flex flex-col gap-8 md:col-span-8 lg:col-span-6 lg:block">
          {/* The featured products card: 95% opaque so its text stays crisp over the globe. Over the
              globe from lg; in the flow below. */}
          <div
            className="hero-rise relative z-[4] rounded-lg border border-line bg-raised/95 p-2 shadow-lg backdrop-blur-sm sm:max-w-[400px] lg:absolute lg:bottom-12 lg:left-0 lg:w-[340px]"
            style={rise(4)}
          >
            <p id="hero-products-label" className="label px-4 pt-2 pb-1 text-fg-muted">
              Our products
            </p>
            <ul aria-labelledby="hero-products-label" className="flex flex-col">
              {cards.map(({ id, label, href, description, Icon }) => (
                <li key={id}>
                  <a
                    href={href}
                    className="group flex min-h-16 items-center gap-4 rounded-md p-4 transition-colors duration-150 ease-out hover:bg-subtle"
                  >
                    <span className="relative flex size-10 shrink-0 items-center justify-center rounded-md border border-line bg-raised text-accent-text">
                      <Icon aria-hidden="true" size={20} strokeWidth={ICON_STROKE} />
                      {id === "iotdatahub" ? (
                        <span
                          aria-hidden="true"
                          className="absolute -top-0.5 -right-0.5 flex size-2"
                        >
                          <span className="motion-loop absolute inset-0 animate-pulse-dot rounded-full bg-data" />
                          <span className="relative size-2 rounded-full bg-data" />
                        </span>
                      ) : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-body font-semibold text-fg">
                        {label}
                      </span>
                      {description ? (
                        <span className="block text-small text-fg-muted">{description}</span>
                      ) : null}
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      size={16}
                      strokeWidth={ICON_STROKE}
                      className="shrink-0 text-fg-muted transition-transform duration-150 ease-out group-hover:translate-x-0.5"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Below lg the globe comes before the products card, right after the actions. */}
          <HeroGlobe className="order-first lg:order-none" />
        </div>
      </div>
    </section>
  );
}
