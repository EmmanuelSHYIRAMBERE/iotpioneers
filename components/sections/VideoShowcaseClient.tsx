"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import type { VideoItem } from "@/content/types";
import { Reveal } from "@/components/ui/Reveal";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { VideoDialog } from "@/components/ui/VideoDialog";
import { ICON_STROKE } from "@/lib/tokens";

export interface VideoShowcaseClientProps {
  videos: readonly VideoItem[];
  /** Prefix of each play button's name: "<playLabel>: <title>". */
  playLabel: string;
  closeLabel: string;
}

/**
 * The video cards and their shared player dialog. Each card has one control: the poster's play
 * button, named after the video and stretched over the whole card (its ::after fills the card), so
 * the title and description are part of the target too. The poster itself is decorative. The card
 * shows the focus ring and lifts while the button has keyboard focus; closing the dialog returns
 * focus to the button that opened it.
 */
export function VideoShowcaseClient({ videos, playLabel, closeLabel }: VideoShowcaseClientProps) {
  const [active, setActive] = useState<VideoItem | null>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);

  const handleClose = (): void => {
    setActive(null);
    trigger.current?.focus();
  };

  return (
    <>
      <ul className="grid gap-6 md:grid-cols-2 lg:gap-8">
        {videos.map((video, index) => (
          <Reveal as="li" key={video.id} index={index}>
            <VerifyMarker verified={video.verified} className="h-full">
              <article className="card-lift group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-raised shadow-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus">
                <div className="grid aspect-video overflow-hidden border-b border-line bg-neutral-950">
                  <Image
                    src={video.poster.src}
                    alt=""
                    width={video.poster.width}
                    height={video.poster.height}
                    sizes="(min-width: 1280px) 584px, (min-width: 768px) 50vw, 100vw"
                    className="size-full object-cover transition-transform duration-500 ease-out [grid-area:1/1] group-hover:scale-[1.03]"
                  />
                  <span className="m-4 inline-flex min-h-8 items-center self-start justify-self-start rounded-full bg-neutral-950/80 px-4 text-small font-medium text-white [grid-area:1/1]">
                    {video.tag}
                  </span>
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    aria-label={`${playLabel}: ${video.title}`}
                    onClick={(event) => {
                      trigger.current = event.currentTarget;
                      setActive(video);
                    }}
                    className="flex cursor-pointer items-center justify-center [grid-area:1/1] after:absolute after:inset-0 focus-visible:outline-none"
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-16 items-center justify-center rounded-full bg-accent text-on-accent shadow-lg ring-8 ring-accent/25 transition-transform duration-200 ease-out group-hover:scale-110"
                    >
                      <Play
                        size={24}
                        strokeWidth={ICON_STROKE}
                        className="translate-x-0.5 fill-current"
                      />
                    </span>
                  </button>
                </div>
                <div className="flex flex-1 flex-col gap-2 p-6">
                  <h3 className="font-display text-h4 text-fg">{video.title}</h3>
                  <p className="text-fg-muted">{video.description}</p>
                </div>
              </article>
            </VerifyMarker>
          </Reveal>
        ))}
      </ul>
      <VideoDialog video={active} onClose={handleClose} closeLabel={closeLabel} />
    </>
  );
}
