import type { PathCard, Verifiable } from "./types";
import { PRODUCT_URLS } from "./navigation";

const SOURCE =
  "Card layout of the second improvement pass (2026-12-18), replacing the comparison table. Headings reuse the table's row wording; every other line is existing site copy";

/**
 * "Which do you need?": three cards, one per IoT Pioneers offering (its own offerings only). The
 * headings are the former table rows; the "best for" lines, benefits and detail lines are quoted
 * or trimmed from copy already on the site (each card's source names where). Nothing is invented,
 * and no card is marked as recommended.
 */
export const pathHeading = {
  eyebrow: "CHOOSE YOUR PATH",
  title: "Which do you need?",
  lead: "Three ways to work with IoT Pioneers. Find the one that fits what you are building.",
  /** Accessible name of the radio group (the cards). */
  groupLabel: "Choose the offering that fits what you need",
  /** Prefix of each card's audience line. */
  bestForLabel: "Best for",
  verified: false,
  source: SOURCE,
} as const satisfies Verifiable & Record<string, unknown>;

/** The cards, in display order. */
export const pathCards: readonly PathCard[] = [
  {
    id: "engineering",
    name: "Engineering services",
    title: "Build a custom connected system",
    bestFor: "Businesses, institutions and partners",
    benefits: [
      "Devices, connectivity, platforms and software from one team.",
      "We design from the hardware up, so systems work in real conditions.",
      "Technology chosen to solve the problem, not to impress.",
    ],
    detail:
      "We install the system and connect it to dashboards and alerts your team can use every day, so the data turns into decisions.",
    ctaLabel: "Start a project",
    ctaAccessibleName: "Start a project with IoT Pioneers engineering services",
    href: "#contact",
    external: false,
    verified: false,
    source: `${SOURCE}: best for from the contact lead, benefits from the three "Why work with IoT Pioneers" principles, detail from step 3 of "How we work" (content/process.ts)`,
    todo: "Confirm the card copy and that engineering projects cover data collection and dashboards",
  },
  {
    id: "iotdatahub",
    name: "IoTDataHub",
    title: "Collect and visualise device data",
    bestFor: "Students, researchers and innovators building real-world solutions",
    benefits: [
      "Connect boards and gateways over HTTP and manage them from one place.",
      "Readings arrive as they are sent and are stored for later analysis.",
      "Charts and gauges that show what your sensors are measuring.",
    ],
    detail:
      "Set thresholds and get notified when a reading moves out of range, so problems are handled before they grow.",
    ctaLabel: "Visit IoTDataHub",
    ctaAccessibleName: "Visit IoTDataHub",
    href: PRODUCT_URLS.iotdatahub,
    external: true,
    verified: false,
    source: `${SOURCE}: best for from the About lead, benefits from the IoTDataHub feature cards, detail from the IoTDataHub step "Act on insights" (content/dataHub.ts)`,
    todo: "Confirm the card copy",
  },
  {
    id: "shop",
    name: "IoT Pioneers Shop",
    title: "Buy boards, sensors and components",
    bestFor: "Engineers, students, makers and developers",
    benefits: [
      "Development boards, sensors, displays and components.",
      "From the team that builds with them every day.",
    ],
    detail:
      "Categories include Arduino & Board Modules, Sensors & Components, Communication Modules and Displays.",
    ctaLabel: "Visit the Shop",
    ctaAccessibleName: "Visit the Shop: IoT Pioneers Shop",
    href: PRODUCT_URLS.shop,
    external: true,
    verified: false,
    source: `${SOURCE}: best for and benefits from the Shop lead, detail from the Shop category names (content/shopHighlights.ts)`,
    todo: "Confirm the card copy",
  },
];
