"use client";

import { useEffect } from "react";

/**
 * Brings a product's panel to the front when the keyboard reaches a link in it.
 *
 * Pinned panels lie on top of each other. The browser believes that a link in a
 * covered one is in view, so it would not scroll to it.
 */
export function PanelFocus() {
  useEffect(() => {
    const projects = document.getElementById("projects");
    if (!projects) return;

    const onFocus = ({ target }: FocusEvent) => {
      if (!(target instanceof HTMLElement) || !target.matches(":focus-visible")) return;
      const panel = target.closest("[data-panel]");
      if (!panel || getComputedStyle(panel).position !== "sticky") return;
      // The empty element in front of a panel marks where it really starts.
      panel.previousElementSibling?.scrollIntoView({ behavior: "instant" });
    };
    projects.addEventListener("focusin", onFocus);
    return () => projects.removeEventListener("focusin", onFocus);
  }, []);

  return null;
}
