import type { ComponentType } from "react";
import type { LucideProps } from "lucide-react";
import { cn } from "@/lib/cn";
import { ICON_STROKE } from "@/lib/tokens";

export interface IconTileProps {
  icon: ComponentType<LucideProps>;
  /** "gold": brand items. "data": IoTDataHub items (the data colour, never an action colour). */
  tone: "gold" | "data";
  className?: string;
}

/**
 * Icon tile for icon-plus-text feature cards: 48px, 12px radius, a soft tint of its colour with a
 * hairline, and the icon in the matching text tone (AA on both themes). Decorative; the card's
 * text carries the meaning.
 */
export function IconTile({ icon: Icon, tone, className }: IconTileProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-12 shrink-0 items-center justify-center rounded-md border",
        tone === "gold"
          ? "border-accent/40 bg-accent-soft text-accent-text"
          : "border-data/40 bg-data/10 text-data",
        className,
      )}
    >
      <Icon size={24} strokeWidth={ICON_STROKE} />
    </span>
  );
}
