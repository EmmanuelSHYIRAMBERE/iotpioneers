import type { Partner, Verifiable } from "./types";

const SOURCE = "Logo files supplied by the owner in public/images/partners (commit 8684f47)";
const TODO =
  "Confirm the relationship with this organisation, its official name and written permission to show its logo";

/**
 * The logo band under About. Only organisations whose logos the owner supplied appear here; none is
 * invented. The heading stays neutral ("work with", not "trusted by" or "clients") until the owner
 * confirms each relationship and the wording.
 */
export const partnersHeading = {
  eyebrow: "PARTNERS",
  title: "Organisations we work with",
  verified: false,
  source: "Neutral draft copy for the owner-supplied partner logos",
  todo: "Confirm the band's wording (partners, collaborators or clients) once each relationship is confirmed",
} as const satisfies Verifiable & Record<string, unknown>;

export const partners: readonly Partner[] = [
  {
    id: "lolwe",
    name: "Lolwe",
    logo: {
      src: "/images/partners/Lolwe_Logo_Tek.png",
      alt: "Lolwe logo",
      width: 1262,
      height: 466,
    },
    displayHeight: 32,
    verified: false,
    source: `${SOURCE}; name taken from the file name Lolwe_Logo_Tek.png (the artwork reads "LLW.")`,
    todo: TODO,
  },
  {
    id: "noble-agritech",
    name: "Noble Agri-Tech",
    logo: {
      src: "/images/partners/NobleAgritech.png",
      alt: "Noble Agri-Tech logo",
      width: 246,
      height: 174,
    },
    displayHeight: 64,
    verified: false,
    source: SOURCE,
    todo: TODO,
  },
  {
    id: "ulk",
    name: "ULK",
    logo: {
      src: "/images/partners/ULK.png",
      alt: "ULK logo",
      width: 225,
      height: 225,
    },
    displayHeight: 56,
    verified: false,
    source: SOURCE,
    todo: TODO,
  },
];
