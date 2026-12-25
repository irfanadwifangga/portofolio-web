import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { SITE_HOST, SITE_NAME } from "@/lib/site";

/**
 * The last line of a page, with the way back up. It continues the black closing
 * section above it. In one column the button stays left, because the menu
 * button of the home page lies in the other corner.
 */
export function Footer({ locale }: { locale: Locale }) {
  const { footer } = getDictionary(locale);

  return (
    <footer data-tone="closing">
      <div className="wrap flex min-h-footer items-baseline-last justify-between pb-8 text-muted narrow:flex-col narrow:items-start narrow:justify-end narrow:pt-9 narrow:pb-4">
        <span>
          © {new Date().getFullYear()} {SITE_NAME}
        </span>
        <span>{SITE_HOST}</span>
        <a href="#top" className="pill-line min-h-11 narrow:mt-4">
          {footer.toTop}
        </a>
      </div>
    </footer>
  );
}
