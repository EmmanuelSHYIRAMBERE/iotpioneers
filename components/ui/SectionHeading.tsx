import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  /** Trailing words set in the accent text colour (gold on navy, deep gold on white). */
  emphasis?: string;
  lead?: ReactNode;
  level?: 2 | 3;
  align?: "left" | "center";
  id?: string;
  className?: string;
  titleClassName?: string;
}

/**
 * Section header: the `.eyebrow` pill, an h2 at display L (40px desktop, 28px phones) with tight
 * tracking, then a muted lead at 20px held to the 60ch measure. Left aligned by default; the page
 * centres only the closing CTA.
 */
export function SectionHeading({
  eyebrow,
  title,
  emphasis,
  lead,
  level = 2,
  align = "left",
  id,
  className,
  titleClassName,
}: SectionHeadingProps) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <div className={cn(align === "center" && "mx-auto text-center", className)}>
      <p className="eyebrow">{eyebrow}</p>
      <Heading id={id} className={cn("mt-4 font-display text-display-l text-fg", titleClassName)}>
        {title}
        {emphasis ? (
          <>
            {" "}
            <span className="text-accent-text">{emphasis}</span>
          </>
        ) : null}
      </Heading>
      {lead ? (
        <div
          className={cn(
            "mt-4 max-w-prose text-lead text-fg-muted",
            align === "center" && "mx-auto",
          )}
        >
          {lead}
        </div>
      ) : null}
    </div>
  );
}
