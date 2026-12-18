/**
 * zod schemas mirroring content/types.ts. Used only at build and test time
 * (scripts/checkContent.ts), never shipped to the browser.
 */
import { z } from "zod";

export const verifiableSchema = z.object({
  verified: z.boolean(),
  source: z.string().min(1, "Every content object needs a source note"),
  todo: z.string().min(1).optional(),
});

/** Visible copy must never contain the internal placeholder syntax (audit issue 12). */
const noPlaceholder = (value: string): boolean => !value.includes("[VERIFY:");

/** A visible string field that must not contain the placeholder syntax. */
const visibleString = z
  .string()
  .min(1)
  .refine(
    noPlaceholder,
    "Visible copy must not contain [VERIFY: ...]; use draft copy and a todo note",
  );

export const verifiableTextSchema = verifiableSchema.extend({ text: z.string().min(1) });
export const visibleTextSchema = verifiableSchema.extend({
  text: z
    .string()
    .min(1)
    .refine(
      noPlaceholder,
      "Visible copy must not contain [VERIFY: ...]; use draft copy and a todo note",
    ),
});

const sectionHref = z.string().regex(/^#[a-z]+$/, "In page links must be #section anchors");
const httpsUrl = z.url({ protocol: /^https$/ });

export const navItemSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(2),
  external: z.boolean(),
});

export const productEntrySchema = verifiableSchema.extend({
  id: z.enum(["iotdatahub", "shop"]),
  name: z.string().min(1),
  description: z.string().min(1),
  sectionHref,
  externalHref: z.enum(["https://www.iotdatahub.rw/", "https://iotpioneersshop.com/"]),
  ctaLabel: z.string().min(1),
});

/**
 * A "Which do you need?" card. An internal CTA must be a section anchor; an external one an https
 * URL (it opens in a new tab).
 */
export const pathCardSchema = verifiableSchema
  .extend({
    id: z.enum(["engineering", "iotdatahub", "shop"]),
    name: visibleString,
    title: visibleString,
    bestFor: visibleString,
    benefits: z.array(visibleString).min(2).max(3),
    detail: visibleString,
    ctaLabel: visibleString,
    ctaAccessibleName: visibleString,
    href: z.string().min(2),
    external: z.boolean(),
  })
  .refine(
    (card) =>
      card.external
        ? httpsUrl.safeParse(card.href).success
        : sectionHref.safeParse(card.href).success,
    "Internal CTAs link to a #section; external CTAs to an https URL",
  );

export const solutionSchema = verifiableSchema.extend({
  id: z.string().min(1),
  index: z.string().regex(/^\d{2}$/),
  title: z.string().min(1),
  summary: z.string().min(1),
  deliverables: z.array(z.string().min(1)).min(3).max(4),
  illustration: z.enum(["iot", "software", "cloud", "automation", "integration"]),
  ctaLabel: z.string().min(1),
});

export const editorialImageSchema = verifiableSchema.extend({
  src: z.string().startsWith("/images/").nullable(),
  alt: z.string().min(1).refine(noPlaceholder, "Alt text must not contain [VERIFY: ...]"),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  placeholderLabel: z.string().min(1),
});

export const shopCategorySchema = verifiableSchema.extend({
  id: z.string().min(1),
  label: z.string().min(1),
  href: httpsUrl.startsWith("https://iotpioneersshop.com/"),
});

export const productHighlightSchema = verifiableSchema.extend({
  id: z.string().min(1),
  name: z.string().min(1),
  categoryId: z.string().min(1),
  image: z
    .object({
      src: z.string().startsWith("/images/shop/"),
      alt: z.string().min(1),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    })
    .nullable(),
  illustration: z.enum(["board", "camera", "sensor", "display", "segment", "module", "component"]),
  href: httpsUrl.startsWith("https://iotpioneersshop.com/"),
});

export const shopAudienceSchema = verifiableSchema.extend({
  id: z.string().min(1),
  title: z.string().min(1),
  text: z.string().min(1),
  icon: z.enum(["graduation", "wrench", "building"]),
});

export const contactDetailsSchema = verifiableSchema.extend({
  email: z.string().min(3),
  phone: z.string().regex(/^(\+\d{8,15}|\[VERIFY:.+\])$/, "Phone must be in international format"),
  phoneDisplay: z.string().min(1),
  address: z.string().min(1),
  locality: z.string().min(1),
  countryCode: z.string().length(2),
  hours: z.string().min(1),
});

export const socialLinkSchema = verifiableSchema.extend({
  platform: z.enum(["linkedin", "instagram", "youtube", "facebook", "x", "github"]),
  label: z.string().min(1),
  href: httpsUrl,
});

export const principleSchema = verifiableSchema.extend({
  id: z.string().min(1),
  index: z.string().regex(/^\d{2}$/),
  title: z.string().min(1),
  text: z.string().min(1),
});

export const dataHubStepSchema = verifiableSchema.extend({
  id: z.enum(["connect", "collect", "monitor", "act"]),
  index: z.string().regex(/^\d{2}$/),
  title: z.string().min(1),
  text: z.string().min(1),
});

export const featureSchema = verifiableSchema.extend({
  id: z.string().min(1),
  title: z.string().min(1),
  text: z.string().min(1),
  icon: z.enum(["plug", "activity", "chart", "layers", "bell"]),
});

export const partnerSchema = verifiableSchema.extend({
  id: z.string().min(1),
  name: z.string().min(1),
  logo: z.object({
    src: z.string().startsWith("/images/partners/"),
    alt: visibleString,
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  }),
  displayHeight: z.number().int().min(16).max(96),
  plate: z.enum(["light", "dark"]).optional(),
  description: visibleString.optional(),
  url: httpsUrl.optional(),
});

export const videoSchema = verifiableSchema.extend({
  id: z.string().min(1),
  youtubeId: z.string().regex(/^[A-Za-z0-9_-]{11}$/, "A YouTube video id has 11 characters"),
  title: visibleString,
  description: visibleString,
  tag: visibleString,
  poster: z.object({
    src: z.string().startsWith("/images/videos/"),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  }),
});

export const processStepSchema = verifiableSchema.extend({
  id: z.string().min(1),
  index: z.string().regex(/^\d{2}$/),
  title: visibleString,
  text: visibleString,
});

export const faqItemSchema = verifiableSchema.extend({
  id: z.string().min(1),
  question: visibleString,
  answer: visibleString,
});

/** Stand-in photographs (content/images.ts). */
const stockImageSchema = verifiableSchema.extend({
  src: z.string().startsWith("/images/").nullable(),
  alt: z.string().refine(noPlaceholder, "Alt text must not contain [VERIFY: ...]"),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  photographer: z.string().nullable(),
  sourceUrl: z.string().url().nullable(),
  illustrative: z.boolean(),
});

/** Schemas for each content export, keyed "file.export". Exports without an entry are walked but not shape checked. */
export const contentSchemas: Record<string, z.ZodType> = {
  "navigation.navItems": z.array(navItemSchema).min(1),
  "navigation.products": z.array(productEntrySchema).length(2),
  "navigation.footerCompanyLinks": z.array(navItemSchema),
  "solutions.solutions": z.array(solutionSchema).min(1).max(5),
  "shopHighlights.shopCategories": z.array(shopCategorySchema).min(1),
  "shopHighlights.shopHighlights": z.array(productHighlightSchema).max(16),
  "shopHighlights.shopAudiences": z.array(shopAudienceSchema),
  "principles.principles": z.array(principleSchema).length(4),
  "contact.contact": contactDetailsSchema,
  "images.solutionImages": z.record(z.string(), stockImageSchema),
  "images.whyBandImage": stockImageSchema,
  "images.ctaImage": stockImageSchema,
  "images.shopCategoryImages": z.record(
    z.string(),
    stockImageSchema.refine(
      (image) => image.illustrative && image.alt.startsWith("Illustrative image"),
      "Shop images must be labelled as illustrative",
    ),
  ),
  "principles.whyHeading": verifiableSchema.extend({
    eyebrow: z.string().min(1),
    title: z.string().min(1),
    intro: visibleString,
  }),
  "pathTable.pathHeading": verifiableSchema.extend({
    eyebrow: z.string().min(1),
    title: z.string().min(1),
    lead: visibleString,
    groupLabel: visibleString,
    bestForLabel: visibleString,
  }),
  "pathTable.pathCards": z
    .array(pathCardSchema)
    .length(3)
    .refine(
      (cards) => new Set(cards.map((card) => card.id)).size === cards.length,
      "Each offering has exactly one card",
    ),
  "social.socialLinks": z.array(socialLinkSchema),
  "partners.partnersHeading": verifiableSchema.extend({
    eyebrow: z.string().min(1),
    title: visibleString,
    linkLabel: visibleString,
  }),
  "partners.partners": z.array(partnerSchema).max(12),
  "videos.videosHeading": verifiableSchema.extend({
    eyebrow: z.string().min(1),
    title: visibleString,
    lead: visibleString,
    playLabel: visibleString,
    closeLabel: visibleString,
    note: visibleString,
    channelLabel: visibleString,
  }),
  "videos.videos": z.array(videoSchema).min(1).max(12),
  "process.processHeading": verifiableSchema.extend({
    eyebrow: z.string().min(1),
    title: visibleString,
    lead: visibleString,
  }),
  "process.processSteps": z.array(processStepSchema).length(3),
  "faq.faqHeading": verifiableSchema.extend({
    eyebrow: z.string().min(1),
    title: visibleString,
    lead: visibleString,
  }),
  "faq.faqItems": z.array(faqItemSchema).min(3).max(10),
  "newsletter.newsletter": verifiableSchema.extend({
    title: visibleString,
    text: visibleString,
    inputLabel: visibleString,
    placeholder: z.string().min(1),
    submitLabel: visibleString,
    submittingLabel: visibleString,
    invalidMessage: visibleString,
    successMessage: visibleString,
    subject: z.string().min(1),
  }),
  "site.site": z.object({
    name: verifiableTextSchema,
    legalName: verifiableTextSchema,
    siteUrl: verifiableTextSchema,
    shortDescription: verifiableTextSchema,
    metaTitle: verifiableTextSchema,
    metaDescription: verifiableTextSchema,
    logo: verifiableSchema.extend({
      src: z.string().startsWith("/images/brand/"),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
      onDark: z.object({
        src: z.string().startsWith("/images/brand/"),
        width: z.number().int().positive(),
        height: z.number().int().positive(),
      }),
    }),
    flags: verifiableSchema.extend({ imigongoTexture: z.boolean() }),
  }),
  "about.about": z.object({
    lead: visibleTextSchema,
    body: visibleTextSchema,
    annotation: visibleTextSchema,
    images: z.object({ large: editorialImageSchema, small: editorialImageSchema }),
    mission: verifiableTextSchema.nullable(),
    vision: verifiableTextSchema.nullable(),
  }),
  "dataHub.dataHub": z.object({
    steps: z.array(dataHubStepSchema).length(4),
    features: z.array(featureSchema).length(4),
    cta: z.object({ label: z.string(), href: z.literal("https://www.iotdatahub.rw/") }),
  }),
};
