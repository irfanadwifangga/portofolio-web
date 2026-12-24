import type { ExperienceEntry } from "@/lib/content";
import type { Locale } from "@/lib/i18n/locales";

/*
 * The pages described in schema.org terms, for search engines and AI crawlers.
 *
 * On the home page, ProfilePage says who the page is about and WebSite gives
 * Google the name to show above a search result. A case study is an article by
 * that same person. Structured data may only repeat what a visitor can see, so
 * every value comes from the content the page itself renders.
 *
 * Only type imports: the tests load this file into Node.
 */

export interface ProfileFacts {
  locale: Locale;
  siteUrl: string;
  siteHost: string;
  /** This language's version of the home page. */
  pageUrl: string;
  title: string;
  description: string;
  name: string;
  /** What the hero calls this person, e.g. "Fullstack Developer". */
  headline: string;
  location: string;
  experience: ExperienceEntry[];
  skills: string[];
  /** The same person's profiles on other sites. */
  profiles: string[];
}

const isCurrent = (entry: ExperienceEntry) => entry.period.end === "present";

/* How the pages refer to the same site and the same person. */
const websiteId = (siteUrl: string) => `${siteUrl}/#website`;
const personId = (siteUrl: string) => `${siteUrl}/#person`;

export function profileJsonLd(facts: ProfileFacts) {
  const { locale, siteUrl, pageUrl, name, experience } = facts;
  const jobs = experience.filter((entry) => entry.kind === "job" && isCurrent(entry));
  const schools = experience.filter((entry) => entry.kind === "education" && !isCurrent(entry));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId(siteUrl),
        url: siteUrl,
        name,
        alternateName: facts.siteHost
      },
      {
        "@type": "ProfilePage",
        "@id": `${pageUrl}#profile`,
        url: pageUrl,
        name: facts.title,
        inLanguage: locale,
        isPartOf: { "@id": websiteId(siteUrl) },
        mainEntity: {
          "@type": "Person",
          "@id": personId(siteUrl),
          name,
          url: siteUrl,
          description: facts.description,
          jobTitle: [facts.headline, ...jobs.map((job) => job.role[locale])],
          worksFor: jobs.map((job) => ({ "@type": "Organization", name: job.org })),
          alumniOf: schools.map((school) => ({ "@type": "CollegeOrUniversity", name: school.org })),
          homeLocation: { "@type": "Place", name: facts.location },
          knowsAbout: facts.skills,
          sameAs: facts.profiles
        }
      }
    ]
  };
}

export interface ArticleFacts {
  locale: Locale;
  siteUrl: string;
  /** The home page in this language. */
  homeUrl: string;
  pageUrl: string;
  title: string;
  description: string;
  /** Who wrote it, and what the home page is called. */
  name: string;
  /** What the article is about. */
  product: string;
  stack: string[];
}

export function caseStudyJsonLd(facts: ArticleFacts) {
  const { locale, siteUrl, homeUrl, pageUrl, title, name } = facts;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${pageUrl}#article`,
        url: pageUrl,
        headline: title,
        description: facts.description,
        inLanguage: locale,
        isPartOf: { "@id": websiteId(siteUrl) },
        author: { "@type": "Person", "@id": personId(siteUrl), name, url: siteUrl },
        about: { "@type": "Thing", name: facts.product },
        keywords: facts.stack
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name, item: homeUrl },
          { "@type": "ListItem", position: 2, name: title, item: pageUrl }
        ]
      }
    ]
  };
}

/** JSON that is safe inside a <script>: no text in it can close the tag. */
export function jsonForScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
