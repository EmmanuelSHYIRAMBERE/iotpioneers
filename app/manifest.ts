import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { colors } from "@/lib/tokens";

export const dynamic = "force-static";

/**
 * Web app manifest (served at /manifest.webmanifest and linked by Next.js). The icons are the
 * client's logo mark from the lockup (public/images/brand/iotpioneers-logo.png) in the bright gold
 * on the brand navy: the same artwork as app/icon.png, app/apple-icon.png and app/favicon.ico. The
 * maskable copy keeps the mark inside the 80% safe zone. Replace all of them once the client
 * supplies an icon-only vector mark (content/site.ts, logo todo).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name.text,
    short_name: site.name.text,
    description: site.metaDescription.text,
    start_url: "/",
    display: "standalone",
    background_color: colors.neutral950,
    theme_color: colors.neutral950,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
