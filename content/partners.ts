import type { Partner, Verifiable } from "./types";

const SOURCE = "Logo files supplied by the owner in public/images/partners (commit 8684f47)";
/** The owner supplied the partners' display names on 2026-12-18 (second improvement pass). */
const NAME_SOURCE = "display name supplied by the owner on 2026-12-18";
const TODO =
  "Confirm the relationship with this organisation, the display name supplied on 2026-12-18 and written permission to show its logo; supply a one-line description of the work together and the official website (both shown on the card once supplied)";
const LOW_RES =
  "; supply a sharper logo (SVG, or PNG at least 400px tall): this file is upscaled on high density screens";

/**
 * The partner cards under About. Only organisations whose logos the owner supplied appear here;
 * none is invented. The heading stays neutral ("work with", not "trusted by" or "clients") until
 * the owner confirms each relationship and the wording. A card shows a description and a website
 * link only once the owner supplies them: none is drafted here.
 */
export const partnersHeading = {
  eyebrow: "PARTNERS",
  title: "Organisations we work with",
  /** Shown on a card only once that partner's website is supplied. */
  linkLabel: "Visit website",
  verified: false,
  source: "Neutral draft copy for the owner-supplied partner logos",
  todo: "Confirm the band's wording (partners, collaborators or clients) once each relationship is confirmed",
} as const satisfies Verifiable & Record<string, unknown>;

export const partners: readonly Partner[] = [
  {
    id: "lolwe",
    name: "Lolwe AI",
    logo: {
      src: "/images/partners/Lolwe_Logo_Tek.png",
      alt: "Lolwe AI logo",
      width: 1262,
      height: 466,
    },
    displayHeight: 56,
    plate: "dark",
    verified: false,
    source: `${SOURCE}; ${NAME_SOURCE} ("Lolwe AI"; the artwork reads "LLW."). Yellow artwork on transparency, so it sits on a navy plate`,
    todo: TODO,
  },
  {
    id: "noble-agritech",
    name: "Noble Agri-Tech",
    logo: {
      src: "/images/partners/NobleAgritech-trimmed.png",
      alt: "Noble Agri-Tech logo",
      width: 129,
      height: 103,
    },
    displayHeight: 80,
    verified: false,
    source: `${SOURCE}; ${NAME_SOURCE} ("Noble Agri-Tech", unchanged). NobleAgritech.png (246 x 174px, the artwork only 121 x 95px of it) trimmed of its white margin into NobleAgritech-trimmed.png, not recoloured or redrawn. Opaque white background, so it sits on a white plate`,
    todo: TODO + LOW_RES,
  },
  {
    id: "ulk",
    name: "Kigali Independent University (ULK)",
    logo: {
      src: "/images/partners/ULK.png",
      alt: "Kigali Independent University (ULK) logo",
      width: 225,
      height: 225,
    },
    displayHeight: 88,
    verified: false,
    source: `${SOURCE}; ${NAME_SOURCE} ("Kigali Independent University (ULK)"). 225 x 225px with an opaque white background, so it sits on a white plate`,
    todo: TODO + LOW_RES,
  },
];
