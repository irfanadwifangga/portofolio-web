import type Lenis from "lenis";
import { sectionTop } from "@/lib/section-top";

const HEADER_OFFSET = -56; // h-14 fixed header

let instance: Lenis | null = null;

/** SmoothScroll owns the Lenis lifecycle and registers it here. */
export function registerLenis(lenis: Lenis | null) {
  instance = lenis;
}

/**
 * Single entry point for in-page navigation.
 *
 * Uses Lenis when it is running so rail clicks, nav clicks and wheel scrolling
 * all share one motion model. Falls back to native scrolling when Lenis is
 * absent — which is the case under prefers-reduced-motion, where the jump
 * should be instant anyway.
 */
export function scrollToSection(hash: string) {
  const target = document.querySelector(hash);
  if (!target) return;

  const top = sectionTop(target) + HEADER_OFFSET;
  if (instance) {
    instance.scrollTo(top);
  } else {
    window.scrollTo({ top, behavior: "auto" });
  }
  history.replaceState(null, "", hash);
}
