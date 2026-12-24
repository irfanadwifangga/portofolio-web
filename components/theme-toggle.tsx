"use client";

import * as React from "react";
import { followSystem, toggleTheme } from "@/lib/theme";
import type { Dictionary } from "@/lib/i18n";
import { useTheme } from "@/lib/use-theme";

/**
 * Switches between light and dark.
 *
 * The icon is the same half-filled circle in both themes, so the server's
 * markup never depends on a theme it cannot know; the accessible name says
 * where a click leads. The new theme grows out of the button as a circle, see
 * toggleTheme in lib/theme.ts.
 */
export function ThemeToggle({ labels }: { labels: Dictionary["theme"] }) {
  const theme = useTheme();

  // This button is on every page, so following the OS theme lives here rather
  // than in a component of its own.
  React.useEffect(() => followSystem(), []);

  const label = theme === null ? labels.unknown : theme === "dark" ? labels.toLight : labels.toDark;

  return (
    <button
      type="button"
      data-theme-toggle
      onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      }}
      aria-label={label}
      className="-mx-3 grid size-11 place-items-center rounded-full">
      <svg width={20} height={20} viewBox="0 0 20 20" aria-hidden>
        <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth={2} />
        <path d="M10 2a8 8 0 0 1 0 16z" fill="currentColor" />
      </svg>
    </button>
  );
}
