"use client";

import * as React from "react";

/**
 * The band you pass through on the way into a section, staged as one exchange
 * in a sequence diagram: a request for the section, a reply, then its title,
 * with a packet that keeps making the round trip.
 *
 * The server renders the finished picture. Only a desktop visitor who has not
 * asked for reduced motion, and has not reached the band yet, gets it hidden
 * and played back once as it scrolls into view (under a second).
 */
export function SectionEntrance({
  title,
  description,
  method = "GET",
  status = "200 OK"
}: {
  title: string;
  description?: string;
  /** The request line and reply that give this section its own signature. */
  method?: "GET" | "POST";
  status?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const path = title.toLowerCase().replace(/\s+/g, "-");

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const animate = window.matchMedia(
      "(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    ).matches;
    if (!animate || el.getBoundingClientRect().top < window.innerHeight) return;

    el.dataset.state = "armed";
    const observer = new IntersectionObserver(
      ([entry]) => {
        // A jump straight past the band also counts as having reached it.
        if (entry.intersectionRatio >= 0.5 || entry.boundingClientRect.top < 0) {
          el.dataset.state = "play";
          observer.disconnect();
        }
      },
      { threshold: [0, 0.5] }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      delete el.dataset.state;
    };
  }, []);

  return (
    <div ref={ref} className="handshake flex min-h-[52vh] flex-col justify-center py-16">
      <div aria-hidden className="mx-auto w-full max-w-4xl px-6 font-mono text-xs text-accent">
        <p className="hs-label text-center">
          <span className="mr-2 rounded bg-accent px-1.5 py-0.5 font-medium text-on-accent">{method}</span>
          /{path}
        </p>
        <div className="relative mt-3">
          <div className="hs-request" />
          <span className="hs-packet hs-out" />
        </div>
        <p className="hs-label hs-late mt-6 text-center">{status}</p>
        <div className="relative mt-3">
          <div className="hs-reply" />
          <span className="hs-packet hs-back" />
        </div>
      </div>

      <div className="hs-title mx-auto mt-10 w-full max-w-6xl px-6 text-center">
        <h2 className="font-pixel text-2xl leading-[1.35] sm:text-3xl lg:text-[2.75rem]">
          {title}
        </h2>
        {description ? (
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
