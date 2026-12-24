import { SiteHeader } from "@/components/site-header";
import { getDictionary } from "@/lib/i18n";
import { otherLocale, pathFor, type Locale } from "@/lib/i18n/locales";

/**
 * The 404 page in one language.
 *
 * app/global-not-found.tsx renders it once per language, and CSS shows only
 * the one matching <html lang>.
 */
export function NotFound({ locale }: { locale: Locale }) {
  const { notFound } = getDictionary(locale);
  const home = pathFor(locale);

  return (
    <div data-locale={locale} lang={locale} className="flex min-h-svh flex-col">
      <SiteHeader locale={locale} languageHref={pathFor(otherLocale(locale))} />
      <main className="wrap flex flex-1 flex-col justify-center pb-18">
        <p aria-hidden className="type-name">
          404
        </p>
        <h1 className="type-heading mt-6">{notFound.message}</h1>
        <div className="mt-9 flex flex-wrap gap-3">
          <a href={home} className="pill">
            {notFound.home}
          </a>
          <a href={`${home}#contact`} className="pill-line">
            {notFound.contact}
          </a>
        </div>
      </main>
    </div>
  );
}
