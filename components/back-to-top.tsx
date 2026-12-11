"use client";

import * as React from "react";
import { scrollToSection } from "@/lib/scroll-to";

/** Springs in once the reader reaches the end of the page. */
export function BackToTop({ label }: { label: string }) {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    // Within a short reach of the very bottom, so it does not need an exact hit.
    const update = () =>
      setVisible(window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 160);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => scrollToSection("#top")}
      aria-label={label}
      title={label}
      className={`fixed bottom-24 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-md border border-border bg-surface text-accent shadow-lg shadow-shadow/20 transition-[opacity,translate,scale,visibility,background-color] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:bg-surface-2 active:scale-95 motion-reduce:transition-none ${
        visible ? "visible translate-y-0 scale-100 opacity-100" : "invisible translate-y-8 scale-50 opacity-0"
      }`}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
        className={visible ? "motion-safe:animate-[nudge-up_0.6s_ease-in-out_0.45s_2]" : ""}>
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
