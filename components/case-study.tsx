import { ContactLinks } from "@/components/contact-links";
import { ExternalLink } from "@/components/external-link";
import { Footer } from "@/components/footer";
import { PaymentSimulation } from "@/components/payment-simulation";
import { SiteHeader } from "@/components/site-header";
import { CaseStudyData } from "@/components/structured-data";
import { caseStudyAt, nextCaseStudy, projectOf } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { fill, otherLocale, pathFor, workPath, type Locale } from "@/lib/i18n/locales";

/** A heading with its text beside it, or below it on phones. */
const ROW = "grid grid-cols-[5fr_8.6fr] gap-x-10 gap-y-3 narrow:grid-cols-1";
const LISTED_ROW = `${ROW} border-t-2 py-6`;

/** How one hard part of a product works, in one language. */
export function CaseStudyPage({ locale, slug }: { locale: Locale; slug: string }) {
  const study = caseStudyAt(slug);
  const project = projectOf(study);
  const next = nextCaseStudy(slug);
  const { caseStudy: t, sections, simulation, contact } = getDictionary(locale);
  const home = pathFor(locale);
  const nextTitle = next.title[locale];

  return (
    <>
      <CaseStudyData locale={locale} slug={slug} />
      <div data-tone={project.id}>
        <SiteHeader
          locale={locale}
          languageHref={workPath(otherLocale(locale), slug)}
          links={[
            { label: sections.projects, href: `${home}#projects` },
            { label: sections.contact, href: "#contact" }
          ]}
        />
      </div>

      <main>
        <div data-tone={project.id} className="pb-12 narrow:pb-8">
          <div className="wrap">
            <h1 className="type-title pt-18 narrow:pt-6">{study.title[locale]}</h1>
            <p className="type-lead mt-11 max-w-[34em] narrow:mt-6">{study.lead[locale]}</p>
          </div>
        </div>

        <section className={`wrap pt-section ${ROW}`}>
          <h2 className="type-heading">{t.problem}</h2>
          <p className="type-lead max-w-[34em]">{study.problem[locale]}</p>
        </section>

        <section className="wrap pt-section">
          <h2 className="type-heading">{t.approach}</h2>
          <ol className="mt-10 narrow:mt-6">
            {study.steps.map((step) => (
              <li key={step.title.en} className={LISTED_ROW}>
                <h3 className="type-row">{step.title[locale]}</h3>
                <p className="max-w-[34em] text-lg text-pretty">{step.text[locale]}</p>
              </li>
            ))}
          </ol>
        </section>

        {slug === "seria-payments" ? (
          <section data-tone={project.id} className="mt-section py-20 narrow:py-12">
            <div className="wrap">
              <h2 className="type-heading">{simulation.title}</h2>
              <p className="type-lead mt-4 max-w-[34em]">{simulation.lead}</p>
              <PaymentSimulation copy={simulation} />
            </div>
          </section>
        ) : null}

        {study.result ? (
          <section className={`wrap pt-section ${ROW}`}>
            <h2 className="type-heading">{t.result}</h2>
            <p className="type-lead max-w-[34em]">{study.result[locale]}</p>
          </section>
        ) : null}

        <section className="wrap pt-section">
          <h2 className="type-heading">{t.about}</h2>
          <ul className="mt-10 narrow:mt-6">
            <li className={LISTED_ROW}>
              <h3 className="type-row">{project.name[locale]}</h3>
              <div>
                <p className="max-w-[34em] text-lg text-pretty">{project.about?.[locale]}</p>
                {project.links.length > 0 ? (
                  <div className="mt-5 flex flex-wrap gap-3">
                    {project.links.map((link) => (
                      <ExternalLink key={link.href} href={link.href} locale={locale} className="pill-line">
                        {link.label[locale]}
                      </ExternalLink>
                    ))}
                  </div>
                ) : null}
              </div>
            </li>
            <li className={LISTED_ROW}>
              <h3 className="type-row">{t.stack}</h3>
              <p className="max-w-[34em] text-lg text-pretty">{study.stack.join(", ")}</p>
            </li>
          </ul>
        </section>

        <a
          href={workPath(locale, next.slug)}
          data-tone={next.project}
          className="mt-section block py-20 no-underline underline-offset-[0.12em] hover:underline hover:decoration-[0.06em] focus-visible:-outline-offset-8 narrow:py-12">
          <span className="wrap type-closing block">
            {fill(t.next, { title: nextTitle.charAt(0).toLowerCase() + nextTitle.slice(1) })}
          </span>
        </a>

        <section id="contact" data-tone="closing" className="pt-20 narrow:pt-12">
          <div className="wrap">
            <h2 className="type-closing">{contact.title}</h2>
            <div className={`mt-6 items-end narrow:gap-y-7 ${ROW}`}>
              <p className="type-lead max-w-[24em]">{contact.lead}</p>
              <ContactLinks locale={locale}>
                <a href={`${home}#contact`} className="pill">
                  {t.writeMessage}
                </a>
              </ContactLinks>
            </div>
          </div>
        </section>
      </main>
      <Footer locale={locale} />
    </>
  );
}
