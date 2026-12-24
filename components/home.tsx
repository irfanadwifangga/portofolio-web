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
        <Hero locale={locale} />
        <Projects locale={locale} />
        <Experience locale={locale} />
        <TechStack locale={locale} />
        <Contact locale={locale} />
      </main>
      <Footer />
      <SectionMenu
        labels={t.menu}
        products={projects.map(({ id, name }) => ({ id, label: name[locale] }))}
        sections={sections}
      />
    </>
  );
}
