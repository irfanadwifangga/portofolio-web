/**
 * The heading band at the top of a section. A frame rule closes it off from the
 * content below (see .section-frame in globals.css).
 */
export function SectionEntrance({
  title,
  description
}: {
  title: string;
  description?: string;
}) {
  return (
    <>
      <div aria-hidden className="frame-rule" />
      <div className="mx-auto w-full max-w-6xl px-6 py-24 text-center">
        <h2 className="font-mono text-3xl font-bold tracking-tight text-balance [word-spacing:-0.2em] sm:text-4xl lg:text-5xl">
          {title}
        </h2>
        {description ? (
          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-muted">
            {description}
          </p>
        ) : null}
      </div>
      <div aria-hidden className="frame-rule mb-16" />
    </>
  );
}
