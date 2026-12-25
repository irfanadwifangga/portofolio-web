import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { CV_PATH, SITE_NAME } from "@/lib/site";

/**
 * Stays where it is while the first product slides over it. Only the header
 * above it scrolls away, and there the menu button finds its place.
 */
export function Hero({ locale }: { locale: Locale }) {
  const { hero, common } = getDictionary(locale);

  return (
    <section data-hero className="wrap pinned:sticky pinned:top-18">
      <h1 className="type-name pt-7 narrow:pt-4">
        {SITE_NAME}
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
