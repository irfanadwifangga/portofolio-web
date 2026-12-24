"use client";

import * as React from "react";
import { getTheme, subscribe, type Theme } from "@/lib/theme";

/**
 * The current theme, or null before hydration.
 *
 * The server cannot know a visitor's theme, so its snapshot is null and the
 * hydrating render matches it; the real value arrives immediately after.
 * Colours do not need this: they come from the tokens in app/globals.css.
 */
export function useTheme(): Theme | null {
  return React.useSyncExternalStore(subscribe, getTheme, () => null);
}
