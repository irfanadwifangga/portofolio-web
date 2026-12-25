"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { ProjectId } from "@/lib/content";
import type { Dictionary } from "@/lib/i18n";

const MENU_ID = "section-menu";

/**
 * Its edge hides the name in it until that comes up. Not at the sides, where the
 * last letter sticks out a little.
 */
const ENTRY = "type-menu block overflow-y-clip no-underline underline-offset-[0.12em]";

/** The place in the row of things that slide in one after the other. */
const step = (index: number) => ({ "--step": index }) as CSSProperties;

/**
 * The way around the home page once its header has scrolled away: a button that
 * opens a drawer with the products on their own colours, then the sections, and
 * at its foot the children.
 *
 * The browser's own popover does the opening, Escape, clicks outside and the
 * return of keyboard focus. The movement is in app/globals.css, which also
 * hides the button from browsers without popovers.
 */
export function SectionMenu({
  labels,
  products,
  sections,
  children
}: {
  labels: Dictionary["menu"];
  products: { id: ProjectId; label: string }[];
  sections: { href: string; label: string }[];
  children: ReactNode;
}) {
  const [shown, setShown] = useState(false);
  const [overClosing, setOverClosing] = useState(false);
  const place = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLElement>(null);

  // Measured is the button's place, because the button itself slides in and out
  // of it.
  useEffect(() => {
    const header = document.querySelector("[data-site-header]");
    const closing = document.getElementById("contact");
    const firstProduct = document.getElementById(products[0].id);
    if (!header || !closing || !firstProduct) return;
    const update = () => {
      if (!place.current) return;
      const { top, bottom } = place.current.getBoundingClientRect();
      // It takes over from the header, but never lies on the hero.
      setShown(header.getBoundingClientRect().bottom <= 0 && firstProduct.getBoundingClientRect().top <= top);
      // The closing section is black in both themes, so the button takes its
      // colours from it once it lies over it.
      setOverClosing(closing.getBoundingClientRect().top < (top + bottom) / 2);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [products]);

  const close = () => menu.current?.hidePopover();

  // It lies over the menu button, so a second press closes the menu again. That
  // is on the first product, whose row is always high enough for it, and on
  // phones at the foot.
  const closeButton = (corner: string) => (
    <button
      type="button"
      popoverTarget={MENU_ID}
      popoverTargetAction="hide"
      className={`pill-line absolute z-10 min-h-11 ${corner}`}>
      {labels.close}
    </button>
  );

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
            shown ? "" : "invisible -translate-y-20 narrow:translate-y-20"
          }`}>
          {labels.open}
        </button>
      </div>

      <nav
        ref={menu}
        id={MENU_ID}
        popover="auto"
        // It covers the button that opened it, so the focus moves here.
        autoFocus
        tabIndex={-1}
        data-section-menu
        aria-label={labels.open}
        className="drawer">
        <div className="flex min-h-full flex-col overflow-clip">
          <ul className="flex grow flex-col">
            {products.map(({ id, label }, index) => (
              <li key={id} data-tone={id} style={step(index)} className={index === 0 ? "min-h-19 narrow:min-h-11" : "min-h-11"}>
                {index === 0 && closeButton("top-5 right-gutter narrow:hidden")}
                <a
                  href={`#${id}`}
                  onClick={close}
                  className={`${ENTRY} absolute inset-0 focus-visible:-outline-offset-8 motion-reduce:hover:underline`}>
                  <span className="flex h-full items-center px-gutter">{label}</span>
                </a>
              </li>
            ))}
          </ul>
          <div
            data-tone="closing"
            style={step(products.length)}
            className="relative px-gutter pt-5 pb-5 short:pt-3 narrow:pb-4">
            {/* Next to each other on a phone on its side, so nothing has to scroll. */}
            <ul className="[@media(max-height:27em)]:flex [@media(max-height:27em)]:flex-wrap [@media(max-height:27em)]:gap-x-6">
              {sections.map(({ href, label }, index) => (
                <li key={href} style={step(products.length + index)} className="flex">
                  <a href={href} onClick={close} className={`${ENTRY} hover:underline`}>
                    <span className="flex min-h-11 items-center">{label}</span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-x-6 short:mt-1 narrow:pr-28">{children}</div>
            {closeButton("right-4 bottom-4 hidden narrow:inline-flex")}
          </div>
        </div>
      </nav>
    </div>
  );
}
