# irfana.tech

The portfolio of Irfana Dwi Fangga, fullstack developer in Jakarta, in English
at `/` and Indonesian at `/id`. Built with Next.js 16 (App Router), TypeScript,
Tailwind CSS v4 and Motion.

- **Home page**: one full-screen panel in its own colour for each product, then
  experience, tech stack and contact.
- **Case studies**: a page for each technical story, at `/work/<slug>` and
  `/id/work/<slug>`. One of them has an order you can send payment
  notifications to.
- **Light and dark**: follows the system until the visitor picks one.
- **Contact form**: sends mail through a server action, with Cloudflare
  Turnstile against spam.

## Getting started

The package manager is [Bun](https://bun.sh).

```bash
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

Always write `bun run build`. Bare `bun build` starts Bun's own bundler, which
knows nothing about Next.js.

### Contact form settings

The site builds and runs without these; only the contact form needs them. Copy
`.env.example` to `.env.local` and fill it in:

| Variable | What it is |
| --- | --- |
| `SMTP_HOST`, `SMTP_PORT` | The mail server, for example `smtp.gmail.com` and `465` |
| `SMTP_USER`, `SMTP_PASS` | Its login. Gmail needs an app password here |
| `CONTACT_RECIPIENT` | Where the messages go |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | The public key of the Turnstile widget |
| `TURNSTILE_SECRET_KEY` | Its secret key |

For development and for Vercel previews, use Cloudflare's
[test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/),
which let everyone through. The live site refuses them. It needs the keys of a
widget that lists `irfana.tech` as a hostname.

`NEXT_PUBLIC_TURNSTILE_SITE_KEY` is built into the JavaScript, so a new value
takes effect with the next build.

## Structure

```
app/(en)/                 English pages: home, case studies, social cards
app/id/                   The same in Indonesian
app/global-not-found.tsx  The 404 page, in both languages
app/actions/              The server action behind the contact form
app/globals.css           Colours, type, the product panels and the opening
assets/fonts/             The font file the social cards are drawn with
components/               Shared parts of the pages
components/sections/      The sections of the home page
lib/                      Content, texts, and logic without a UI
proxy.ts                  Sends first-time visitors in Indonesia from / to /id
scripts/                  The checks listed below
tests/                    Unit tests, run by Node
```

## Editing content

| What | Where |
| --- | --- |
| Products, case studies and experience | `lib/content.ts` |
| Tech stack | `lib/tech-stack.ts` |
| Buttons, labels, messages, page titles and descriptions | `lib/i18n/dictionaries/en.ts` and `id.ts` |
| Domain, name, location, profile links | `lib/site.ts` |
| Product pictures | `public/project/`, as WebP |
| Colours | `app/globals.css`, and `lib/tones.ts` for the social cards |
| Icon | `app/icon.svg`. `app/favicon.ico`, `app/apple-icon.png` and `public/icon-*.png` are pictures of it, so draw them again after a change |

Structured data, the sitemap, metadata and social cards are built from these
files, so they need no edits of their own.

**A new case study** is one entry in `caseStudies` in `lib/content.ts`. Its
pages, links, social cards and sitemap entries follow from that.

**A new product** is an entry in `projects`, a `ProjectId`, a `[data-tone]`
block in `app/globals.css`, and the same colours in `lib/tones.ts` and
`tests/tokens.test.mjs`. The tests fail while one of them is missing, or when the
text is too hard to read on its colour. Run `audit:layout` afterwards: a panel
with too much text no longer fits on one screen.

## Languages

`app/(en)` and `app/id` are separate root layouts, so each page has its own
`<html lang>`, canonical address and `hreflang` links. Both use the same
components, with a `locale` prop.

- Text in `lib/content.ts` is written as `{ en, id }`. Dates are values, and are
  formatted per language.
- `id.ts` has the type of `en.ts`, so a missing text fails the build. A text
  that is the same in both languages fails the tests, unless
  `lib/i18n/same-in-both.ts` lists it.
- Client components get their texts as props and never import a dictionary, so
  neither language ends up in the JavaScript.
- `proxy.ts` runs for `/` only. The cookie from the language button wins;
  crawlers and link previews get English; anyone else in Indonesia is sent to
  `/id`.
- The 404 page depends on `experimental.globalNotFound` in `next.config.ts`.
  Check it when you upgrade Next.js.

## Colours and themes

A block with `data-tone` sets its own background, text and muted colour. Buttons,
links and focus rings use whatever the block around them has, so they need no
variants. The products look the same in both themes; the page itself is light or
dark.

A small script in `<head>` sets `data-theme` on `<html>` before the first paint.
Choosing the theme the system already has forgets the choice, so the site follows
the system again.

Use the colour names (`bg-background`, `text-muted`), never a colour value.
`bun run check:colors` fails on a value outside the few files that need one.

## Movement

What the visitor moves changes shape: titles widen into their place while the home
page scrolls. Archivo has an axis for its width, so the letters themselves change.
What moves by itself only slides, because letters that stretch on their own look
odd.

| What | Where |
| --- | --- |
| The first product, marked with `data-opens`, which comes up when the page opens | `app/globals.css` |
| The menu, a drawer that comes in from the right | `app/globals.css` |
| The products, which slide over the hero and each other, and titles marked with `data-arrives` | `components/scroll-motion.tsx` |
| The payment notifications in the case study | `components/payment-simulation.tsx` |

The last two use [Motion](https://motion.dev). All of it plays towards the page as
it looks without any movement. That is also what visitors get who prefer less
motion, or whose browser runs no JavaScript.

## Spam check

Turnstile loads when a visitor first uses the form, so nobody who only reads the
page contacts Cloudflare. It is also the only other host that the content
security policy in `next.config.ts` allows. Anything new from another host has to
be added there, or the browser blocks it.

## Checks

```bash
bun run test
bun run lint
bun run check:colors
bun run build
bun run check:i18n
```

`check:i18n` reads the built Indonesian pages and fails if English is left on
them.

The next three open the built site in a real browser. Keep a server running in
another terminal, and start it again after every build:

```bash
bun run start -p 3300
```

| Command | What it does |
| --- | --- |
| `bun run audit:layout` | At window sizes from a small phone to a large screen: nothing scrolls sideways, every product fits its panel, the menu fits, and its links, the Tab key, Back and the button to the top end up in the right place. What moves arrives, and stays still for visitors who prefer less motion. Also that no page loads anything from another host |
| `bun run audit:theme` | In both themes at three widths: the contrast of every text, the colours of the scrollbars, the theme button, and errors in the console. Puts a screenshot of every section in `.theme-audit/` |
| `bun run perf:probe` | Measures loading, scrolling and idle cost, writes `.perf/report.json`, and fails when a first visit costs more than the limits at the top of the script. Run it on its own |

They use Microsoft Edge. Set `BROWSER_PATH` for another Chromium browser.
