"use client";

import Shuffle from "@/components/shuffle";

/**
 * The band you pass through on the way into a section.
 *
 * The title is the entrance: big, and shuffled into place by its own
 * ScrollTrigger as the band crosses the viewport.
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
  return (
    <div className="section-entrance flex min-h-[46vh] items-center py-16">
      <div className="mx-auto w-full max-w-6xl px-6 text-center">
        <div className="flex items-center justify-center gap-3">
          <span className="h-px w-16 bg-gradient-to-r from-transparent to-border" />
          <p className="font-mono text-xs text-accent">{index}</p>
          <span className="h-px w-16 bg-gradient-to-l from-transparent to-border" />
        </div>

        {/* Settings mirror the React Bits playground preset: right / back.out(1.1)
            / 0.75s / 5 shuffles / 0.1s stagger / hover replay on. The pixel face
            is why the sizes are smaller than a normal display heading — Press
            Start 2P has a very wide advance, so 48px already runs ~780px for the
            longest title. */}
        <Shuffle
          key={title}
          text={title}
          tag="h2"
          textAlign="center"
          className="mt-6 font-pixel text-2xl leading-[1.35] sm:text-3xl lg:text-[2.75rem]"
          shuffleDirection="right"
          duration={0.75}
          ease="back.out(1.1)"
          shuffleTimes={5}
          stagger={0.1}
          threshold={0.25}
          rootMargin="-60px"
          triggerOnce
          triggerOnHover
          respectReducedMotion
        />

        {description ? (
          <p className="mx-auto mt-6 max-w-xl text-center text-base leading-relaxed text-muted">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
