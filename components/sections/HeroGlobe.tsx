"use client";

import { useState, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import { Pause, Play } from "lucide-react";
import { StaticGlobe } from "@/components/visuals/StaticNetwork";
import { mediaQueries, useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";
import { globe } from "@/lib/motion";
import { ICON_STROKE } from "@/lib/tokens";

/** The globe and its point data load after the hero text; the static frame holds the space. */
const ConnectedGlobe = dynamic(() => import("@/components/visuals/ConnectedGlobe"), {
  ssr: false,
  loading: () => <StaticGlobe />,
});

/** Globe box sizes come from the motion tokens (connected-globe-hero skill). */
const GLOBE_BOX_STYLE = {
  "--globe-max": `${String(globe.sizeDesktop)}px`,
  "--globe-mobile": `${String(globe.sizeMobile)}px`,
  "--globe-tablet": `${String(globe.sizeTablet)}px`,
} as CSSProperties;

export interface HeroGlobeProps {
  className?: string;
}

/**
 * The hero's visual: the connected globe (decorative, hidden from assistive technology) and its
 * pause control (WCAG 2.2.2), a 44px round button in the globe's lower right corner. The label
 * says what the button will do ("Pause" or "Resume"), so it carries no aria-pressed as well. The
 * globe draws its own navy sphere, so it sits well on the light and the dark theme. Under reduced
 * motion it shows the still frame and the button is not rendered visible (nothing to pause).
 */
export function HeroGlobe({ className }: HeroGlobeProps) {
  const tablet = useMediaQuery(mediaQueries.md);
  const [paused, setPaused] = useState(false);
  return (
    <div
      className={cn(
        "relative mx-auto w-[min(var(--globe-mobile),80vw)] md:w-[min(var(--globe-tablet),48vw)] lg:mr-0 lg:w-full lg:max-w-[var(--globe-max)]",
        className,
      )}
      style={GLOBE_BOX_STYLE}
    >
      <div className="relative aspect-square w-full">
        <ConnectedGlobe compact={!tablet} paused={paused} />
      </div>
      <button
        type="button"
        onClick={() => {
          setPaused((value) => !value);
        }}
        aria-label={paused ? "Resume globe animation" : "Pause globe animation"}
        className="absolute right-0 bottom-0 z-[3] flex size-11 items-center justify-center rounded-full border border-line bg-raised text-fg-muted shadow-sm transition-colors duration-150 ease-out hover:border-input hover:text-fg active:bg-subtle reduce:hidden"
      >
        {paused ? (
          <Play aria-hidden="true" size={16} strokeWidth={ICON_STROKE} />
        ) : (
          <Pause aria-hidden="true" size={16} strokeWidth={ICON_STROKE} />
        )}
      </button>
    </div>
  );
}
