// Browser audit for the light and dark themes.
//
// On the home page, two case studies and the 404 page, in both themes and
// languages and at three widths, it checks the contrast of every text, the
// colours of the scrollbars, and that the console stays empty. It also checks
// that the theme button does what it should, and takes a screenshot of every
// section to look at.
//
// Usage: bun run build && bun run start -p 3300    (second terminal)
//        bun run audit:theme [baseUrl]
// Output: .theme-audit/report.json and .theme-audit/<theme>-<width>-<page>-<part>.png.
// Exits 1 on any failure.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { needServer } from "./lib/audited-server.mjs";
import { call, inWindows, launch, resize, sleep, visit } from "./lib/cdp.mjs";
import { composite, contrast } from "./lib/contrast.mjs";

const BASE = process.argv[2] ?? "http://localhost:3300";
const OUT = ".theme-audit";
const THEMES = ["dark", "light"];
const DESKTOP = { width: 1440, height: 900 };
const SIZES = [
  DESKTOP,
  { width: 768, height: 1024, mobile: true },
  { width: 390, height: 844, mobile: true }
];
const PAGES = [
  { name: "home-en", path: "/", home: true },
  { name: "home-id", path: "/id", home: true },
  // The one with the simulation, and one with white text on its colour.
  { name: "payments-en", path: "/work/seria-payments" },
  { name: "payroll-id", path: "/id/work/gm-workspace-payroll" },
  { name: "404-en", path: "/nope", missing: "en" },
  { name: "404-id", path: "/id/nope", missing: "id" }
];
const PARTS = ["seria", "seria-store", "seria-cms", "gm-workspace", "rstpos", "kaseto", "experience", "stack", "contact"];

const TEXT_MIN = 4.5;
const LARGE_TEXT_MIN = 3;

const MENU_BUTTON = "button[data-section-menu]";
const MENU = "nav[data-section-menu]";

/** More windows than this start to wait for each other. */
const WINDOWS = 6;

const report = { target: BASE, textsChecked: 0, screenshots: 0, contrast: [], behaviour: [], console: [] };
const check = (name, pass, detail) => report.behaviour.push({ name, pass: Boolean(pass), detail });

/* ------------------------------ In-page functions ------------------------------ */

/** The colour of the open menu where it begins, and that of the closing section, which it covers. */
function menuEdge(menu) {
  const { left } = document.querySelector(menu).getBoundingClientRect();
  const edge = document.elementFromPoint(left + 1, innerHeight / 2).closest("[data-tone]");
  return [edge, document.getElementById("contact")].map((el) => getComputedStyle(el).backgroundColor);
}

/** Every visible text in a part of the page, with its colour and what is behind it. */
function textsIn(selector) {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  const rgba = (css) => {
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = css;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const ancestors = (el) => {
    const chain = [];
    for (let node = el; node; node = node.parentElement) chain.push(node);
    return chain;
  };

  const texts = [];
  for (const el of document.querySelectorAll(`${selector} *`)) {
    const text = [...el.childNodes].filter((node) => node.nodeType === 3).map((node) => node.data).join("").trim();
    const box = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    // Left out: what is hidden, and what only screen readers get.
    if (!text || box.width <= 1 || box.height <= 1 || box.right <= 0 || style.visibility === "hidden") continue;

    const chain = ancestors(el);
    const opacity = chain.reduce((total, node) => total * Number(getComputedStyle(node).opacity), 1);
    const behind = [];
    for (const node of chain) {
      const colour = rgba(getComputedStyle(node).backgroundColor);
      if (colour[3] > 0) behind.push(colour);
      if (colour[3] >= 1) break;
    }
    const [r, g, b, a] = rgba(style.color);
    const size = parseFloat(style.fontSize);
    texts.push({
      text: text.slice(0, 60),
      tone: el.closest("[data-tone]")?.dataset.tone ?? "page",
      colour: [r, g, b, a * opacity],
      behind,
      large: size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700)
    });
  }
  return texts;
}

/** Every box that can scroll, the page itself first: the colours of its
    scrollbar, and those of the block it is in. */
function scrollbars() {
  const root = document.documentElement;
  // The page's scrollbar belongs to the root, its colours are on the body.
  const styleOf = (el) => getComputedStyle(el === root ? document.body : el);
  const seeThrough = "rgba(0, 0, 0, 0)";
  const paper = (el) => {
    const { backgroundColor } = styleOf(el);
    return backgroundColor === seeThrough ? paper(el.parentElement) : backgroundColor;
  };
  return [root, ...document.querySelectorAll("body *")]
    .filter((el) => el === root || /auto|scroll/.test(getComputedStyle(el).overflowY))
    .map((el) => ({
      name: el.localName,
      bar: getComputedStyle(el).scrollbarColor.replace(seeThrough, paper(el)),
      block: `${styleOf(el).color} ${paper(el)}`
    }));
}

/** Waits for the pictures on the screen. */
function picturesShown() {
  const shown = [...document.images].filter((image) => {
    const box = image.getBoundingClientRect();
    return box.bottom > 0 && box.top < innerHeight;
  });
  return Promise.all(shown.map((image) => image.decode().catch(() => {}))).then(() => true);
}

/* ----------------------------------- Checks ----------------------------------- */

async function auditTexts(page, where, selector) {
  const texts = await page.evaluate(call(textsIn, selector));
  if (texts.length === 0) check(`${where}: there is text in ${selector}`, false);
  for (const { text, tone, colour, behind, large } of texts) {
    // What shows where nothing is opaque is the browser's own white.
    const background = behind.reduceRight((below, layer) => composite(layer, below), [255, 255, 255, 1]);
    const ratio = contrast(composite(colour, background), background);
    const required = large ? LARGE_TEXT_MIN : TEXT_MIN;
    report.textsChecked++;
    if (ratio < required) report.contrast.push({ where, tone, text, ratio: Number(ratio.toFixed(2)), required });
  }
}

async function auditScrollbars(page, where) {
  for (const { name, bar, block } of await page.evaluate(call(scrollbars))) {
    check(`${where}: the scrollbar of <${name}> has the colours of its block`, bar === block, { bar, block });
  }
}

async function shoot(page, name, options = {}) {
  await page.evaluate(call(picturesShown));
  const { data } = await page.send("Page.captureScreenshot", { format: "png", ...options });
  writeFileSync(join(OUT, `${name}.png`), Buffer.from(data, "base64"));
  report.screenshots++;
}

/** The home page: every section on its own screen, then the open menu. */
async function shootHome(page, where) {
  await shoot(page, `${where}-top`);
  for (const id of PARTS) {
    await page.evaluate(`document.getElementById("${id}").scrollIntoView({ behavior: "instant" })`);
    await sleep(300); // the menu button slides in, and changes colour
    await shoot(page, `${where}-${id}`);
  }
  await page.evaluate(`document.querySelector("${MENU_BUTTON}").click()`);
  await sleep(1500); // the menu slides in, and its names after it
  await auditTexts(page, `${where}, menu`, MENU);
  const [edge, behind] = await page.evaluate(call(menuEdge, MENU));
  check(`${where}: the menu stands out from what it covers`, edge !== behind, edge);
  await shoot(page, `${where}-menu`);
}

async function shootWhole(page, where) {
  const { cssContentSize } = await page.send("Page.getLayoutMetrics");
  const clip = { x: 0, y: 0, width: cssContentSize.width, height: cssContentSize.height, scale: 1 };
  await shoot(page, where, { captureBeyondViewport: true, clip });
}

async function auditPage(page, theme, size, { name, path, home, missing }) {
  const where = `${theme}-${size.width}-${name}`;
  await resize(page, size);
  await setSystem(page, theme);
  await visit(page, new URL(path, BASE).href);

  const state = await page.evaluate(`({
    theme: document.documentElement.dataset.theme ?? null,
    lang: document.documentElement.lang,
    languagesShown: [...document.querySelectorAll("[data-locale]")]
      .filter((el) => getComputedStyle(el).display !== "none")
      .map((el) => el.dataset.locale)
      .join()
  })`);
  check(`${where}: it follows the system's theme`, state.theme === theme, state);
  // The 404 page holds both languages and shows the one of its address.
  if (missing) check(`${where}: it shows its own language`, state.lang === missing && state.languagesShown === missing, state);

  await auditTexts(page, where, "body");
  await auditScrollbars(page, where);
  if (home) await shootHome(page, where);
  else await shootWhole(page, where);
}

const setSystem = (page, theme, motion = "no-preference") =>
  page.send("Emulation.setEmulatedMedia", {
    features: [
      { name: "prefers-color-scheme", value: theme },
      { name: "prefers-reduced-motion", value: motion }
    ]
  });

/** What the theme button does, stores and animates. */
async function auditButton(page) {
  const home = new URL("/", BASE).href;
  const theme = () => page.evaluate("document.documentElement.dataset.theme ?? null");
  const stored = () => page.evaluate("localStorage.getItem('theme')");
  const click = () => page.evaluate(`document.querySelector("[data-theme-toggle]").click()`);

  await resize(page, DESKTOP);
  await setSystem(page, "dark");
  await visit(page, home);
  check("no stored choice follows a dark system", (await theme()) === "dark", await theme());
  const label = await page.evaluate(`document.querySelector("[data-theme-toggle]").getAttribute("aria-label")`);
  check("the button offers the light theme", label === "Switch to light theme", label);

  const swap = await page.evaluate(`new Promise((resolve) => {
    const running = (el) => getComputedStyle(el).transitionDuration.split(",").some((d) => parseFloat(d) > 0);
    const moving = [...document.querySelectorAll("body *")].filter(running);
    new MutationObserver((_, observer) => {
      observer.disconnect();
      resolve({
        sampled: moving.length,
        marker: document.documentElement.hasAttribute("data-theme-switching"),
        stillRunning: moving.filter(running).length
      });
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    document.querySelector("[data-theme-toggle]").click();
  })`);
  check("transitions are off on the swap frame", swap.sampled > 0 && swap.marker && swap.stillRunning === 0, swap);

  const settled = await page.evaluate(`new Promise((resolve) => {
    const report = (framesRan) => resolve({
      framesRan,
      marker: document.documentElement.hasAttribute("data-theme-switching")
    });
    const timer = setTimeout(() => report(false), 2000);
    requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => {
      clearTimeout(timer);
      report(true);
    })));
  })`);
  check("the marker is removed once frames have painted", settled.framesRan && !settled.marker, settled);

  const away = { theme: await theme(), stored: await stored() };
  check("switching away from a dark system stores light", away.theme === "light" && away.stored === "light", away);

  await visit(page, home);
  check("the stored choice survives a reload", (await theme()) === "light", await theme());

  await click();
  await sleep(200);
  const back = { theme: await theme(), stored: await stored() };
  check("switching back to the system's theme forgets the choice", back.theme === "dark" && back.stored === null, back);

  await setSystem(page, "light");
  await sleep(400);
  check("with no stored choice, a change of the system applies live", (await theme()) === "light", await theme());

  // A click grows the new theme out of the button as a view transition, so the
  // animation runs on ::view-transition-new(root), centred on the button.
  const reveal = await page.evaluate(`new Promise((resolve) => {
    const button = document.querySelector("[data-theme-toggle]");
    const box = button.getBoundingClientRect();
    const centre = [box.left + box.width / 2, box.top + box.height / 2];
    new MutationObserver((_, observer) => {
      observer.disconnect();
      requestAnimationFrame(() => {
        const animation = document.getAnimations().find((a) => a.effect?.pseudoElement === "::view-transition-new(root)");
        const first = animation?.effect.getKeyframes()[0]?.clipPath ?? null;
        const at = first?.split(" at ")[1]?.split("px").map(parseFloat);
        resolve({ first, offByPx: at ? Math.hypot(at[0] - centre[0], at[1] - centre[1]) : null });
      });
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    button.click();
  })`);
  check("a click reveals the new theme as a circle from the button", reveal.offByPx !== null && reveal.offByPx < 1, reveal);
  await sleep(800);
  check("the theme is applied once the reveal ends", (await theme()) === "dark", await theme());

  await setSystem(page, "light", "reduce");
  const reduced = await page.evaluate(`(() => {
    document.querySelector("[data-theme-toggle]").click();
    return {
      theme: document.documentElement.dataset.theme,
      animations: document.getAnimations().filter((a) => a.effect?.pseudoElement?.startsWith("::view-transition")).length
    };
  })()`);
  check("with reduced motion the theme swaps at once", reduced.theme === "light" && reduced.animations === 0, reduced);
}

/* ------------------------------------ Main ------------------------------------ */

/** Collects what a page reports to the console. */
async function prepare(page) {
  const note = (type, text) => {
    // Vercel Web Analytics only answers on Vercel, and the 404 pages answer 404
    // on purpose. The browser logs both as failed downloads.
    if (/_vercel\/insights|\/nope$/.test(text)) return;
    report.console.push({ type, text: text.slice(0, 300) });
  };
  page.on("Runtime.consoleAPICalled", ({ type, args }) => {
    const text = args.map((arg) => arg.value ?? arg.description ?? "").join(" ");
    if (type === "error" || type === "warning") note(type, text);
  });
  page.on("Runtime.exceptionThrown", ({ exceptionDetails }) => {
    note("exception", String(exceptionDetails.exception?.description ?? exceptionDetails.text));
  });
  page.on("Log.entryAdded", ({ entry }) => {
    if (entry.level === "error") note(`log:${entry.source}`, `${entry.text} ${entry.url ?? ""}`);
  });
  await page.send("Runtime.enable");
  await page.send("Log.enable");
}

function print(title, rows, format) {
  console.log(`${title}: ${rows.length}`);
  for (const row of rows.slice(0, 30)) console.log(`  ${format(row)}`);
  if (rows.length > 30) console.log(`  … ${rows.length - 30} more in ${OUT}/report.json`);
}

async function main() {
  await needServer(BASE);
  mkdirSync(OUT, { recursive: true });
  // The home pages take longest, so they go first.
  const jobs = PAGES.flatMap((target) =>
    THEMES.flatMap((theme) => SIZES.map((size) => (page) => auditPage(page, theme, size, target)))
  );

  const browser = await launch("theme-audit-");
  try {
    await inWindows(browser, WINDOWS, [...jobs.slice(0, 12), auditButton, ...jobs.slice(12)], prepare);
  } finally {
    await browser.close();
  }
  writeFileSync(join(OUT, "report.json"), JSON.stringify(report, null, 2));

  const failed = report.behaviour.filter((row) => !row.pass);
  console.log(`audit:theme: ${report.textsChecked} texts, ${report.behaviour.length} other checks, ${report.screenshots} screenshots in ${OUT}/`);
  print("contrast failures", report.contrast, (row) => `${row.where} [${row.tone}] ${row.ratio} < ${row.required}  "${row.text}"`);
  print("behaviour failures", failed, (row) => `${row.name}  ${JSON.stringify(row.detail)}`);
  print("console messages", report.console, (row) => `${row.type}  ${row.text}`);
  if (report.contrast.length || failed.length || report.console.length) process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
