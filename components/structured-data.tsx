import { caseStudyAt, experience, projectOf } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { localeUrl, workUrl } from "@/lib/i18n/metadata";
import { PROFILES, SITE_HOST, SITE_LOCATION, SITE_NAME, SITE_URL } from "@/lib/site";
import { caseStudyJsonLd, jsonForScript, profileJsonLd } from "@/lib/structured-data";
import { techGroups } from "@/lib/tech-stack";

/** The home page's schema.org description. */
export function ProfileData({ locale }: { locale: Locale }) {
  const { meta, hero } = getDictionary(locale);
  return (
    <JsonLd
      data={profileJsonLd({
        locale,
        siteUrl: SITE_URL,
        siteHost: SITE_HOST,
        pageUrl: localeUrl(locale),
        title: meta.title,
        description: meta.description,
        name: SITE_NAME,
        headline: hero.role,
        location: SITE_LOCATION,
        experience,
        skills: techGroups.flatMap((group) => group.items),
        profiles: PROFILES.map((profile) => profile.href)
      })}
    />
  );
}

/** A case study's schema.org description. */
export function CaseStudyData({ locale, slug }: { locale: Locale; slug: string }) {
  const study = caseStudyAt(slug);
  return (
    <JsonLd
      data={caseStudyJsonLd({
        locale,
        siteUrl: SITE_URL,
        homeUrl: localeUrl(locale),
        pageUrl: workUrl(locale, slug),
        title: study.title[locale],
        description: study.description[locale],
        name: SITE_NAME,
        product: projectOf(study).name[locale],
        stack: study.stack
      })}
    />
  );
}

/** Data for crawlers, never executed. */
function JsonLd({ data }: { data: object }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonForScript(data) }} />
  );
}
