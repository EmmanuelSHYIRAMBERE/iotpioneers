/**
 * Every content module, so the verification gate can walk all exports.
 * Add new content files here when they are created.
 */
import * as about from "@/content/about";
import * as contact from "@/content/contact";
import * as dataHub from "@/content/dataHub";
import * as faq from "@/content/faq";
import * as hero from "@/content/hero";
import * as images from "@/content/images";
import * as navigation from "@/content/navigation";
import * as newsletter from "@/content/newsletter";
import * as partners from "@/content/partners";
import * as pathTable from "@/content/pathTable";
import * as principles from "@/content/principles";
// Aliased so the module never shadows the global `process`.
import * as processContent from "@/content/process";
import * as shopHighlights from "@/content/shopHighlights";
import * as site from "@/content/site";
import * as social from "@/content/social";
import * as solutions from "@/content/solutions";
import * as videos from "@/content/videos";

export const contentModules: Record<string, Record<string, unknown>> = {
  site,
  navigation,
  hero,
  images,
  about,
  partners,
  principles,
  solutions,
  videos,
  process: processContent,
  dataHub,
  shopHighlights,
  pathTable,
  faq,
  contact,
  newsletter,
  social,
};
