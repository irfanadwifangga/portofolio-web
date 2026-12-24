import type { Metadata } from "next";
import { caseStudyAt } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { otherLocale, pathFor, workPath, type Locale } from "@/lib/i18n/locales";
import { SITE_NAME, SITE_URL } from "@/lib/site";

/** Absolute URL of a locale's home page. English keeps the bare domain. */
export function localeUrl(locale: Locale): string {
  return locale === "en" ? SITE_URL : `${SITE_URL}${pathFor(locale)}`;
}

/** Absolute URL of a case study. */
export function workUrl(locale: Locale, slug: string): string {
  return `${SITE_URL}${workPath(locale, slug)}`;
}

interface PageFacts {
  locale: Locale;
  type: "website" | "article";
  title: string;
  description: string;
  /** This page's address in each language. */
  url: (locale: Locale) => string;
}

/**
 * What differs from page to page.
 *
 * Canonical and hreflang tie the two languages together as one page, so search
 * engines index both and can show each to its audience.
 */
function pageMetadata({ locale, type, title, description, url }: PageFacts): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: url(locale),
      languages: { en: url("en"), id: url("id"), "x-default": url("en") }
    },
    // A page's openGraph replaces the layout's as a whole, so all of it is here.
    openGraph: {
      type,
      url: url(locale),
      siteName: SITE_NAME,
      title,
      description,
      locale: getDictionary(locale).meta.ogLocale,
      alternateLocale: getDictionary(otherLocale(locale)).meta.ogLocale
    },
    twitter: { card: "summary_large_image", title, description }
  };
}

/** The home page in one language, and what every page under it shares. */
export function buildMetadata(locale: Locale): Metadata {
  const { title, description } = getDictionary(locale).meta;

  return {
    ...pageMetadata({ locale, type: "website", title, description, url: localeUrl }),
    // Required for Open Graph: without it Next emits relative image URLs, which
    // every scraper rejects.
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1
      }
    }
  };
}

export function caseStudyMetadata(locale: Locale, slug: string): Metadata {
  const { title, description } = caseStudyAt(slug);
  return pageMetadata({
    locale,
    type: "article",
    title: `${title[locale]} — ${SITE_NAME}`,
    description: description[locale],
    url: (language) => workUrl(language, slug)
  });
}
