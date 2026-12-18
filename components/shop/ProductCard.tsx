import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { ProductIllustrationKey, ProductImage, StockImage } from "@/content/types";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { cn } from "@/lib/cn";
import { ICON_STROKE } from "@/lib/tokens";
import { ProductIllustration } from "./ProductIllustration";

export interface ProductCardProps {
  /** Full shop title, used in the link's accessible name (audit issue 28). */
  name: string;
  /** Short name shown on the card. */
  displayName: string;
  category: string;
  /** The product's own shop photo, once reuse is permitted. */
  image: ProductImage | null;
  /** Stand-in category photo, shown with an "Illustrative image" label (audit issue 26). */
  categoryImage: StockImage | null;
  illustration: ProductIllustrationKey;
  href: string;
  verified: boolean;
  /** For "n of total" announcements in the carousel. */
  position: number;
  total: number;
  /** Visible label for the in-card link line. */
  illustrativeLabel: string;
  className?: string;
}

/**
 * One link wraps the whole card (no nested buttons). No prices, stock or ratings. Card system:
 * 16px radius, 1px border, soft shadow; on hover (fine pointers) and keyboard focus it lifts 4px
 * with a stronger shadow over 200ms (`.card-lift`). The square image box is sized before the
 * image loads, so nothing shifts. The link's accessible name reads "View <full product name> in
 * the IoT Pioneers Shop" while the visible line stays "View in shop" (audit issue 27).
 *
 * Image treatment (second improvement pass): every picture fills its square. Product photos
 * (shot on white) sit on a white plate that continues their own background, in both themes, so
 * they no longer read as a white tile inside a grey one; illustrative stock photos cover the
 * square; the drawn fallback keeps the neutral plate its strokes are drawn for.
 */
export function ProductCard({
  name,
  displayName,
  category,
  image,
  categoryImage,
  illustration,
  href,
  verified,
  position,
  total,
  illustrativeLabel,
  className,
}: ProductCardProps) {
  const stock = !image && categoryImage?.src ? categoryImage : null;

  return (
    <VerifyMarker verified={verified} className={cn("h-full", className)}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        draggable={false}
        className="group/card card-lift flex h-full flex-col rounded-lg border border-line bg-raised p-4 shadow-sm hover:border-line-strong"
      >
        <span
          className={cn(
            "relative block aspect-square overflow-hidden rounded-md",
            image ? "bg-white" : "bg-subtle",
          )}
        >
          {stock?.src ? (
            <Image
              src={stock.src}
              alt={stock.alt}
              width={stock.width}
              height={stock.height}
              sizes="(min-width: 640px) 248px, 66vw"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
              draggable={false}
            />
          ) : (
            <span className={cn("absolute block", image ? "inset-[6%]" : "inset-[12%]")}>
              {image ? (
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  sizes="(min-width: 640px) 200px, 50vw"
                  loading="lazy"
                  className="h-full w-full object-contain"
                  draggable={false}
                />
              ) : (
                <ProductIllustration kind={illustration} />
              )}
            </span>
          )}
          {stock ? (
            // Visible label; the image alt already says "Illustrative image", so this is hidden
            // from assistive technology to avoid reading it twice.
            <span
              aria-hidden="true"
              className="absolute bottom-2 left-2 rounded-full bg-canvas px-2 py-0.5 text-small text-fg-muted"
            >
              {illustrativeLabel}
            </span>
          ) : null}
        </span>
        <span className="label mt-4 block text-accent-text">{category}</span>{" "}
        <span className="mt-1 line-clamp-2 block min-h-[2.6em] font-display text-h4 text-fg">
          {displayName}
        </span>{" "}
        <span className="mt-auto flex items-center gap-1 pt-4 text-small font-medium text-accent-text">
          <span>
            {/* Spaces sit outside the hidden spans: accessible name computation trims text at
                element edges, which would run the words together. They are ordinary spaces, so
                around the (out of flow) hidden spans they collapse to one: "View in shop". */}
            View <span className="sr-only">{name}</span> in{" "}
            <span className="sr-only">the IoT Pioneers</span> shop{" "}
            <span className="sr-only">
              (opens in a new tab), product {position} of {total}
            </span>
          </span>
          <ArrowUpRight
            aria-hidden="true"
            size={16}
            strokeWidth={ICON_STROKE}
            className="shrink-0 transition-transform duration-150 ease-out group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5"
          />
        </span>
      </a>
    </VerifyMarker>
  );
}
