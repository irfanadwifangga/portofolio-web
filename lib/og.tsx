import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactElement } from "react";
import { caseStudyAt, projects } from "@/lib/content";
import { getDictionary } from "@/lib/i18n";
import { fill, type Locale } from "@/lib/i18n/locales";
import { SITE_HOST, SITE_NAME } from "@/lib/site";
import { TONES } from "@/lib/tones";

/*
 * The cards that show when a link is pasted into LinkedIn, WhatsApp, Slack or
 * X. They are generated at build time, so names, titles and colours cannot
 * drift from the site.
 *
 * Satori, the renderer behind ImageResponse, reads no CSS and no WOFF2, so the
 * font comes from assets/fonts. It lays out flexbox only: every container sets
 * `display` itself.
 */

/* What the cards show, in words. The link beside a card already has its title. */
export function homeCardAlt(locale: Locale): string {
  return `${SITE_NAME}, ${getDictionary(locale).header.place}`;
}
export function caseStudyCardAlt(locale: Locale): string {
  return fill(getDictionary(locale).caseStudy.card, { name: SITE_NAME });
}

/** The name, above one block of colour for each product. */
export function renderHomeCard(locale: Locale): Promise<ImageResponse> {
  return render(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#e8ebee",
        color: "#000000"
      }}>
      <div style={{ display: "flex", flexDirection: "column", padding: "52px 56px 0" }}>
        <div style={{ fontSize: 114, lineHeight: 1, letterSpacing: "-0.042em", whiteSpace: "nowrap" }}>
          {SITE_NAME}
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: 34,
            fontSize: 34,
            letterSpacing: "-0.02em"
          }}>
          <div>{getDictionary(locale).header.place}</div>
          <div>{SITE_HOST}</div>
        </div>
      </div>
      <div style={{ display: "flex", height: 336 }}>
        {projects.map(({ id, name }) => (
          <div
            key={id}
            style={{
              display: "flex",
              flex: 1,
              padding: "26px 20px",
              background: TONES[id].background,
              color: TONES[id].foreground,
              fontSize: 24,
              letterSpacing: "-0.02em"
            }}>
            {name[locale]}
          </div>
        ))}
      </div>
    </div>
  );
}

/** A case study's title, on its product's colour. */
export function renderCaseStudyCard(locale: Locale, slug: string): Promise<ImageResponse> {
  const study = caseStudyAt(slug);
  const { background, foreground } = TONES[study.project];

  return render(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "56px 60px 52px",
        background,
        color: foreground
      }}>
      <div style={{ fontSize: 104, lineHeight: 0.98, letterSpacing: "-0.04em", textWrap: "balance" }}>
        {study.title[locale]}
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 34,
          letterSpacing: "-0.02em"
        }}>
        <div>{SITE_NAME}</div>
        <div>{SITE_HOST}</div>
      </div>
    </div>
  );
}

async function render(card: ReactElement): Promise<ImageResponse> {
  const font = await readFile(join(process.cwd(), "assets/fonts/Archivo-SemiExpanded-ExtraBold.ttf"));
  return new ImageResponse(card, {
    width: 1200,
    height: 630,
    fonts: [{ name: "Archivo", data: font, style: "normal", weight: 800 }]
  });
}
