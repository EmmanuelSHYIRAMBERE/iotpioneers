import type { Verifiable } from "./types";

export const hero = {
  eyebrow: "IoT ENGINEERING · SOFTWARE · CONNECTED SOLUTIONS",
  /** Line one is rendered as `lineOneLead` followed by the gradient `emphasis` word. */
  lineOneLead: "IoT",
  emphasis: "Pioneers.",
  lineTwo: "Tech Revolution.",
  lead: "IoT Pioneers designs and builds connected systems, from sensors and devices to the software and data platforms that make them useful.",
  primaryCta: { label: "Start a Project", href: "#contact" },
  secondaryCta: { label: "See Our Products", href: "#iotdatahub" },
  /** The featured "Our products" card (descriptions come from content/navigation.ts). */
  chips: [
    { id: "iotdatahub", label: "IoTDataHub", href: "#iotdatahub" },
    { id: "shop", label: "IoT Pioneers Shop", href: "#shop" },
  ],
  verified: false,
  source:
    "Provisional copy from specification section 9.02; eyebrow service list and supporting text need client approval",
} as const satisfies Verifiable & Record<string, unknown>;
