"use client";

import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "@/lib/motion";

/**
 * Light and dark themes.
 *
 * Dark is the default, whatever the system preference: the root color-scheme in app/globals.css
 * is dark and every themed colour is a CSS light-dark() pair, so the page is dark before and
 * without JavaScript. The header toggle switches to light by storing it in localStorage and on
 * <html data-theme="light">; the inline script in app/layout.tsx applies that choice before first
 * paint, so the page never flashes the wrong theme.
 *
 * Dark is never stored: switching back to it clears the choice, so the visitor is simply on the
 * default again.
 */

export type Theme = "light" | "dark";

const listeners = new Set<() => void>();

function getSnapshot(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

/** Unknown during server rendering and hydration. */
function getServerSnapshot(): Theme | null {
  return null;
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

/** The theme in effect, or null before hydration. */
export function useTheme(): Theme | null {
  return useSyncExternalStore<Theme | null>(subscribe, getSnapshot, getServerSnapshot);
}

/** Apply a theme. Light is stored; dark, the default, clears the stored choice. */
export function setTheme(theme: Theme): void {
  const root = document.documentElement;
  const light = theme === "light";
  try {
    if (light) window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    else window.localStorage.removeItem(THEME_STORAGE_KEY);
  } catch {
    // Storage can be unavailable (private mode); the attribute below still applies for this visit.
  }
  if (light) root.dataset.theme = "light";
  else delete root.dataset.theme;
  listeners.forEach((listener) => {
    listener();
  });
}
