import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { getDictionary } from "@/lib/i18n";
import { otherLocale, pathFor, type Locale } from "@/lib/i18n/locales";
import { SITE_NAME } from "@/lib/site";

const LINK = "no-underline hover:underline";

/**
 * The top of every page. It scrolls away with the page; on the home page the
 * menu button takes over from there.
 *
 * Its links, like all links on this site, are plain <a> elements on purpose.
 * Next ignores history entries it did not make itself, so an in-page link
 * followed by a next/link navigation would leave the Back button dead.
 */
export function SiteHeader({
  locale,
  languageHref,
  links = [],
  home = false
}: {
  locale: Locale;
  /** This page in the other language. */
  languageHref: string;
  /** Phones hide these. */
  links?: { label: string; href: string }[];
  /** The home page has the name right below, so it says what the owner does. */
  home?: boolean;
}) {
  const t = getDictionary(locale);

  return (
    <header data-site-header className="wrap flex h-18 items-center justify-between font-medium">
      {home ? (
        <span>{t.header.place}</span>
      ) : (
        <a href={pathFor(locale)} className={`font-bold ${LINK}`}>
          {SITE_NAME}
        </a>
      )}
      <nav aria-label={t.header.label} className="flex items-center gap-7 narrow:gap-4">
        {links.map(({ label, href }) => (
          <a key={href} href={href} className={`narrow:hidden ${LINK}`}>
            {label}
          </a>
        ))}
        <LanguageToggle targetLocale={otherLocale(locale)} href={languageHref} copy={t.language} />
        <ThemeToggle labels={t.theme} />
      </nav>
    </header>
  );
}
