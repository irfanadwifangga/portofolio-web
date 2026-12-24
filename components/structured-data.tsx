import { PROFILES } from "@/components/sections/contact";
import { experience } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { localeUrl } from "@/lib/i18n/metadata";
import { SITE_HOST, SITE_LOCATION, SITE_NAME, SITE_URL } from "@/lib/site";
import { jsonForScript, profileJsonLd } from "@/lib/structured-data";
import { techGroups } from "@/lib/tech-stack";

/** The home page's schema.org description. Data for crawlers, never executed. */
export function StructuredData({ locale }: { locale: Locale }) {
  const { meta, hero } = getDictionary(locale);
  const data = profileJsonLd({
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
    skills: techGroups.flatMap((group) => group.items.map((item) => item.name)),
    profiles: PROFILES.map((profile) => profile.href)
  });

  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonForScript(data) }} />
  );
}
