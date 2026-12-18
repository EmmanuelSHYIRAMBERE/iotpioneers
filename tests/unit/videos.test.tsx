import { existsSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it } from "vitest";
import { socialLinks } from "@/content/social";
import { videos, videosHeading } from "@/content/videos";
import { VideoShowcase } from "@/components/sections/VideoShowcase";

// jsdom 27 has <dialog> but not its modal API: a minimal stand-in that opens and closes the element
// and fires "close" the way browsers do. Esc is the browser's own behaviour, covered in e2e.
beforeAll(() => {
  if (typeof HTMLDialogElement.prototype.showModal !== "function") {
    HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
      this.open = true;
    };
  }
  if (typeof HTMLDialogElement.prototype.close !== "function") {
    HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
      if (!this.open) return;
      this.open = false;
      this.dispatchEvent(new Event("close"));
    };
  }
});

const playName = (title: string): string => `${videosHeading.playLabel}: ${title}`;

describe("VideoShowcase", () => {
  it("shows one card per video, each with a play button named after it", () => {
    render(<VideoShowcase />);
    const section = screen.getByRole("region", { name: videosHeading.title });
    const titles = within(section).getAllByRole("heading", { level: 3 });
    expect(titles.map((title) => title.textContent)).toEqual(videos.map((video) => video.title));
    for (const video of videos) {
      const play = within(section).getByRole("button", { name: playName(video.title) });
      expect(play).toHaveAttribute("aria-haspopup", "dialog");
      expect(within(section).getByText(video.tag)).toBeInTheDocument();
    }
  });

  it("loads nothing from YouTube until a video is played", () => {
    const { container } = render(<VideoShowcase />);
    expect(container.querySelector("iframe")).toBeNull();
    for (const image of container.querySelectorAll("img")) {
      expect(image.getAttribute("src") ?? "").not.toMatch(/youtube|ytimg/);
    }
  });

  it("plays the video in a labelled dialog from youtube-nocookie, focus on the close button", async () => {
    const user = userEvent.setup();
    render(<VideoShowcase />);
    const [first] = videos;
    if (!first) throw new Error("No videos");
    await user.click(screen.getByRole("button", { name: playName(first.title) }));

    const dialog = screen.getByRole("dialog", { name: first.title });
    expect(dialog).toHaveAttribute("open");
    const frame = dialog.querySelector("iframe");
    expect(frame).toHaveAttribute(
      "src",
      `https://www.youtube-nocookie.com/embed/${first.youtubeId}?autoplay=1&rel=0`,
    );
    expect(frame).toHaveAttribute("title", first.title);
    expect(frame).toHaveAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    expect(within(dialog).getByRole("button", { name: videosHeading.closeLabel })).toHaveFocus();
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("closes from the close button: the player is removed and focus returns to its card", async () => {
    const user = userEvent.setup();
    const { container } = render(<VideoShowcase />);
    const last = videos.at(-1);
    if (!last) throw new Error("No videos");
    const play = screen.getByRole("button", { name: playName(last.title) });
    await user.click(play);
    await user.click(screen.getByRole("button", { name: videosHeading.closeLabel }));

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(container.querySelector("iframe")).toBeNull();
    expect(play).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
  });

  it("closes on a click on the backdrop, not on a click inside the player", async () => {
    const user = userEvent.setup();
    render(<VideoShowcase />);
    const [first] = videos;
    if (!first) throw new Error("No videos");
    await user.click(screen.getByRole("button", { name: playName(first.title) }));
    const dialog = screen.getByRole("dialog", { name: first.title });

    await user.click(within(dialog).getByRole("heading", { name: first.title }));
    expect(dialog).toHaveAttribute("open");

    // A click on ::backdrop reaches the dialog element itself.
    await user.click(dialog);
    expect(dialog).not.toHaveAttribute("open");
    expect(dialog.querySelector("iframe")).toBeNull();
  });

  it("links to the YouTube channel in a new tab", () => {
    render(<VideoShowcase />);
    const channel = socialLinks.find((link) => link.platform === "youtube");
    if (!channel) throw new Error("No YouTube channel in content/social.ts");
    const link = screen.getByRole("link", { name: new RegExp(videosHeading.channelLabel) });
    expect(link).toHaveAttribute("href", channel.href);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("uses local posters that exist in public/", () => {
    for (const video of videos) {
      expect(existsSync(join(process.cwd(), "public", video.poster.src)), video.poster.src).toBe(
        true,
      );
    }
  });
});
