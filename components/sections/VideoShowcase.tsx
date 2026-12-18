import { socialLinks } from "@/content/social";
import { videos, videosHeading } from "@/content/videos";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { VideoShowcaseClient } from "./VideoShowcaseClient";

/**
 * "See IoT in Action": the demonstration videos, between Solutions and the products. The cards show
 * local posters; a video plays in a dialog from youtube-nocookie.com only after the visitor presses
 * play, and the closing line says so next to the link to the YouTube channel.
 */
export function VideoShowcase() {
  if (videos.length === 0) return null;
  const channel = socialLinks.find((link) => link.platform === "youtube");
  return (
    <section id="videos" aria-labelledby="videos-title" className="section-pad">
      <div className="container-page">
        <Reveal className="max-w-3xl">
          <VerifyMarker verified={videosHeading.verified}>
            <SectionHeading
              id="videos-title"
              eyebrow={videosHeading.eyebrow}
              title={videosHeading.title}
              lead={videosHeading.lead}
            />
          </VerifyMarker>
        </Reveal>
        <div className="mt-12">
          <VideoShowcaseClient
            videos={videos}
            playLabel={videosHeading.playLabel}
            closeLabel={videosHeading.closeLabel}
          />
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8">
          <p className="py-2 text-small text-fg-muted">{videosHeading.note}</p>
          {channel ? (
            <AnimatedButton href={channel.href} external variant="link">
              {videosHeading.channelLabel}
            </AnimatedButton>
          ) : null}
        </div>
      </div>
    </section>
  );
}
