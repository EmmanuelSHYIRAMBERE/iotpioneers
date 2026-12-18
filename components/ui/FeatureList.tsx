import type { ComponentType } from "react";
import type { LucideProps } from "lucide-react";
import { cn } from "@/lib/cn";
import { IconTile } from "./IconTile";
import { Reveal } from "./Reveal";
import { VerifyMarker } from "./VerifyMarker";

export interface FeatureItem {
  id: string;
  title: string;
  text: string;
  icon: ComponentType<LucideProps>;
  verified: boolean;
}

export interface FeatureListProps {
  items: readonly FeatureItem[];
  columns?: 2 | 3 | 4;
  /** Icon tile colour: "gold" for brand items, "data" for IoTDataHub items. */
  iconTone?: "gold" | "data";
  className?: string;
}

const columnClasses = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 xl:grid-cols-4",
} as const;

/**
 * Icon-plus-text feature cards in a numbered row: an icon tile, an index, a title and one line of
 * text. Cards in a row share one height; the gold top bar grows on hover and focus within.
 */
export function FeatureList({
  items,
  columns = 4,
  iconTone = "gold",
  className,
}: FeatureListProps) {
  return (
    <ol className={cn("grid grid-cols-1 gap-4 xl:gap-6", columnClasses[columns], className)}>
      {items.map((item, index) => (
        <Reveal
          as="li"
          key={item.id}
          index={index}
          className="card-topbar h-full overflow-hidden rounded-lg border border-line bg-raised p-6 shadow-sm"
        >
          <VerifyMarker verified={item.verified} className="flex h-full flex-col">
            <div className="flex items-start justify-between gap-4">
              <IconTile icon={item.icon} tone={iconTone} />
              <span aria-hidden="true" className="tabular text-small text-fg-muted">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="mt-6 font-display text-h4 text-fg">{item.title}</h3>
            <p className="mt-2 text-body text-fg-muted">{item.text}</p>
          </VerifyMarker>
        </Reveal>
      ))}
    </ol>
  );
}
