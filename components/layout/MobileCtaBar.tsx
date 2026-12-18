"use client";

import { useEffect, useState } from "react";
import { Phone } from "lucide-react";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { ICON_STROKE } from "@/lib/tokens";

export interface MobileCtaBarProps {
  cta: { label: string; href: string };
  phone: string;
  phoneDisplay: string;
}

/**
 * Sticky CTA bar for phones and tablets (below lg, where the navbar CTA is hidden or the menu
 * is closed). It slides up once the hero has scrolled out of view and steps aside again while the
 * contact section or the footer is on screen, so it never covers the real call to action. While
 * hidden it is `inert`: not focusable and out of the accessibility tree. html's
 * scroll-padding-bottom keeps focused elements from ending up behind it.
 */
export function MobileCtaBar({ cta, phone, phoneDisplay }: MobileCtaBarProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("top");
    const ends = [document.getElementById("contact"), document.querySelector("footer")].filter(
      (element): element is HTMLElement => element !== null,
    );
    if (!hero || typeof IntersectionObserver === "undefined") return;

    let pastHero = false;
    const endsInView = new Set<Element>();
    const update = (): void => {
      setVisible(pastHero && endsInView.size === 0);
    };

    // The hero counts as gone once only the strip under the fixed navbar is left of it.
    const navHeight =
      parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--spacing-nav")) ||
      64;
    const heroObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const rootTop = entry.rootBounds?.top ?? navHeight;
          pastHero =
            (!entry.isIntersecting && entry.boundingClientRect.top < 0) ||
            entry.boundingClientRect.bottom <= rootTop + 1;
        }
        update();
      },
      { threshold: 0, rootMargin: `-${String(navHeight)}px 0px 0px 0px` },
    );
    heroObserver.observe(hero);

    const endObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) endsInView.add(entry.target);
          else endsInView.delete(entry.target);
        }
        update();
      },
      { threshold: 0 },
    );
    ends.forEach((element) => {
      endObserver.observe(element);
    });

    return () => {
      heroObserver.disconnect();
      endObserver.disconnect();
    };
  }, []);

  return (
    <div
      data-mobile-cta=""
      data-visible={visible}
      inert={!visible}
      className="mobile-cta fixed inset-x-0 bottom-0 z-30 border-t border-line bg-raised shadow-lg lg:hidden"
    >
      <div className="container-page flex items-center gap-4 pt-4 pb-[max(16px,env(safe-area-inset-bottom))]">
        <a
          href={`tel:${phone}`}
          aria-label={`Call us on ${phoneDisplay}`}
          className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line-strong text-fg transition-colors duration-150 ease-out hover:border-input hover:bg-subtle active:bg-subtle"
        >
          <Phone aria-hidden="true" size={18} strokeWidth={ICON_STROKE} />
        </a>
        <AnimatedButton href={cta.href} className="flex-1">
          {cta.label}
        </AnimatedButton>
      </div>
    </div>
  );
}
