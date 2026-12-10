"use client";

import * as React from "react";
import { sectionTop } from "@/lib/section-top";

const HEADER = 56;

/**
 * Lets each section slide over the one before it.
 *
 * Every section sticks once its bottom reaches the bottom of the window. The
 * next one keeps scrolling over it, and the covered part is clipped away so the
 * page backdrop stays visible through both. Desktop only, and off under reduced
 * motion.
 */
export function SectionStack() {
  React.useEffect(() => {
    const query = window.matchMedia(
      "(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    );
    let teardown = () => {};

    const setup = () => {
      const sections = [...document.querySelectorAll<HTMLElement>("main > section")];
      document.documentElement.dataset.stacked = "";

      let frame = 0;
      const paint = () => {
        frame = 0;
        const tops = sections.map((s) => s.getBoundingClientRect());
        sections.forEach((section, i) => {
          const next = tops[i + 1];
          const covered = next ? Math.max(0, tops[i].bottom - next.top) : 0;
          section.style.clipPath = covered ? `inset(0 0 ${covered}px 0)` : "";
          section.style.opacity = covered
            ? String(1 - 0.65 * Math.min(1, covered / window.innerHeight))
            : "";
        });
      };
      const schedule = () => {
        if (!frame) frame = requestAnimationFrame(paint);
      };
      const place = () => {
        for (const section of sections) {
          section.style.position = "sticky";
          section.style.top = `${Math.min(0, window.innerHeight - section.offsetHeight)}px`;
        }
        schedule();
      };
      // Keyboard focus can land in a section that is hidden under a later one.
      const reveal = (event: FocusEvent) => {
        const section = (event.target as HTMLElement).closest<HTMLElement>("main > section");
        if (section?.style.clipPath) {
          window.scrollTo({ top: sectionTop(section) - HEADER });
        }
      };

      const resize = new ResizeObserver(place);
      sections.forEach((s) => resize.observe(s));
      place();
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", place);
      document.addEventListener("focusin", reveal);

      return () => {
        resize.disconnect();
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", place);
        document.removeEventListener("focusin", reveal);
        for (const s of sections) {
          s.style.position = s.style.top = s.style.clipPath = s.style.opacity = "";
        }
        delete document.documentElement.dataset.stacked;
      };
    };

    const sync = () => {
      teardown();
      teardown = query.matches ? setup() : () => {};
    };
    sync();
    query.addEventListener("change", sync);
    return () => {
      query.removeEventListener("change", sync);
      teardown();
    };
  }, []);

  return null;
}
