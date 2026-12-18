import type { ContactDetails, Verifiable } from "./types";

/**
 * Details as published on the iotdatahub.rw footer (fetched 2026.11.20). They are real
 * company details from an official IoT Pioneers source but still need the client's
 * confirmation that they are the right ones for the corporate site. The office hours published
 * there are left out by the owner's instruction (2026-12-19).
 */
export const contact: ContactDetails = {
  email: "iotpioneersltd@gmail.com",
  phone: "+250791377302",
  phoneDisplay: "+250 791 377 302",
  address: "KK 15 Rd, BRGD Plaza, 2nd Floor, Room R10, Kigali, Rwanda",
  locality: "Kigali, Rwanda",
  countryCode: "RW",
  verified: false,
  source: "Published on https://www.iotdatahub.rw/ footer (fetched 2026.11.20); client to confirm",
};

export const contactSection = {
  eyebrow: "LET'S TALK",
  titleLead: "Have an Idea? Let's Build Something",
  titleEmphasis: "Intelligent.",
  /**
   * Second improvement pass (2026-12-18): with "How we work" off the homepage, its gist is folded
   * into this lead, in the owner's wording: "Tell us what you want to connect, measure or
   * automate, and we plan and build it with you." (it replaces "and we will help you plan the
   * build").
   */
  lead: "Businesses, institutions and partners: tell us what you want to connect, measure or automate, and we plan and build it with you.",
  emailLabel: "Email Us",
  /** One label everywhere for the phone button (audit issue 31); the number is never altered. */
  callLabel: "Call Us",
  emailSubject: "Project enquiry from website",
  verified: false,
  source:
    "Provisional copy from specification section 9.09; the lead's closing clause supplied by the owner on 2026-12-18",
  todo: "Confirm the closing CTA copy, including the lead's new closing clause",
} as const satisfies Verifiable & Record<string, unknown>;
