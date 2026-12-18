import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Space_Grotesk } from "next/font/google";
import { contact } from "@/content/contact";
import { site } from "@/content/site";
import { socialLinks } from "@/content/social";
import { SkipLink } from "@/components/layout/SkipLink";
import { AnchorHighlight } from "@/components/ui/AnchorHighlight";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { RevealObserver } from "@/components/ui/RevealObserver";
import { buildOrganizationJsonLd } from "@/lib/structuredData";
import { isPlaceholder, isPreviewMode, resolveSiteUrl } from "@/lib/verification";
import { REDUCE_MOTION_STORAGE_KEY, THEME_STORAGE_KEY } from "@/lib/motion";
import "./globals.css";

/*
 * Two typefaces, both variable (one file each covers every weight): Space Grotesk for headings
 * and Inter for everything else. The former third face (JetBrains Mono) is gone; figures use
 * Inter's tabular numerals (`.tabular`).
 */
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space-grotesk",
  preload: true,
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  preload: true,
});

const preview = isPreviewMode();
const siteUrl = resolveSiteUrl(site.siteUrl.text);

/*
 * Icons and share images come from the file conventions in app/, which Next.js links in <head>
 * itself (they override any `icons` or `images` given here):
 * - favicon.ico (16, 32 and 48px), icon.png (192px) and apple-icon.png (180px, opaque): the logo
 *   mark from the lockup in bright gold on navy (the old icon.svg was a placeholder node motif);
 * - manifest.ts: /manifest.webmanifest with 192, 512 and maskable 512px copies in public/icons;
 * - opengraph-image.tsx and twitter-image.tsx: the same 1200 by 630 card for both.
 */
export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: site.metaTitle.text,
  description: site.metaDescription.text,
  applicationName: site.name.text,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name.text,
    title: site.metaTitle.text,
    description: site.metaDescription.text,
    url: "/",
    locale: "en",
  },
  twitter: {
    card: "summary_large_image",
    title: site.metaTitle.text,
    description: site.metaDescription.text,
  },
  // Preview builds (and anything with an unconfirmed domain) must never be indexed.
  robots:
    preview || isPlaceholder(site.siteUrl.text)
      ? { index: false, follow: false }
      : { index: true, follow: true },
};

/* Dark is the default theme whatever the system setting (app/globals.css), so the browser bar and
   the canvas before the stylesheet applies are navy as well. */
export const viewport: Viewport = {
  themeColor: "#0a1020",
  colorScheme: "dark",
};

/*
 * Runs before first paint (tiny, inline, so nothing flashes):
 * - `js` on <html>: scroll reveals may start hidden (without it, everything stays visible);
 * - the light theme, if the visitor picked it with the header toggle (dark is the default, set in
 *   CSS, so it is never stored);
 * - the footer's "Reduce motion" switch (data-reduce-motion), so loops and pause buttons that key
 *   off it never flash.
 */
const bootScript = `(function(){var d=document.documentElement;d.classList.add("js");try{if(localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})==="light")d.dataset.theme="light";if(localStorage.getItem(${JSON.stringify(REDUCE_MOTION_STORAGE_KEY)})==="true")d.dataset.reduceMotion="true"}catch(e){}})()`;

export default function RootLayout({ children }: { children: ReactNode }) {
  const organization = buildOrganizationJsonLd({
    legalName: site.legalName,
    siteUrl,
    siteUrlVerified: site.siteUrl.verified,
    contact,
    social: socialLinks,
    logoPath: null,
  });

  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        {organization ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }}
          />
        ) : null}
      </head>
      <body>
        <SkipLink />
        <MotionProvider>{children}</MotionProvider>
        <AnchorHighlight />
        <RevealObserver />
      </body>
    </html>
  );
}
