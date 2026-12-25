"use client";

import { useEffect } from "react";
import { scroll } from "motion";
import { animate } from "motion/mini";

/**
 * What moves while the home page scrolls: titles widen into their place,
 * pictures come in from the edge they touch in the end, and the hero and the
 * panels step back while the next panel slides over them.
 *
 * All of it plays towards the page as it looks without this component. Motion
 * hands it to the browser's own scroll timelines where there are any, so no
 * script runs for every frame.
 */
export function ScrollMotion() {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>("[data-hero]");
    const panels = [...document.querySelectorAll<HTMLElement>("[data-panel]")];
    const headings = document.querySelectorAll<HTMLElement>("[data-arrives]");
    const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const isPinned = () => getComputedStyle(panels[0]).position === "sticky";
    let pinned = false;
    let stops: (() => void)[] = [];

    /** Plays along while the marker goes from the lower edge of the window to the upper one. */
    const along = (marker: Element, animation: ReturnType<typeof animate>) => {
      const stop = scroll(animation, { target: marker, offset: ["start end", "start start"] });
      stops.push(() => {
        // Before stop(), which would keep everything where it is right now.
        animation.cancel();
        stop();
      });
    };

    const stopAll = () => {
      stops.forEach((stop) => stop());
      stops = [];
    };

    const start = () => {
      stopAll();
      pinned = isPinned();
      if (lessMotion.matches) return;

      panels.forEach((panel, i) => {
        // A pinned panel stays in place, so the empty element in front of it
        // tells how far it has come.
        const marker = panel.previousElementSibling;
        const below = panels[i - 1] ?? hero;
        if (!marker || !below) return;
        // The first one is already part of the way up when the page opens, so it
        // moves from there, and from how app/globals.css draws it (null).
        const place = marker.getBoundingClientRect().top + scrollY;
        const begin = i === 0 ? Math.max(0, 1 - place / innerHeight) : 0;
        const [narrow, aside] = i === 0 ? [null, null] : ["62%", "24%"];
        along(marker, animate(panel.querySelector("h2"), { fontStretch: [narrow, null, "112%"] }, { times: [0, begin, 1] }));
        along(marker, animate(panel.querySelector("picture"), { translate: [aside, null, "0%"] }, { times: [0, begin, 1] }));
        // Not at once: on phones the next panel already shows a little below one at rest.
        if (pinned) along(marker, animate(below, { scale: [1, 1, 0.93] }, { times: [0, Math.max(0.2, begin), 1] }));
      });
      headings.forEach((heading) => {
        // Full width halfway up the window, where it is read.
        along(heading, animate(heading, { fontStretch: ["62%", "112%", "112%"] }, { times: [0, 0.5, 1] }));
      });
    };

    /** A phone that is turned on its side is too low to pin a panel. */
    const onResize = () => {
      if (isPinned() !== pinned) start();
    };

    start();
    lessMotion.addEventListener("change", start);
    addEventListener("resize", onResize);
    return () => {
      stopAll();
      lessMotion.removeEventListener("change", start);
      removeEventListener("resize", onResize);
    };
  }, []);

  return null;
}
