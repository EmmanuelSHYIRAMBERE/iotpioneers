import type { Verifiable, VideoItem } from "./types";

const OEMBED =
  "Video supplied by the owner on 2026-12-18; details from YouTube oEmbed (fetched 2026-12-18): published by IoT Pioneers Ltd, youtube.com/@IoTPioneersLtd";
const POSTER =
  "poster cropped from YouTube's own thumbnail (maxresdefault) and served locally, so the page sends nothing to YouTube before a visitor presses play";

/**
 * "See IoT in Action": demonstrations from the company's YouTube channel. A video plays from
 * youtube-nocookie.com in a dialog, and only after the visitor presses play.
 */
export const videosHeading = {
  eyebrow: "VIDEOS",
  title: "See IoT in Action",
  lead: "Two short demonstrations from our YouTube channel: an ESP8266 sending moisture sensor readings to IoTDataHub, and an LED switched on and off from it.",
  /** Prefix of each play button's accessible name: "Play video: <title>". */
  playLabel: "Play video",
  closeLabel: "Close video",
  note: "Videos load from YouTube only when you press play.",
  channelLabel: "More on our YouTube channel",
  verified: false,
  source: "Draft copy describing the two videos below",
  todo: "Confirm the heading, the lead and which videos to feature",
} as const satisfies Verifiable & Record<string, unknown>;

export const videos: readonly VideoItem[] = [
  {
    id: "moisture-sensor",
    youtubeId: "lBemxIO5KOc",
    title: "Sending Moisture Sensor Data to IoTDataHub.rw with ESP8266",
    description:
      "An ESP8266 reads a moisture sensor and sends the readings to IoTDataHub, where they appear on the dashboard.",
    tag: "Sensors",
    poster: { src: "/images/videos/lBemxIO5KOc-poster.jpg", width: 800, height: 450 },
    verified: false,
    source: `${OEMBED}; title as published. The ${POSTER}; cropped to the dashboard so the browser tabs and the account e-mail shown in the original thumbnail are left out`,
    todo: "Confirm the one-line description; supply a custom thumbnail if preferred",
  },
  {
    id: "led-control",
    youtubeId: "OChPwPY2y0Y",
    title: "IoTDataHub: Control LED ON/OFF with ESP8266 on iotdatahub.rw",
    description: "An LED on an ESP8266 board, switched on and off from IoTDataHub.",
    tag: "Control",
    poster: { src: "/images/videos/OChPwPY2y0Y-poster.jpg", width: 720, height: 405 },
    verified: false,
    source: `${OEMBED}; published title "IoTDataHub: Control LED ON/OFF with Esp8266 On iotdatahub.rw platform", shown in the owner's tidied wording. The ${POSTER}; the side bars of the square original are cropped away`,
    todo: "Confirm the one-line description and the displayed title wording",
  },
];
