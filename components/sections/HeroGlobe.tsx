"use client";

import type { CSSProperties } from "react";
import dynamic from "next/dynamic";
import { MotionPauseButton } from "@/components/ui/MotionPauseButton";
import { StaticGlobe } from "@/components/visuals/StaticNetwork";
import { mediaQueries, useMediaQuery } from "@/hooks/useMediaQuery";
import { useStoredFlag } from "@/hooks/useStoredFlag";
import { cn } from "@/lib/cn";
import { globe, PAUSE_STORAGE_KEYS } from "@/lib/motion";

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
 * pause control (WCAG 2.2.2), a 44px round button in the globe's lower right corner. The globe
 * draws its own navy sphere, so it sits well on the light and the dark theme.
 *
 * Motion (hooks/useAmbientMotion): the globe plays by default, also under the system's reduced
 * motion setting, where it turns slowly and the button stays visible. The visitor's pause is
 * remembered (localStorage), and the site's own "Reduce motion" switch shows the still frame and
 * hides the button (nothing to pause). Without JavaScript the still frame shows.
 */
export function HeroGlobe({ className }: HeroGlobeProps) {
  const tablet = useMediaQuery(mediaQueries.md);
  const [paused, setPaused] = useStoredFlag(PAUSE_STORAGE_KEYS.globe);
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
      <MotionPauseButton
        paused={paused}
        onToggle={() => {
          setPaused(!paused);
        }}
        subject="globe animation"
        className="absolute right-0 bottom-0 z-[3]"
      />
    </div>
  );
}
