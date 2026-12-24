import { Fragment } from "react";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { CV_PATH, SITE_NAME } from "@/lib/site";

export function Hero({ locale }: { locale: Locale }) {
  const { hero, common } = getDictionary(locale);

  return (
    <section className="wrap">
      <h1 className="type-name pt-7 narrow:pt-4">
        {/* On phones every word is a line of its own, so the name keeps its
            shape when the font arrives. */}
        {SITE_NAME.split(" ").map((word) => (
          <Fragment key={word}>
            {word} <br className="hidden narrow:inline" />
          </Fragment>
        ))}
      </h1>
      <div className="flex items-end justify-between gap-8 pt-6 pb-9 narrow:flex-col narrow:items-start">
        <p className="type-lead max-w-[27em]">{hero.lead}</p>
        <div className="flex flex-wrap gap-3">
          <a href="#contact" className="pill">
            {hero.contact}
          </a>
          <a href={CV_PATH} download className="pill-line">
            {common.downloadCv}
          </a>
        </div>
      </div>
    </section>
  );
}
