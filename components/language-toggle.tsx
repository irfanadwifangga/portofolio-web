"use client";

import type { MouseEvent } from "react";
import type { Dictionary } from "@/lib/i18n";
import { LOCALE_COOKIE, type Locale } from "@/lib/i18n/locales";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/**
 * Switches the page language.
 *
 * It is a real link, so it works before hydration, without JavaScript, and
 * with a modifier key to open the other language in a new tab. A plain click
 * also stores the choice in the cookie proxy.ts reads, then carries the current
 * hash across, so the visitor stays at the same section.
 *
 * The visible label is the other language's own name. The accessible name
 * starts with it, followed by a spelled-out "switch to …" in this language.
 */
export function LanguageToggle({
  targetLocale,
  href,
  copy
}: {
  targetLocale: Locale;
  href: string;
  copy: Dictionary["language"];
}) {
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    document.cookie = `${LOCALE_COOKIE}=${targetLocale}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
    window.location.assign(href + window.location.hash);
  };

  return (
    <a
      href={href}
      hrefLang={targetLocale}
      data-language-toggle
      onClick={onClick}
      className="inline-flex h-11 items-center no-underline hover:underline">
      <span lang={targetLocale}>{copy.label}</span>
      <span className="sr-only">, {copy.switchLabel}</span>
    </a>
  );
}
