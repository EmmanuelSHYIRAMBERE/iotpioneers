import { videos, videosHeading } from "@/content/videos";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { VideoShowcaseClient } from "./VideoShowcaseClient";

/**
 * "See IoT in Action": the demonstration videos, between Solutions and the products. The cards show
 * local posters; a video plays in a dialog from youtube-nocookie.com only after the visitor presses
 * play. By the owner's instruction (2026-12-19) the section's text does not mention YouTube, so
 * there is no closing note or channel link; the channel stays linked from the footer's social icons.
 */
export function VideoShowcase() {
  if (videos.length === 0) return null;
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
      </div>
    </section>
  );
}
