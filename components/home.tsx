import { ExternalLink } from "@/components/external-link";
import { Footer } from "@/components/footer";
import { ScrollMotion } from "@/components/scroll-motion";
import { SectionMenu } from "@/components/section-menu";
import { Contact } from "@/components/sections/contact";
import { Experience } from "@/components/sections/experience";
import { Hero } from "@/components/sections/hero";
import { Projects } from "@/components/sections/projects";
import { TechStack } from "@/components/sections/tech-stack";
import { SiteHeader } from "@/components/site-header";
import { ProfileData } from "@/components/structured-data";
import { projects } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { otherLocale, pathFor, type Locale } from "@/lib/i18n/locales";
import { CONTACT_EMAIL, PROFILES } from "@/lib/site";

/** The links at the foot of the menu. */
const MENU_LINK = "inline-flex min-h-11 items-center no-underline hover:underline";

/** The home page in one language. */
export function Home({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const sections = [
    { href: "#experience", label: t.sections.experience },
    { href: "#stack", label: t.sections.stack },
    { href: "#contact", label: t.sections.contact }
  ];

  return (
    <>
      <ScrollMotion />
      <ProfileData locale={locale} />
      <SiteHeader
        home
        locale={locale}
        languageHref={pathFor(otherLocale(locale))}
        links={[{ href: "#projects", label: t.sections.projects }, ...sections]}
      />
      <main>
        {/* The hero stays put for as long as there are products to slide over it. */}
        <div>
          <Hero locale={locale} />
          <Projects locale={locale} />
        </div>
        <Experience locale={locale} />
        <TechStack locale={locale} />
        <Contact locale={locale} />
      </main>
      <Footer locale={locale} />
      <SectionMenu
        labels={t.menu}
        products={projects.map(({ id, name }) => ({ id, label: name[locale] }))}
        sections={sections}>
        {PROFILES.map(({ label, href }) => (
          <ExternalLink key={href} href={href} locale={locale} className={MENU_LINK}>
            {label}
          </ExternalLink>
        ))}
        <a href={`mailto:${CONTACT_EMAIL}`} className={MENU_LINK}>
          {t.contact.form.email}
        </a>
      </SectionMenu>
    </>
  );
}
