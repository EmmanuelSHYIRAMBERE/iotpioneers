/**
 * The X (Twitter) card image: the same 1200 by 630 card as Open Graph (app/opengraph-image.tsx),
 * so both previews match. Route segment options must be literals in each file, so `dynamic` is
 * restated here rather than re-exported.
 */
export { default, alt, size, contentType } from "./opengraph-image";

export const dynamic = "force-static";
