import { experience } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { formatPeriod } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locales";

export function Experience({ locale }: { locale: Locale }) {
  return (
    <section id="experience" className="wrap pt-section">
      <h2 data-arrives className="type-title">{getDictionary(locale).sections.experience}</h2>
      <ol className="mt-12 narrow:mt-8">
        {experience.map((entry) => (
          <li
            key={entry.org}
            className="grid grid-cols-[5fr_3.6fr_5fr] gap-x-10 gap-y-2 border-t-2 py-6 narrow:grid-cols-1">
            <h3 className="type-row">{entry.org}</h3>
            <p>
              {entry.role[locale]}
              <br />
              {formatPeriod(entry.period, locale)}
            </p>
            <p className="text-pretty text-muted">{entry.summary[locale]}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
