import type { FaqItem, Verifiable } from "./types";

/**
 * Frequently asked questions. Every answer restates facts already on the page (the contact
 * details, product descriptions, demo caption and About copy); nothing new is claimed. They stay
 * unverified until the owner approves the wording.
 */
export const faqHeading = {
  eyebrow: "FAQ",
  title: "Questions, answered",
  lead: "The short version of what people ask us most. Anything else, just get in touch.",
  verified: false,
  source: "Neutral draft copy (UI redesign)",
  todo: "Approve the questions and answers, or replace them with the questions clients really ask",
} as const satisfies Verifiable & Record<string, unknown>;

export const faqItems: readonly FaqItem[] = [
  {
    id: "what",
    question: "What does IoT Pioneers do?",
    answer:
      "We design and build connected systems: the sensors and devices, the connectivity, and the software and data platforms that make them useful. We also run IoTDataHub and the IoT Pioneers Shop.",
    verified: false,
    source: "Restates content/hero.ts lead and content/navigation.ts products",
  },
  {
    id: "start",
    question: "How do I start a project with you?",
    answer:
      "Email or call us and tell us what you want to connect, measure or automate. We will help you plan the build. The contact details are just below.",
    verified: false,
    source: "Restates content/contact.ts contactSection lead",
  },
  {
    id: "where",
    question: "Where are you based?",
    answer:
      "In Kigali, Rwanda: KK 15 Rd, BRGD Plaza, 2nd Floor, Room R10. We are available Monday to Friday, 8 AM to 6 PM CAT.",
    verified: false,
    source: "Restates content/contact.ts address and hours",
  },
  {
    id: "iotdatahub",
    question: "What is IoTDataHub?",
    answer:
      "Our IoT platform for connecting devices and seeing their data live. The dashboard on this page runs on simulated data for illustration; the platform itself is at iotdatahub.rw.",
    verified: false,
    source:
      "Restates content/navigation.ts IoTDataHub description and content/dataHub.ts demo caption",
  },
  {
    id: "shop",
    question: "Where can I buy boards, sensors and components?",
    answer:
      "In the IoT Pioneers Shop at iotpioneersshop.com, which stocks boards, sensors and components for builders. The products on this page are a selection from it.",
    verified: false,
    source: "Restates content/navigation.ts Shop description and content/shopHighlights.ts",
  },
  {
    id: "learners",
    question: "Can students and researchers use what you build?",
    answer:
      "Yes, that is part of our mission: an affordable IoT cloud platform that lets students, researchers and innovators build real-world solutions and practical digital skills.",
    verified: false,
    source: "Restates content/about.ts lead",
  },
];
