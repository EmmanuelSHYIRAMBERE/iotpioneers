import Image from "next/image";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

export interface LogoProps {
  /** Accessible name. Pass an empty string when the surrounding link already names it. */
  alt: string;
  /** "nav": 40px tall, inside the 64px navbar. "footer": 64px tall. */
  size: "nav" | "footer";
  /** Force the bright artwork (for regions that are dark in both themes). */
  onDark?: boolean;
  className?: string;
}

const HEIGHT = { nav: 40, footer: 64 } as const;

/**
 * The client's logo lockup (content/site.ts `logo`). Two artworks of the same lockup: the deeper
 * gold reads better on white, the logo's bright gold on navy. The `dark` variant shows one and hides
 * the other; both are lazy, so the browser only fetches the one that is displayed.
 */
export function Logo({ alt, size, onDark = false, className }: LogoProps) {
  const { logo } = site;
  const height = HEIGHT[size];
  const lightWidth = Math.round((logo.width / logo.height) * height);
  const darkWidth = Math.round((logo.onDark.width / logo.onDark.height) * height);
  return (
    <span className={cn("inline-flex shrink-0", className)}>
      {onDark ? null : (
        <Image
          src={logo.src}
          alt={alt}
          width={lightWidth}
          height={height}
          sizes={`${String(lightWidth)}px`}
          loading="lazy"
          className="block max-w-none dark:hidden"
        />
      )}
      <Image
        src={logo.onDark.src}
        alt={alt}
        width={darkWidth}
        height={height}
        sizes={`${String(darkWidth)}px`}
        loading="lazy"
        className={cn("max-w-none", onDark ? "block" : "hidden dark:block")}
      />
    </span>
  );
}
