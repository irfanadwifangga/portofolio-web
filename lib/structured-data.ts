import type { ExperienceEntry } from "@/lib/content";
import type { Locale } from "@/lib/i18n/locales";

/*
 * The page described in schema.org terms, for search engines and AI crawlers.
 *
 * ProfilePage says who the page is about; WebSite gives Google the name to show
 * above a search result. Structured data may only repeat what a visitor can
 * see, so every value comes from the content the page itself renders.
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

export function profileJsonLd(facts: ProfileFacts) {
  const { locale, siteUrl, pageUrl, name, experience } = facts;
  const websiteId = `${siteUrl}/#website`;
  const jobs = experience.filter((entry) => entry.kind === "job" && isCurrent(entry));
  const schools = experience.filter((entry) => entry.kind === "education" && !isCurrent(entry));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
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
        isPartOf: { "@id": websiteId },
        mainEntity: {
          "@type": "Person",
          "@id": `${siteUrl}/#person`,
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

/** JSON that is safe inside a <script>: no text in it can close the tag. */
export function jsonForScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
