/**
 * Runtime mirror of the raw palette declared in app/globals.css (@theme).
 * Canvas and SVG code cannot read Tailwind classes, so it imports these values.
 * tests/unit/lib.test.ts fails if this mirror drifts from globals.css.
 * Themed (semantic) colours are not mirrored: they only exist as light-dark() pairs in CSS.
 */
export const colors = {
  neutral50: "#F8FAFC",
  neutral100: "#F1F5F9",
  neutral200: "#E2E8F0",
  neutral300: "#CBD5E1",
  neutral400: "#94A3B8",
  neutral500: "#64748B",
  neutral600: "#475569",
  neutral700: "#2B3A55",
  neutral800: "#1B3156",
  neutral900: "#142642",
  neutral950: "#0A1020",
  gold50: "#FFF8EB",
  gold100: "#FFEFD1",
  gold200: "#FFDCA0",
  gold300: "#FFC566",
  gold400: "#FFAB31",
  gold500: "#E69A19",
  gold600: "#CC8800",
  gold700: "#8F5C00",
  gold800: "#6E4700",
  gold900: "#4F3300",
  gold950: "#2E1E00",
  cyan400: "#22D3EE",
  cyan700: "#0E7490",
  blue400: "#60A5FA",
  preview: "#C026D3",
  white: "#FFFFFF",
} as const;

export type ColorToken = keyof typeof colors;

/** RGB triplets for canvas code that composes rgba() strings once, outside the frame loop. */
export function hexToRgb(hex: string): readonly [number, number, number] {
  const clean = hex.replace("#", "");
  const value = Number.parseInt(clean, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255] as const;
}

/** Lucide icons are always drawn at a 1.5px stroke. */
export const ICON_STROKE = 1.5;
