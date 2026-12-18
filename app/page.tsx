import { contact } from "@/content/contact";
import { hero } from "@/content/hero";
import { navItems, primaryCta, products } from "@/content/navigation";
import { site } from "@/content/site";
import { Footer } from "@/components/layout/Footer";
import { MobileCtaBar } from "@/components/layout/MobileCtaBar";
import { Navbar } from "@/components/layout/Navbar";
import { CompanyIntro } from "@/components/sections/CompanyIntro";
import { ContactSection } from "@/components/sections/ContactSection";
import { DataHubShowcase } from "@/components/sections/DataHubShowcase";
import { HeroSection } from "@/components/sections/HeroSection";
import { PartnersSection } from "@/components/sections/PartnersSection";
import { PathsSection } from "@/components/sections/PathsSection";
import { ShopShowcase } from "@/components/sections/ShopShowcase";
import { SolutionsIndex } from "@/components/sections/SolutionsIndex";
import { VideoShowcase } from "@/components/sections/VideoShowcase";
import { WhySection } from "@/components/sections/WhySection";

/**
 * The single page, in the order of the visitor journey ("Signal to Insight"):
 *
 * 1. Hero (#top): who we are, the two actions, the products card and the globe.
 * 2. About (#about): what the company does; the hero flows straight into it.
 * 3. Partners (#partners): the organisations we work with (logo cards, real logos only).
 * 4. Why IoT Pioneers (#why): the bento of principles.
 * 5. Solutions (#solutions): the five capabilities, scroll driven.
 * 6. See IoT in Action (#videos): demonstration videos, played on request.
 * 7. IoTDataHub (#iotdatahub): the product showcase, a dark stage with the scroll story.
 * 8. Shop (#shop): the hardware catalogue.
 * 9. Which do you need? (#paths): three offering cards to choose from.
 * 10. Contact (#contact): the closing CTA banner, bridging into the footer; its lead carries the
 *     gist of the former "How we work" section.
 *
 * Backgrounds alternate canvas and surface bands (hairlines on both edges of each band); the
 * IoTDataHub stage and the CTA banner are the two dark panels in both themes.
 */
export default function HomePage() {
  return (
    <>
      <Navbar
        brandName={site.name.text}
        links={navItems}
        products={products}
        cta={primaryCta}
        email={contact.email}
        phone={contact.phone}
        phoneDisplay={contact.phoneDisplay}
      />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <HeroSection content={hero} products={products} />
        <CompanyIntro />
        <PartnersSection />
        <WhySection />
        <SolutionsIndex />
        <VideoShowcase />
        <DataHubShowcase />
        <ShopShowcase />
        <PathsSection />
        <ContactSection />
      </main>
      <Footer />
      <MobileCtaBar cta={primaryCta} phone={contact.phone} phoneDisplay={contact.phoneDisplay} />
    </>
  );
}
