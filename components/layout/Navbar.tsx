"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { NavItem, ProductEntry, SectionId } from "@/content/types";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { ScrollProgressIndicator } from "@/components/ui/ScrollProgressIndicator";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { useActiveSection } from "@/hooks/useActiveSection";
import { cn } from "@/lib/cn";
import { Logo } from "./Logo";
import { MobileNavigation } from "./MobileNavigation";
import { NavIndicator } from "./NavIndicator";
import { ProductsDropdown } from "./ProductsDropdown";

export interface NavbarProps {
  brandName: string;
  links: readonly NavItem[];
  products: readonly ProductEntry[];
  cta: { label: string; href: string };
  email: string;
  phone: string;
  phoneDisplay: string;
}

/** Every homepage section below the hero, in page order (app/page.tsx). */
const TRACKED_SECTIONS: readonly SectionId[] = [
  "about",
  "partners",
  "why",
  "solutions",
  "videos",
  "iotdatahub",
  "shop",
  "paths",
  "contact",
];

/**
 * Which nav link a section belongs to (sections without a link of their own map to the nearest
 * one). The videos demonstrate IoTDataHub, so they light "Products" with IoTDataHub and the Shop.
 */
function linkForSection(section: string | null): string | null {
  switch (section) {
    case "about":
    case "partners":
    case "why":
      return "#about";
    case "solutions":
      return "#solutions";
    case "videos":
    case "iotdatahub":
    case "shop":
      return "#iotdatahub";
    case "paths":
      return "#paths";
    case "contact":
      return "#contact";
    default:
      return null;
  }
}

/**
 * Sticky navigation: a 64px opaque bar in the canvas colour with a hairline under it, the same at
 * the top of the page and once it scrolls (second improvement pass: the translucent blurred
 * "glass" bar smeared grey over content scrolling beneath it). Nothing moves or resizes, so the
 * logo, links and CTA are always where the visitor left them. The current section's link gets a
 * quiet pill that slides between links (NavIndicator).
 */
export function Navbar({
  brandName,
  links,
  products,
  cta,
  email,
  phone,
  phoneDisplay,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const activeSection = useActiveSection(TRACKED_SECTIONS);
  const activeHref = linkForSection(activeSection);

  // Keep the hash in step with scrolling without adding history entries.
  useEffect(() => {
    const target = activeSection
      ? `#${activeSection}`
      : window.location.pathname + window.location.search;
    if (activeSection ? window.location.hash !== target : window.location.hash !== "") {
      window.history.replaceState(window.history.state, "", target);
    }
  }, [activeSection]);

  const closeMenu = useCallback((returnFocus: boolean) => {
    setMenuOpen(false);
    if (returnFocus) menuButtonRef.current?.focus();
  }, []);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <div className="border-b border-line bg-canvas">
          <div className="container-page flex h-16 items-center justify-between gap-6">
            <a
              href="#top"
              className="inline-flex min-h-11 items-center rounded-sm"
              aria-label={`${brandName}, back to top`}
            >
              <Logo alt="" size="nav" />
            </a>

            <nav aria-label="Main" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {links.map((link) => {
                  const active = activeHref === link.href;
                  if (link.label === "Products") {
                    return (
                      <li key={link.href}>
                        <ProductsDropdown label={link.label} products={products} active={active} />
                      </li>
                    );
                  }
                  return (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        aria-current={active ? "location" : undefined}
                        className={cn(
                          "relative inline-flex min-h-11 items-center rounded-full px-4 text-small font-medium transition-colors duration-150 ease-out",
                          active ? "text-fg" : "text-fg-muted hover:bg-subtle hover:text-fg",
                        )}
                      >
                        {active ? <NavIndicator /> : null}
                        <span className="relative">{link.label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex items-center gap-2">
              <ThemeToggle />
              <AnimatedButton href={cta.href} className="hidden md:inline-flex">
                {cta.label}
              </AnimatedButton>
              <button
                ref={menuButtonRef}
                type="button"
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                onClick={() => {
                  setMenuOpen((value) => !value);
                }}
                className="relative flex size-11 items-center justify-center rounded-full text-fg transition-colors duration-150 ease-out hover:bg-subtle lg:hidden"
              >
                <span aria-hidden="true" className="relative block h-3 w-6">
                  <span
                    className={cn(
                      "absolute left-0 block h-[1.5px] w-6 bg-current transition-transform duration-200 ease-out",
                      menuOpen ? "top-[5px] rotate-45" : "top-0",
                    )}
                  />
                  <span
                    className={cn(
                      "absolute left-0 block h-[1.5px] w-6 bg-current transition-transform duration-200 ease-out",
                      menuOpen ? "top-[5px] -rotate-45" : "top-[10.5px]",
                    )}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
        {!menuOpen ? <ScrollProgressIndicator /> : null}
      </header>

      <MobileNavigation
        open={menuOpen}
        onClose={closeMenu}
        triggerRef={menuButtonRef}
        links={links}
        products={products}
        cta={cta}
        email={email}
        phone={phone}
        phoneDisplay={phoneDisplay}
      />
    </>
  );
}
