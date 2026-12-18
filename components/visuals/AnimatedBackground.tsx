import { cn } from "@/lib/cn";

export type BackgroundVariant = "heroMesh" | "ctaMesh" | "imigongoTexture";

export interface AnimatedBackgroundProps {
  variant: BackgroundVariant;
  className?: string;
}

/**
 * Decorative surfaces, always hidden from assistive technology and never animated:
 * - "heroMesh" and "ctaMesh": the page's only two gradient meshes (gold and navy, see
 *   `.mesh-hero` and `.mesh-cta` in app/globals.css). Do not add a third.
 * - "imigongoTexture": the optional Imigongo inspired texture (off until the client approves it).
 */
export function AnimatedBackground({ variant, className }: AnimatedBackgroundProps) {
  switch (variant) {
    case "heroMesh":
      return (
        <div
          aria-hidden="true"
          className={cn("mesh-hero pointer-events-none absolute inset-0", className)}
        />
      );
    case "ctaMesh":
      return (
        <div
          aria-hidden="true"
          className={cn("mesh-cta pointer-events-none absolute inset-0", className)}
        />
      );
    case "imigongoTexture":
      return (
        <div
          aria-hidden="true"
          className={cn(
            "bg-imigongo pointer-events-none absolute inset-0 opacity-[0.04]",
            className,
          )}
        />
      );
  }
}
