// Checks in a real browser what the unit tests cannot see. On the home pages:
// that the text of every product panel fits its screen, that every address
// opens at its own panel, that Back returns to it, and that the keyboard never
// lands on something another panel is covering. On every page in the sitemap:
// its language, title, address and width, and that it loads nothing from
// anywhere else.
//
// Usage: bun run build && bun run start -p 3300    (second terminal)
//        bun run audit:layout [baseUrl]
// Exits 1 on any failure. It changes nothing, and no message is ever sent.
import { caseStudies } from "../lib/content.ts";
import { call, inWindows, launch, resize, sleep, visit } from "./lib/cdp.mjs";

const BASE = process.argv[2] ?? "http://localhost:3300";
const HOMES = ["/", "/id"];
const PRODUCTS = ["seria", "seria-store", "gm-workspace", "rstpos", "kaseto"];
const SECTIONS = ["experience", "stack", "contact"];

/** Chrome notes how far a page is scrolled about a second after it stopped, and Back returns to that. */
const SCROLL_SAVED_MS = 1200;

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844, mobile: true };
const SIZES = [
  { width: 1920, height: 1080 },
  DESKTOP,
  // Two common laptops, less the browser's own bars.
  { width: 1366, height: 641 },
  { width: 1280, height: 593 },
  { width: 1024, height: 768 },
  { width: 901, height: 700 },
  { width: 768, height: 1024, mobile: true },
  PHONE,
  // The same phone with Safari's bars showing, then smaller ones.
  { width: 390, height: 664, mobile: true },
  { width: 360, height: 640, mobile: true },
  { width: 360, height: 560, mobile: true },
  { width: 320, height: 568, mobile: true },
  // A phone on its side, and a desktop page zoomed to 200%.
  { width: 844, height: 390, mobile: true },
  { width: 720, height: 450 }
];

/** More windows than this start to wait for each other. */
const WINDOWS = 6;

const failures = [];
let checks = 0;
function check(what, problems) {
  checks++;
  const found = [problems].flat().filter(Boolean);
  if (found.length) failures.push(...found.map((problem) => `${what}: ${problem}`));
}

/* ------------------------------ Driving the page ------------------------------ */

/** Other hosts that each page has asked for something since it was opened. */
const outside = new WeakMap();

async function open(page, path) {
  outside.set(page, new Set());
  await visit(page, new URL(path, BASE).href);
}

/** Waits until the page has stopped scrolling, and says where. */
const stillness = (page) => page.evaluate(call(scrollEnd));

async function press(page, key, modifiers = 0) {
  const code = { Tab: 9, Escape: 27 }[key];
  const event = { key, code: key, windowsVirtualKeyCode: code, modifiers };
  await page.send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...event });
  await page.send("Input.dispatchKeyEvent", { type: "keyUp", ...event });
}

/** Clicks the middle of the first match, the way a visitor would. */
async function click(page, selector) {
  const point = await page.evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    const box = el && el.getClientRects()[0];
    return box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : null;
  })()`);
  if (!point) throw new Error(`nothing to click at ${selector}`);
  const event = { ...point, button: "left", clickCount: 1 };
  await page.send("Input.dispatchMouseEvent", { type: "mousePressed", ...event });
  await page.send("Input.dispatchMouseEvent", { type: "mouseReleased", ...event });
}

/* ------------------------------ In-page functions ------------------------------ */

function scrollEnd() {
  return new Promise((resolve) => {
    let last = scrollY;
    let still = 0;
    const look = () => {
      still = scrollY === last ? still + 1 : 0;
      last = scrollY;
      if (still < 10) requestAnimationFrame(look);
      else resolve(last);
    };
    requestAnimationFrame(look);
  });
}

function sidewaysProblem() {
  const { scrollWidth } = document.documentElement;
  return scrollWidth > innerWidth ? `the page is ${scrollWidth}px wide in a ${innerWidth}px window` : null;
}

function documentProblems(address, locale) {
  const problems = [];
  const { lang } = document.documentElement;
  if (lang !== locale) problems.push(`its language is ${lang}`);
  const titles = document.querySelectorAll("h1").length;
  if (titles !== 1) problems.push(`it has ${titles} main headings`);
  if (document.querySelectorAll("main").length !== 1) problems.push("it does not have one <main>");
  const canonical = document.querySelector('link[rel="canonical"]')?.href;
  if (canonical !== new URL(address).href) problems.push(`its canonical address is ${canonical}`);
  const other = locale === "en" ? location.pathname.replace(/^\/?/, "/id/").replace(/\/$/, "") : location.pathname.slice(3) || "/";
  const toggle = document.querySelector("[data-language-toggle]")?.getAttribute("href");
  if (toggle !== other) problems.push(`its language link leads to ${toggle} instead of ${other}`);
  const description = document.querySelector('meta[name="description"]')?.content ?? "";
  if (description.length < 70) problems.push("its description is missing or short");
  if (!document.querySelector('meta[property="og:image"]')) problems.push("it has no social card");
  if (!document.querySelector('script[type="application/ld+json"]')) problems.push("it has no structured data");
  return problems;
}

function panelProblems() {
  const problems = [];
  const panels = [...document.querySelectorAll("[data-panel]")];
  if (panels.length !== 5) problems.push(`${panels.length} panels instead of 5`);
  for (const panel of panels) {
    const name = panel.dataset.tone;
    const box = panel.getBoundingClientRect();
    const picture = panel.querySelector("img").getBoundingClientRect();
    const info = panel.querySelector("[data-panel-info]");
    for (const el of [panel.querySelector("h2"), ...info.querySelectorAll("p, a")]) {
      const text = `"${el.textContent.trim().slice(0, 40)}"`;
      const area = el.getBoundingClientRect();
      if (area.bottom > box.bottom + 1) problems.push(`${name}: ${text} ends ${Math.round(area.bottom - box.bottom)}px below its panel`);
      if (area.right > box.right + 1) problems.push(`${name}: ${text} runs past the right edge`);
      if (
        area.left < picture.right - 1 && area.right > picture.left + 1 &&
        area.top < picture.bottom - 1 && area.bottom > picture.top + 1
      ) {
        problems.push(`${name}: the picture covers ${text}`);
      }
    }
    const shown = Math.min(picture.bottom, box.bottom) - Math.max(picture.top, box.top);
    if (shown < box.height * 0.2) {
      problems.push(`${name}: only ${Math.round(shown)}px of ${Math.round(box.height)}px is left for the picture`);
    }
  }
  return problems;
}

/** Which product's panel is under the top edge of the window. */
function panelAtTop() {
  const el = document.elementFromPoint(innerWidth / 2, 6);
  return el?.closest("[data-panel]")?.dataset.tone ?? null;
}

/** The closing section is black in both themes, and the menu button must stand out on it. */
function buttonProblem() {
  const colorOf = (selector) => getComputedStyle(document.querySelector(selector)).backgroundColor;
  const button = colorOf("[data-section-menu][popovertarget]");
  return button === colorOf("#contact") ? `the menu button is ${button} on a section of the same colour` : null;
}

function landingProblem(id) {
  const target = document.getElementById(id);
  if (!target) return `there is no #${id}`;
  const top = Math.round(target.getBoundingClientRect().top);
  const atEnd = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1;
  return Math.abs(top) > 2 && !(atEnd && top >= 0) ? `it is ${top}px from the top edge` : null;
}

function focusProblem() {
  const el = document.activeElement;
  if (!el || el === document.body) return { done: true };
  const name = `${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute("aria-label") || el.id).trim().slice(0, 40)}"`;
  const box = el.getClientRects()[0];
  if (!box) return { name, problem: `${name} has no size` };
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return { name, problem: `${name} is outside the window` };
  const top = document.elementFromPoint(x, y);
  if (top && (el.contains(top) || top.contains(el))) return { name };
  return { name, problem: `${name} is covered by ${top?.closest("[data-panel]")?.dataset.tone ?? top?.tagName}` };
}

/* ----------------------------------- Checks ----------------------------------- */

/** One page of the sitemap, by its full address on the live site. */
async function auditPage(page, address) {
  const { pathname } = new URL(address);
  const locale = pathname === "/id" || pathname.startsWith("/id/") ? "id" : "en";
  await resize(page, DESKTOP);
  await open(page, pathname);
  check(pathname, await page.evaluate(call(documentProblems, address, locale)));
  for (const size of SIZES) {
    const where = `${pathname} at ${size.width}x${size.height}`;
    await resize(page, size);
    await sleep(100);
    check(`${where}, sideways scroll`, await page.evaluate(call(sidewaysProblem)));
    if (HOMES.includes(pathname)) check(`${where}, panel text fits`, await page.evaluate(call(panelProblems)));
  }
  await page.evaluate("scrollTo({ top: document.body.scrollHeight, behavior: 'instant' })");
  await sleep(200);
  check(pathname, [...outside.get(page)].map((host) => `it loads something from ${host}`));
}

async function auditSimulation(page, path) {
  const numbers = `[...document.querySelectorAll("[data-simulation] b")].map((el) => el.textContent).join(" and ")`;
  const tops = `[...document.querySelectorAll("[data-simulation] b")].map((el) => Math.round(el.getBoundingClientRect().top))`;
  await resize(page, PHONE);
  await open(page, path);
  for (const size of SIZES) {
    await resize(page, size);
    const [received, given] = await page.evaluate(tops);
    check(`${path} at ${size.width}x${size.height}, simulation`, received !== given && "its two numbers are not level");
  }
  await resize(page, PHONE);
  const steps = [
    [null, "3 and 1"],
    [1, "4 and 1"], // the same payment again
    [2, "5 and 1"], // a fake one
    [3, "0 and 0"], // a new order
    [2, "1 and 0"],
    [1, "2 and 1"]
  ];
  for (const [button, expected] of steps) {
    if (button) {
      const selector = `[data-simulation] button:nth-of-type(${button})`;
      await page.evaluate(`document.querySelector(${JSON.stringify(selector)})?.scrollIntoView({ block: "center", behavior: "instant" })`);
      await click(page, selector);
      await sleep(100);
    }
    const shown = await page.evaluate(numbers);
    check(`${path}, simulation`, shown !== expected && `it shows "${shown}" instead of "${expected}"`);
  }
}

/** Addresses that are not pages: where they lead, or that they say so. */
async function auditOtherAddresses() {
  const ask = (path) => fetch(new URL(path, BASE), { redirect: "manual", headers: { cookie: "lang=en" } });
  for (const [path, target] of [["/work", "/#projects"], ["/id/work", "/id#projects"]]) {
    const response = await ask(path);
    check(path, response.headers.get("location") !== target && `it answers ${response.status} and leads to ${response.headers.get("location")}`);
  }
  for (const path of ["/work/nope", "/id/work/nope", "/work/seria-payments/more", "/nope"]) {
    const response = await ask(path);
    const ours = (await response.text()).includes('data-locale="id"');
    check(path, (response.status !== 404 || !ours) && `it answers ${response.status}${ours ? "" : " without our own page"}`);
  }
}

async function auditAddresses(page, path, size) {
  await resize(page, size);
  const where = `${path} at ${size.width}px`;
  for (const id of ["projects", ...PRODUCTS, ...SECTIONS]) {
    await open(page, `${path}#${id}`);
    await stillness(page);
    check(`${where}, #${id}`, await page.evaluate(call(landingProblem, id)));
    const expected = id === "projects" ? PRODUCTS[0] : id;
    if (!SECTIONS.includes(id)) {
      const top = await page.evaluate(call(panelAtTop));
      check(`${where}, #${id}`, top !== expected && `${top ?? "no panel"} is on top instead of ${expected}`);
    }
  }
}

async function auditMenu(page, path, size) {
  await resize(page, size);
  await open(page, path);
  const where = `${path} at ${size.width}px, menu`;
  const button = "[data-section-menu][popovertarget]";
  const isOpen = `Boolean(document.querySelector("[data-section-menu]:popover-open"))`;
  const visible = `getComputedStyle(document.querySelector('${button}')).visibility === "visible"`;

  if (!(await page.evaluate(`Boolean(document.querySelector('${button}'))`))) return check(where, "there is no menu button");
  check(where, (await page.evaluate(visible)) && "the button shows while the header is still there");
  await page.evaluate(`document.documentElement.dataset.theme = "light"`);
  await page.evaluate(`document.getElementById("contact").scrollIntoView({ behavior: "instant" })`);
  await sleep(500);
  check(`${where}, straight to the end`, await page.evaluate(call(buttonProblem)));
  await page.evaluate(`scrollTo({ top: innerHeight * 1.5, behavior: "instant" })`);
  await sleep(500);
  check(where, !(await page.evaluate(visible)) && "the button does not appear after scrolling");

  await click(page, button);
  await sleep(200);
  check(where, !(await page.evaluate(isOpen)) && "it does not open");
  await press(page, "Escape");
  await sleep(200);
  check(where, (await page.evaluate(isOpen)) && "Escape does not close it");

  for (const id of [...PRODUCTS, ...SECTIONS]) {
    await click(page, button);
    await sleep(150);
    await click(page, `[data-section-menu] a[href="#${id}"]`);
    await stillness(page);
    check(`${where}, ${id}`, (await page.evaluate(isOpen)) && "it stays open after a choice");
    check(`${where}, ${id}`, await page.evaluate(call(landingProblem, id)));
    if (PRODUCTS.includes(id)) {
      const top = await page.evaluate(call(panelAtTop));
      check(`${where}, ${id}`, top !== id && `it leads to ${top}`);
    }
  }
}

async function auditKeyboard(page, path, size, backwards) {
  await resize(page, size);
  await open(page, path);
  const where = `${path} at ${size.width}px, ${backwards ? "Shift+Tab" : "Tab"}`;
  let first;
  let seen = 0;
  for (; seen < 80; seen++) {
    await press(page, "Tab", backwards ? 8 : 0);
    await stillness(page);
    let result = await page.evaluate(call(focusProblem));
    if (result.problem) {
      // The menu button may still be sliding away from the header.
      await sleep(300);
      result = await page.evaluate(call(focusProblem));
    }
    if (result.done || result.name === first) break; // once around
    first ??= result.name;
    check(where, result.problem);
  }
  check(where, seen < 20 && `only ${seen} stops`);
}

async function auditBack(page, path, size) {
  await resize(page, size);
  for (const id of ["seria-store", "kaseto"]) {
    const where = `${path} at ${size.width}px, Back to ${id}`;
    await open(page, `${path}#${id}`);
    const before = await stillness(page);
    const link = `[data-panel][data-tone="${id}"] a[href*="/work/"]`;
    if (!(await page.evaluate(`Boolean(document.querySelector('${link}'))`))) {
      check(where, "the panel has no case study to open");
      continue;
    }
    await sleep(SCROLL_SAVED_MS);
    await click(page, link);
    for (let i = 0; i < 60 && !(await page.evaluate(`location.pathname.includes("/work/") && scrollY === 0`)); i++) await sleep(50);
    check(where, !(await page.evaluate(`location.pathname.includes("/work/")`)) && "the case study does not open");
    check(where, (await page.evaluate("scrollY")) !== 0 && "the case study does not open at its top");
    await page.evaluate("history.back()");
    await sleep(500);
    const after = await stillness(page);
    const top = await page.evaluate(call(panelAtTop));
    check(where, (top !== id || Math.abs(after - before) > 2) && `it returns to ${top ?? "no panel"}, ${after - before}px away`);
  }
}

async function prepare(page) {
  await page.send("Network.enable");
  // Tabbing through the form would otherwise load the spam check.
  await page.send("Network.setBlockedURLs", { urls: ["*challenges.cloudflare.com*"] });
  page.on("Network.requestWillBeSent", ({ request }) => {
    const { protocol, host } = new URL(request.url);
    if (protocol.startsWith("http") && host !== new URL(BASE).host) outside.get(page)?.add(host);
  });
}

async function main() {
  const sitemap = await (await fetch(new URL("/sitemap.xml", BASE))).text();
  const addresses = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const expected = HOMES.length * (1 + caseStudies.length);
  check("sitemap", addresses.length !== expected && `it lists ${addresses.length} pages instead of ${expected}`);

  const views = HOMES.flatMap((path) => [DESKTOP, PHONE].map((size) => [path, size]));
  // The longest first, so that no window is left with one at the end.
  const jobs = [
    ...[auditMenu, auditAddresses].flatMap((audit) => views.map((view) => (page) => audit(page, ...view))),
    ...[false, true].flatMap((backwards) => views.map((view) => (page) => auditKeyboard(page, ...view, backwards))),
    ...views.map((view) => (page) => auditBack(page, ...view)),
    ...addresses.map((address) => (page) => auditPage(page, address)),
    ...["/work/seria-payments", "/id/work/seria-payments"].map((path) => (page) => auditSimulation(page, path)),
    auditOtherAddresses
  ];

  const browser = await launch("layout-audit-");
  try {
    await inWindows(browser, WINDOWS, jobs, prepare);
  } finally {
    await browser.close();
  }

  if (failures.length) {
    for (const failure of failures.sort()) console.log(`FAIL  ${failure}`);
    console.log(`\naudit:layout: ${failures.length} failure(s) in ${checks} checks`);
    process.exit(1);
  }
  console.log(`audit:layout: ${checks} checks passed`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
