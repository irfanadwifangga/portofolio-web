import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { techGroups } from "@/lib/tech-stack";

export function TechStack({ locale }: { locale: Locale }) {
  return (
    <section id="stack" className="wrap pt-section">
      <h2 data-arrives className="type-title">{getDictionary(locale).sections.stack}</h2>
      <dl className="mt-12 grid grid-cols-3 gap-x-10 gap-y-9 narrow:mt-8 narrow:grid-cols-1 narrow:gap-y-6">
        {techGroups.map((group) => (
          <div key={group.category.en}>
            <dt className="text-muted">{group.category[locale]}</dt>
            <dd className="text-xl font-semibold text-balance">{group.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
