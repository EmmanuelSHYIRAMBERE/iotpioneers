"use client";

import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "@/lib/motion";

/**
 * Light and dark themes.
 *
 * By default the page follows the system (`prefers-color-scheme`): every themed colour is a CSS
 * light-dark() pair, so this works before and without JavaScript. The header toggle stores an
 * explicit choice in localStorage and on <html data-theme>; the inline script in app/layout.tsx
 * applies a stored choice before first paint, so the page never flashes the wrong theme.
 *
 * A choice that matches the system preference is not stored: picking it means "follow the system"
 * again, so a visitor who switches back never gets stuck on a fixed theme.
 */

export type Theme = "light" | "dark";

const QUERY = "(prefers-color-scheme: dark)";
const listeners = new Set<() => void>();

function isTheme(value: string | null | undefined): value is Theme {
  return value === "light" || value === "dark";
}

function getSnapshot(): Theme {
  const chosen = document.documentElement.dataset.theme;
  if (isTheme(chosen)) return chosen;
  return window.matchMedia(QUERY).matches ? "dark" : "light";
}

/** Unknown during server rendering and hydration. */
function getServerSnapshot(): Theme | null {
  return null;
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", callback);
  return () => {
    listeners.delete(callback);
    media.removeEventListener("change", callback);
  };
}

/** The theme in effect, or null before hydration. */
export function useTheme(): Theme | null {
  return useSyncExternalStore<Theme | null>(subscribe, getSnapshot, getServerSnapshot);
}

/** Apply a theme. A choice equal to the system preference clears the stored override. */
export function setTheme(theme: Theme): void {
  const root = document.documentElement;
  const followsSystem = (theme === "dark") === window.matchMedia(QUERY).matches;
  try {
    if (followsSystem) window.localStorage.removeItem(THEME_STORAGE_KEY);
    else window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable (private mode); the attribute below still applies for this visit.
  }
  if (followsSystem) delete root.dataset.theme;
  else root.dataset.theme = theme;
  listeners.forEach((listener) => {
    listener();
  });
}
