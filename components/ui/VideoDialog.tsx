"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type MouseEvent } from "react";
import { ICON_STROKE } from "@/lib/tokens";

export interface VideoDialogVideo {
  /** The YouTube video id (the `v` parameter). */
  youtubeId: string;
  title: string;
}

export interface VideoDialogProps {
  /** The video to play, or null while the dialog is closed. */
  video: VideoDialogVideo | null;
  /** Called once the dialog has closed: the close button, Esc, or a click on the backdrop. */
  onClose: () => void;
  closeLabel: string;
}

/**
 * A modal YouTube player on the native <dialog>. showModal() puts it in the top layer and makes
 * the rest of the page inert, so focus stays inside it; Esc closes it. The close button takes focus
 * on open, set explicitly: browsers differ on a dialog's initial focus, and React's autoFocus runs
 * while the dialog is still closed.
 *
 * The player loads from youtube-nocookie.com and exists only while a video is open: nothing loads
 * before play, and closing stops playback. Page scroll is locked while it is open, as in the mobile
 * menu. The width keeps the 16:9 player within the viewport height on short screens.
 */
export function VideoDialog({ video, onClose, closeLabel }: VideoDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!video) {
      if (dialog.open) dialog.close();
      return;
    }
    if (!dialog.open) dialog.showModal();
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [video]);

  const close = (): void => {
    ref.current?.close();
  };

  // A click whose target is the dialog itself landed on the backdrop: the content fills the box.
  const closeOnBackdrop = (event: MouseEvent<HTMLDialogElement>): void => {
    if (event.target === event.currentTarget) close();
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={video ? titleId : undefined}
      onClose={onClose}
      onClick={closeOnBackdrop}
      className="m-auto w-[min(100vw_-_2rem,64rem,(100dvh_-_7rem)_*_16/9)] max-w-none overflow-hidden rounded-lg border border-white/10 bg-neutral-950 p-0 text-white shadow-lg transition-[opacity,scale] duration-200 ease-out backdrop:bg-neutral-950/90 starting:scale-95 starting:opacity-0"
    >
      {video ? (
        <>
          <div className="flex items-center gap-4 py-2 pr-2 pl-6">
            <h2 id={titleId} className="line-clamp-2 min-w-0 flex-1 font-display text-h4">
              {video.title}
            </h2>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label={closeLabel}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-white/80 transition-colors duration-150 ease-out hover:bg-white/10 hover:text-white"
            >
              <X aria-hidden="true" size={20} strokeWidth={ICON_STROKE} />
            </button>
          </div>
          <div className="aspect-video bg-neutral-950">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.youtubeId)}?autoplay=1&rel=0`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="block size-full"
            />
          </div>
        </>
      ) : null}
    </dialog>
  );
}
