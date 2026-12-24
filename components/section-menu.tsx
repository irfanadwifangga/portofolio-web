"use client";

import { useEffect, useRef, useState } from "react";
import type { ProjectId } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";

const MENU_ID = "section-menu";

const ITEM = "flex min-h-12 items-center gap-3 text-xl font-bold tracking-tight no-underline hover:underline";

/**
 * The way around the home page once its header has scrolled away: a button that
 * opens a list of the products and sections.
 *
 * The browser's own popover does the opening, Escape, clicks outside and the
 * return of keyboard focus. Browsers without it never show the button; see
 * app/globals.css.
 */
export function SectionMenu({
  labels,
  products,
  sections
}: {
  labels: Dictionary["menu"];
  products: { id: ProjectId; label: string }[];
  sections: { href: string; label: string }[];
}) {
  const [headerGone, setHeaderGone] = useState(false);
  const [overClosing, setOverClosing] = useState(false);
  const place = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = document.querySelector("[data-site-header]");
    if (!header) return;
    const observer = new IntersectionObserver(([entry]) => setHeaderGone(!entry.isIntersecting));
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  // The closing section is black in both themes, so the button and the menu
  // take their colours from it once they lie over it. Measured is the button's
  // place, because the button itself slides in and out of it.
  useEffect(() => {
    const closing = document.getElementById("contact");
    if (!closing) return;
    const update = () => {
      if (!place.current) return;
      const { top, height } = place.current.getBoundingClientRect();
      setOverClosing(closing.getBoundingClientRect().top < top + height / 2);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const close = () => menu.current?.hidePopover();

  return (
    <div data-tone={overClosing ? "closing" : undefined}>
      <div
        ref={place}
        className="pointer-events-none fixed top-5 right-gutter z-10 narrow:top-auto narrow:right-4 narrow:bottom-4">
        <button
          type="button"
          popoverTarget={MENU_ID}
          data-section-menu
          className={`pill pointer-events-auto min-h-11 transition-[translate,visibility] duration-200 motion-reduce:transition-none ${
            headerGone ? "" : "invisible -translate-y-20 narrow:translate-y-20"
          }`}>
          {labels.open}
        </button>
      </div>

      <nav
        ref={menu}
        id={MENU_ID}
        popover="auto"
        data-section-menu
        data-tone="inverse"
        aria-label={labels.open}
        className="fixed inset-[1rem_1rem_auto_auto] max-h-[calc(100%-2rem)] w-[min(24rem,100%-2rem)] overflow-auto rounded-3xl px-5 pt-4 pb-5 narrow:inset-[auto_1rem_1rem_auto]">
        <button
          type="button"
          popoverTarget={MENU_ID}
          popoverTargetAction="hide"
          className="float-right min-h-11 px-1 font-semibold hover:underline">
          {labels.close}
        </button>
        <ul>
          {products.map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`} onClick={close} className={ITEM}>
                <span data-tone={id} aria-hidden className="size-5 rounded-md" />
                {label}
              </a>
            </li>
          ))}
        </ul>
        <ul className="mt-2 border-t-2 pt-2">
          {sections.map(({ href, label }) => (
            <li key={href}>
              <a href={href} onClick={close} className={ITEM}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
