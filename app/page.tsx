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
import { FaqSection } from "@/components/sections/FaqSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { PartnersSection } from "@/components/sections/PartnersSection";
import { PathTableSection } from "@/components/sections/PathTableSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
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
 * 7. How we work (#process): three steps on a connecting line.
 * 8. IoTDataHub (#iotdatahub): the product showcase, a dark stage with the scroll story.
 * 9. Shop (#shop): the hardware catalogue.
 * 10. Which do you need? (#paths): the offering comparison table.
 * 11. FAQ (#faq).
 * 12. Contact (#contact): the closing CTA banner, bridging into the footer.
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
        <ProcessSection />
        <DataHubShowcase />
        <ShopShowcase />
        <PathTableSection />
        <FaqSection />
        <ContactSection />
      </main>
      <Footer />
      <MobileCtaBar cta={primaryCta} phone={contact.phone} phoneDisplay={contact.phoneDisplay} />
    </>
  );
}
