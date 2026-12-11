"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Shuffle from "@/components/shuffle";
import { usePrefersReducedMotion, useNearViewport } from "@/lib/use-mounted";
import { useThemeColors } from "@/lib/use-theme";

// Client-only: ShapeGrid measures its canvas on mount and drives a rAF loop.
const ShapeGrid = dynamic(() => import("@/components/shape-grid"), {
  ssr: false
});

// The grid draws on a canvas, which cannot read CSS variables.
const GRID_TOKENS = ["grid-line", "accent-soft", "background"] as const;

/**
 * The heading band at the top of a section. A frame rule closes it off from the
 * content below (see .section-frame in globals.css). The grid behind it stays
 * between the frame rails, and is only mounted near the viewport.
 */
export function SectionEntrance({
  index,
  title,
  description
}: {
  index: string;
  title: string;
  description?: string;
}) {
  const bandRef = React.useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const nearViewport = useNearViewport(bandRef);
  const grid = useThemeColors(GRID_TOKENS);

  return (
    <>
      <div aria-hidden className="frame-rule" />
      <div
        ref={bandRef}
        className="relative isolate mx-auto flex min-h-[46vh] w-[var(--frame)] items-center overflow-hidden py-16">
        {!reducedMotion && nearViewport && grid && (
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 [&_*]:!pointer-events-none">
            <ShapeGrid
              direction="diagonal"
              speed={0.3}
              squareSize={46}
              shape="square"
              borderColor={grid["grid-line"]}
              hoverFillColor={grid["accent-soft"]}
              hoverTrailAmount={0}
              vignetteColor={grid.background}
            />
          </div>
        )}

        <div className="mx-auto w-full max-w-6xl px-6 text-center">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-16 bg-gradient-to-r from-transparent to-border" />
            <p className="font-mono text-xs text-accent">{index}</p>
            <span className="h-px w-16 bg-gradient-to-l from-transparent to-border" />
          </div>

          <Shuffle
            key={title}
            text={title}
            tag="h2"
            textAlign="center"
            className="mt-4 font-serif text-5xl tracking-tight sm:text-6xl lg:text-7xl"
            shuffleDirection="right"
            duration={0.75}
            ease="back.out(1.1)"
            shuffleTimes={5}
            stagger={0.1}
            threshold={0.25}
            rootMargin="-60px"
            // Shuffle sets leading-none itself; descenders need the room.
            style={{ lineHeight: 1.3 }}
            triggerOnce
            triggerOnHover={false}
            respectReducedMotion
          />

          {description ? (
            <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted">
              {description}
            </p>
          ) : null}
        </div>
      </div>
      <div aria-hidden className="frame-rule mb-16" />
    </>
  );
}
