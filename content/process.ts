import type { ProcessStep, Verifiable } from "./types";

const SOURCE =
  "Neutral draft copy (UI redesign); written from the contact section, the principles and the solutions on this page";
const TODO =
  "Confirm how projects actually run: the steps, their order and what the client receives";

/**
 * "How we work": three steps from first conversation to a system in use. Draft wording built only
 * from what the site already says (contact lead, principles, solutions); no timelines, prices or
 * guarantees.
 */
export const processHeading = {
  eyebrow: "HOW WE WORK",
  title: "From idea to a working system",
  lead: "Three steps, one team: the same engineers carry your project from the first conversation to the system in use.",
  verified: false,
  source: SOURCE,
  todo: TODO,
} as const satisfies Verifiable & Record<string, unknown>;

export const processSteps: readonly ProcessStep[] = [
  {
    id: "plan",
    index: "01",
    title: "Tell us what you need",
    text: "Share what you want to connect, measure or automate. We ask about the site, the people who will use it and the limits it must work within, then plan the build with you.",
    verified: false,
    source: SOURCE,
    todo: TODO,
  },
  {
    id: "build",
    index: "02",
    title: "We design and build it",
    text: "Devices, connectivity, platform and software are designed as one system, from the hardware up, and tested in the conditions they will run in.",
    verified: false,
    source: SOURCE,
    todo: TODO,
  },
  {
    id: "launch",
    index: "03",
    title: "Launch and put the data to work",
    text: "We install the system and connect it to dashboards and alerts your team can use every day, so the data turns into decisions.",
    verified: false,
    source: SOURCE,
    todo: TODO,
  },
];
