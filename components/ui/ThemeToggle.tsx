"use client";

import { Moon, Sun } from "lucide-react";
import { setTheme, useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/cn";
import { ICON_STROKE } from "@/lib/tokens";

export interface ThemeToggleProps {
  className?: string;
}

/**
 * Header theme switch: a toggle button named "Dark theme" whose pressed state is the dark theme,
 * the default, so it starts pressed. The icon is chosen in CSS (the `dark` variant), so the server
 * HTML is right for either theme and nothing flips on hydration. Without JavaScript the button is
 * hidden (it could not work) and the page stays in the default dark theme.
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const theme = useTheme();
  const dark = theme === "dark";
  return (
    <button
      type="button"
      aria-label="Dark theme"
      aria-pressed={theme === null ? undefined : dark}
      onClick={() => {
        setTheme(dark ? "light" : "dark");
      }}
      className={cn(
        "hidden size-11 shrink-0 items-center justify-center rounded-full text-fg-muted transition-colors duration-150 ease-out [.js_&]:inline-flex",
        "hover:bg-subtle hover:text-fg active:bg-subtle",
        className,
      )}
    >
      <Moon aria-hidden="true" size={20} strokeWidth={ICON_STROKE} className="dark:hidden" />
      <Sun aria-hidden="true" size={20} strokeWidth={ICON_STROKE} className="hidden dark:block" />
    </button>
  );
}
