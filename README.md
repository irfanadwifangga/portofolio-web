# irfana.tech — portfolio

Portfolio for Irfana Dwi Fangga, fullstack developer (backend-first). Single
page, built with Next.js 16 (App Router, Turbopack), TypeScript, and Tailwind
CSS v4.

## Highlights

- **Hero** — a read-only, tabbed code editor (TypeScript / Java / Python / Go)
  with a custom syntax highlighter. Text decrypts into place on view.
- **Backdrop** — three blurred layers of a decorative sequence diagram that
  drift at different speeds behind every section. Drawn once, moved with
  transforms; still on phones and with reduced motion.
- **Currently building** — a rotating 3D card stack of project screenshots, with
  a detail panel beside it that always describes whichever card is in front.
- **System deep-dives** — short technical case studies from real work (Seria,
  RSTPOS, GM Workspace), not screenshots.
- **Side project** — yt-to-mp3, a local desktop app in Go and React, with its own
  three case studies (process-tree cancellation, SSE resume, retry policy) and
  figures counted from its repository.
- **Tech stack** — two counter-rotating elliptical orbits of brand marks, with a
  grouped text list underneath as the scannable version.
- **Contact** — a compose form that delivers to the inbox through a server
  action; no third-party form service.
- **Theme** — light and dark. A first visit follows the OS setting; the header
  toggle overrides it and is remembered. Both themes are held to measured
  contrast: 4.5:1 for text and 3:1 for brand marks.
- **Motion** — GSAP for the stack, orbits and section titles; `motion` for
  reveals; Lenis for smooth scrolling. Everything honours
  `prefers-reduced-motion`.
- **Fonts** — JetBrains Mono and Press Start 2P alongside Geist Sans. All three
  are served from this origin at runtime; Press Start 2P is fetched from Google
  Fonts once at build time by `next/font` and then self-hosted, so a build needs
  network access but a page view never does.

## Getting started

Package manager is [Bun](https://bun.sh); `bun.lock` is the committed lockfile.

```bash
bun install
```

The contact form sends over SMTP. Create `.env.local` with your provider's
settings (example uses Gmail with an App Password):

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=irvanadwifangga@gmail.com 
SMTP_PASS=your-gmail-app-password
CONTACT_RECIPIENT=irvanadwifangga@gmail.com
```

Without these variables the site still builds and runs; only the contact form
fails.

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

Always spell out `bun run <script>`. Bare `bun build` does **not** run the
`build` script — it invokes Bun's own bundler, which knows nothing about Next.js
and will fail or emit the wrong thing.

`package.json` lists `unrs-resolver` under `trustedDependencies`. Bun blocks
lifecycle scripts by default, and that package's `postinstall` selects the
native binding for ESLint's import resolver. On the platforms used here it is
belt-and-braces — Bun installs the matching `@unrs/resolver-binding-*` as an
optional dependency and lint passes without it, verified — but the entry keeps a
fresh install working anywhere the optional dependency is skipped instead.

## Project structure

```
app/(en)/               — English root: layout, page and social card, served at /
app/id/                 — Indonesian root: layout, page and social card, served at /id
app/global-not-found.tsx — the 404 page for every unmatched URL, in both languages
app/global-styles.ts    — global CSS and font imports shared by every root
app/actions/            — server actions (contact form delivery)
app/sitemap.ts          — sitemap.xml, both languages
app/robots.ts           — robots.txt
proxy.ts                — sends first-time visitors in Indonesia from / to /id
lib/i18n/               — locales, dictionaries, date formatting, metadata
components/             — shared UI
components/sections/    — one file per page section
lib/                    — site constants, content data, icon maps, snippets, hooks
```

Seven components under `components/` are vendored from
[React Bits](https://reactbits.dev) — `card-swap`, `click-spark`,
`decrypted-text`, `line-sidebar`, `orbit-images`, `shuffle`, `staggered-menu`. **Each one is modified**, and the
deviations from upstream are listed in a comment at the top of the file. Do not
replace them by copying fresh code from the site; several of the changes fix
real bugs.

## Editing content

| What | Where |
| --- | --- |
| Domain, name, location | `lib/site.ts` |
| Title, tagline, description and all UI copy, in both languages | `lib/i18n/dictionaries/en.ts`, `lib/i18n/dictionaries/id.ts` |
| Project cards & case studies (`{ en, id }` on every text field) | `lib/content.ts` |
| Side project, its figures & case studies | `lib/content.ts` (`sideProject`) |
| Side project screenshot (optional) | `public/project/yt-to-mp3.png` |
| Tech stack groups | `lib/tech-stack.tsx` |
| Per-project tech marks | `lib/tech-icons.tsx` |
| Hero code-editor snippets | `lib/code-snippets.ts` |
| Colour tokens for both themes | `app/globals.css` |

`lib/site.ts` is the single source for anything that names the site. Metadata,
canonical URL, sitemap, robots and the Open Graph image all read from it — the
domain is deliberately not written out anywhere else.

## Languages

The site is English at `/` and Indonesian at `/id`. Both are static pages built
from the same components (`components/home.tsx`) with a `locale` prop.
`app/(en)` and `app/id` are separate root layouts, so each page ships its own
`<html lang>`, canonical URL, `hreflang` links and social card.

- **UI copy** lives in `lib/i18n/dictionaries/en.ts` and `id.ts`.
  - `id.ts` is typed against the English file, so a missing key fails `tsc`.
  - `bun run test` fails on an untranslated value, unless that value is listed in `lib/i18n/same-in-both.ts`.
- **Project, experience and case-study text** lives in `lib/content.ts`, with `{ en, id }` on each text field. Dates are `{ start, end }` values, formatted per language.
- **Client components never import a dictionary.** They receive their strings as props, which keeps both languages out of the JavaScript bundle.
- **`proxy.ts` runs for `/` only.**
  - A `lang` cookie, set by the header language button, wins.
  - Crawlers and link previews get English.
  - Otherwise, a visitor whose Vercel IP country is `ID` is redirected to `/id`.
  - `/id` itself is never redirected.
- **`app/global-not-found.tsx`** answers every unmatched URL with a 404.
  - It contains both languages and shows Indonesian for paths under `/id/`, decided before first paint.
  - It needs `experimental.globalNotFound` in `next.config.ts`; recheck it when upgrading Next.

After changing copy:

```bash
bun run test
bun run build
bun run check:i18n
```

`check:i18n` fails if English copy appears on the built Indonesian page.

## Theming

Light and dark are two token blocks in `app/globals.css`. `:root` holds dark,
which is also what renders without JavaScript, and `:root[data-theme="light"]`
overrides it. An inline script from `lib/theme.ts` sets `data-theme` on
`<html>` before first paint, from the visitor's stored choice or else their OS
setting. Choosing the theme the OS already asks for clears the stored choice,
so the site goes back to following the system.

Rules that keep the two themes from drifting apart:

- Use tokens (`bg-surface`, `text-muted`, `shadow-shadow/40`, …), never colour
  literals. `bun run check:colors` fails on a literal outside its allowlist.
- For a one-off per-theme value, use the `light:` or `dark:` variant.
- Anything painted outside CSS — a canvas, WebGL, a colour GSAP tweens — reads
  resolved values with `useThemeColors` from `lib/use-theme.ts`, which re-reads
  them on every theme change.
- A brand mark whose artwork fails on one theme gets a `ThemePair` in
  `lib/tech-icons.tsx`.

To prove both themes after a change:

```bash
bun run test
bun run check:colors
bun run build
bun run start -p 3300
bun run audit:theme
```

The audit drives Edge headless (set `BROWSER_PATH` for another Chromium
browser) through both themes at 1440, 1024 and 390px wide, on `/` and `/id`,
plus the 404 page in both languages. It checks the
contrast of every visible text element and tech mark, exercises the toggle,
and writes a screenshot of every section to `.theme-audit/`. Text drawn over a
canvas or image, such as the hero, cannot be judged from the DOM, so it is
listed for manual review in `.theme-audit/report.json` rather than passed.

## Keeping icons off the client

Brand marks come from `@thesvg/react`, which stores every variant of an icon in
one object literal and selects between them at runtime:

```js
const _variants = { default: {...}, mono: {...}, light: {...}, wordmark: {...} };
const _v = _variants[variant] || _variants.default;
```

A bundler cannot tree-shake that, so importing a single mark pulls in all of its
variants — the React mark alone is 75 KB. Importing them into a **client**
component put 323 KB of unused path data into the first-load bundle.

So the marks are rendered in server components and passed down as already-built
nodes:

- `components/orbit-mark.tsx` → `components/tech-orbit.tsx`
- `components/sections/hero.tsx` → `components/code-editor.tsx`
- `components/sections/currently-building.tsx` → `…-view.tsx`

Adding `import { Something } from "@thesvg/react"` to any file marked
`"use client"` undoes this and costs roughly 90 KB gzip. Render it in the server
parent and pass it as a prop instead.

## Build

```bash
bun run build
bun run start
```

Every route prerenders as static content, including the sitemap, robots.txt and
the Open Graph image.
