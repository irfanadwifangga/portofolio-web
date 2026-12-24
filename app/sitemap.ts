import type { MetadataRoute } from "next";
import { caseStudies } from "@/lib/content";
import { LOCALES, type Locale } from "@/lib/i18n/locales";
import { localeUrl, workUrl } from "@/lib/i18n/metadata";

/**
 * One entry per page and language: the home page and every case study. The
 * sections of the home page are fragments, which are not separate URLs as far
 * as a crawler is concerned. Each entry lists both languages, so the pair is
 * declared here as well as in each page's hreflang.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...entries(localeUrl, { en: 1, id: 0.9 }),
    ...caseStudies.flatMap(({ slug }) => entries((locale) => workUrl(locale, slug), { en: 0.8, id: 0.7 }))
  ];
}

function entries(url: (locale: Locale) => string, priority: Record<Locale, number>): MetadataRoute.Sitemap {
  const languages = Object.fromEntries(LOCALES.map((locale) => [locale, url(locale)]));
  return LOCALES.map((locale) => ({
    url: url(locale),
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: priority[locale],
    alternates: { languages }
  }));
}
