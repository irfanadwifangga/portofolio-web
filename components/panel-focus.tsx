"use client";

import { useEffect } from "react";

/**
 * Brings the hero or a product's panel to the front when the keyboard reaches a
 * link in it.
 *
 * Pinned, they lie on top of each other. The browser believes that a link in a
 * covered one is in view, so it would not scroll to it.
 */
export function PanelFocus() {
  useEffect(() => {
    const onFocus = ({ target }: FocusEvent) => {
      if (!(target instanceof HTMLElement) || !target.matches(":focus-visible")) return;
      const pinned = target.closest("[data-hero], [data-panel]");
      if (!pinned || getComputedStyle(pinned).position !== "sticky") return;
      // The empty element in front of a panel marks where it really starts. The
      // hero has none: it is where the page starts.
      (pinned.previousElementSibling ?? document.body).scrollIntoView({ behavior: "instant" });
    };
    document.addEventListener("focusin", onFocus);
    return () => document.removeEventListener("focusin", onFocus);
  }, []);

  return null;
}
