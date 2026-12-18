import Image from "next/image";
import type { EditorialImage } from "@/content/types";
import { MediaPlaceholder } from "@/components/ui/MediaPlaceholder";
import { Reveal } from "@/components/ui/Reveal";
import { VerifyMarker } from "@/components/ui/VerifyMarker";

export interface IntroImagesProps {
  large: EditorialImage;
  small: EditorialImage;
  annotation: string;
  annotationVerified: boolean;
}

function Picture({
  image,
  variant,
  sizes,
}: {
  image: EditorialImage;
  variant: "bench" | "board";
  sizes: string;
}) {
  if (image.src) {
    return (
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes={sizes}
        loading="lazy"
        className="h-full w-full object-cover"
      />
    );
  }
  // No photograph file yet: a labelled technical drawing.
  return <MediaPlaceholder label={image.placeholderLabel} variant={variant} />;
}

/**
 * Layered composition: a 4:5 photo on the right and a 3:2 photo overlapping its lower left corner,
 * each with a 1px border and a soft shadow. Aspect ratios are fixed in CSS, so the space is held
 * before the images load (no layout shift). Both fade up once on scroll; nothing else moves.
 */
export function IntroImages({ large, small, annotation, annotationVerified }: IntroImagesProps) {
  return (
    <div className="relative pb-16">
      <Reveal className="relative ml-auto w-[84%] md:w-[72%] lg:w-[84%]">
        <VerifyMarker verified={large.verified}>
          <div className="aspect-[4/5] overflow-hidden rounded-lg border border-line bg-subtle shadow-md">
            <Picture
              image={large}
              variant="bench"
              sizes="(min-width: 1024px) 40vw, (min-width: 768px) 70vw, 84vw"
            />
          </div>
        </VerifyMarker>
      </Reveal>

      <Reveal index={1} className="absolute bottom-0 left-0 w-[56%] md:w-[44%] lg:w-[52%]">
        <VerifyMarker verified={small.verified}>
          <div className="aspect-[3/2] overflow-hidden rounded-md border-4 border-canvas bg-subtle shadow-lg">
            <Picture image={small} variant="board" sizes="(min-width: 1024px) 25vw, 56vw" />
          </div>
        </VerifyMarker>
        <VerifyMarker verified={annotationVerified} className="mt-2">
          <p className="label text-fg-muted">{annotation}</p>
        </VerifyMarker>
      </Reveal>
    </div>
  );
}
