import type { Verifiable } from "./types";

/**
 * Footer sign-up. There is no mailing list service yet, so the form is honest about what it does:
 * it opens the visitor's email app with a ready-to-send request to the company inbox
 * (content/contact.ts). Swap the submit handler for a provider's API when one is chosen.
 */
export const newsletter = {
  title: "Product updates",
  text: "News about IoTDataHub, the shop and what we are building, sent now and then. Signing up opens your email app with the request ready to send.",
  inputLabel: "Email address",
  placeholder: "you@example.com",
  submitLabel: "Sign up",
  submittingLabel: "Opening your email app",
  invalidMessage: "Enter an email address like name@example.com.",
  successMessage:
    "Your email app should now be open with the request. Send it and we will add you.",
  subject: "Please add me to IoT Pioneers updates",
  verified: false,
  source: "Neutral draft copy (UI redesign); delivery via mailto to the published company inbox",
  todo: "Confirm the company wants to send updates; connect a mailing list provider (and a privacy notice) before launch",
} as const satisfies Verifiable & Record<string, unknown>;
