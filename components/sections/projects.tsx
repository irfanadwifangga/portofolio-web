import { getImageProps } from "next/image";
import { ExternalLink } from "@/components/external-link";
import { PanelFocus } from "@/components/panel-focus";
import { caseStudies, projects, type Picture, type Project } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { formatPeriod } from "@/lib/i18n/format";
import { workPath, type Locale } from "@/lib/i18n/locales";

/** One screen per product. How they stack is explained at .panel in app/globals.css. */
export function Projects({ locale }: { locale: Locale }) {
  return (
    <section id="projects" aria-label={getDictionary(locale).sections.projects}>
      <PanelFocus />
      {projects.map((project, index) => (
        <Panel key={project.id} project={project} locale={locale} first={index === 0} />
      ))}
    </section>
  );
}

function Panel({ project, locale, first }: { project: Project; locale: Locale; first: boolean }) {
  const { id, notes = [], links } = project;
  const studies = caseStudies.filter((study) => study.project === id);
  const link = links.at(0);
  const titleId = `${id}-title`;

  return (
    <>
      {/* A pinned panel reports where it is stuck, not where it starts, so
          links to a product point at this empty element in front of it. What
          moves follows it too, and for that it needs a height. */}
      <div id={id} className="-mb-px h-px" />
      <article
        data-panel
        data-opens={first || undefined}
        data-tone={id}
        aria-labelledby={titleId}
        className="panel">
        <h2 id={titleId} className="type-title col-span-full pb-7 whitespace-nowrap short:pb-4 narrow:pb-3.5">
          {project.name[locale]}
        </h2>

        <div
          data-panel-info
          className="flex flex-col items-start gap-6 pb-9 short:gap-4 short:pb-6 narrow:max-w-160 narrow:gap-3.5 narrow:pr-gutter narrow:pb-5">
          <p className="text-xl font-medium text-pretty short:text-lg short:leading-snug narrow:text-base narrow:leading-snug">
            {project.summary[locale]}
          </p>

          {studies.length > 0 ? (
            <ul className="grid gap-3 leading-tight font-bold text-balance short:gap-2 narrow:gap-2">
              {studies.map((study) => (
                <li key={study.slug}>
                  <a href={workPath(locale, study.slug)}>{study.title[locale]}</a>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-auto grid justify-items-start gap-4 short:gap-3 narrow:mt-0 narrow:gap-3 narrow:text-sm">
            <p>
              {project.role[locale]}
              <br />
              {formatPeriod(project.period, locale)}
            </p>
            {notes.length > 0 ? (
              <p>
                {notes.map((note) => (
                  <span key={note.en} className="block">
                    {note[locale]}
                  </span>
                ))}
              </p>
            ) : null}
            {link ? (
              <ExternalLink
                href={link.href}
                locale={locale}
                className="pill-line text-base short:min-h-11 narrow:min-h-11 narrow:px-4.5">
                {link.label[locale]}
              </ExternalLink>
            ) : null}
          </div>
        </div>

        <ProductPicture picture={project.picture} locale={locale} first={first} />
      </article>
    </>
  );
}

/**
 * How wide a picture is drawn. It covers its box, so one that is wider than the
 * box is drawn wider and cropped: the box is 4:3 beside the text, and about 60%
 * of the window's height below it.
 */
function sizesOf({ width, height }: Picture): string {
  const ratio = width / height;
  const beside = Math.round(68 * Math.max(1, ratio / (4 / 3)));
  return `(max-width: 900px) max(95vw, ${Math.round(60 * ratio)}vh), ${beside}vw`;
}

/** Touches the right and bottom edge of its panel. Phones may get another picture. */
function ProductPicture({
  picture,
  locale,
  first
}: {
  picture: Project["picture"];
  locale: Locale;
  first: boolean;
}) {
  const shared = {
    alt: picture.alt[locale],
    // The first panel starts on the first screen; the others can wait.
    loading: first ? "eager" : "lazy",
    fetchPriority: first ? "high" : "auto"
  } as const;
  const propsOf = (source: Picture) => getImageProps({ ...shared, ...source, sizes: sizesOf(source) }).props;
  const wide = propsOf(picture.wide);
  const phone = picture.phone && propsOf(picture.phone);

  return (
    <picture className="flex min-h-0 items-end">
      {phone ? (
        <source
          media="(max-width: 600px)"
          srcSet={phone.srcSet}
          sizes={phone.sizes}
          width={phone.width}
          height={phone.height}
        />
      ) : null}
      <img
        {...wide}
        alt={shared.alt}
        className="block aspect-4/3 max-h-full w-full rounded-tl-2xl object-cover object-left-top narrow:pinned:aspect-auto narrow:pinned:h-full"
      />
    </picture>
  );
}
