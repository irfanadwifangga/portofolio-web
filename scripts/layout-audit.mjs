// Checks in a real browser what the unit tests cannot see. On the home pages:
// that the text of every product panel fits its screen, that every address
// opens at its own panel, that Back returns to it, that the menu slides in and
// fits its screen, that the keyboard never lands on something another panel is
// covering, and that what moves ends up in its place, or does not move at all
// for visitors who prefer less motion. On every page in the sitemap: its
// language, title, address and width, and that it loads nothing from anywhere
// else.
//
// Usage: bun run build && bun run start -p 3300    (second terminal)
//        bun run audit:layout [baseUrl]
// Exits 1 on any failure. It changes nothing, and no message is ever sent.
import { caseStudies } from "../lib/content.ts";
import { needServer } from "./lib/audited-server.mjs";
import { call, inWindows, launch, resize, sleep, visit } from "./lib/cdp.mjs";

const BASE = process.argv[2] ?? "http://localhost:3300";
const HOMES = ["/", "/id"];
const PRODUCTS = ["seria", "seria-store", "seria-cms", "gm-workspace", "rstpos", "kaseto"];
const SECTIONS = ["experience", "stack", "contact"];
const MENU = "nav[data-section-menu]";
const MENU_BUTTON = "[data-section-menu][popovertarget]";

/** Chrome notes how far a page is scrolled about a second after it stopped, and Back returns to that. */
const SCROLL_SAVED_MS = 1200;
/** Tabbing through the form would otherwise load the spam check. */
const BLOCKED = ["*challenges.cloudflare.com*"];

const DESKTOP = { width: 1440, height: 900 };
const TABLET = { width: 768, height: 1024, mobile: true };
const PHONE = { width: 390, height: 844, mobile: true };
/** Too low to pin a panel, so they scroll like any other block. */
const PHONE_ON_ITS_SIDE = { width: 844, height: 390, mobile: true };
const SIZES = [
  { width: 1920, height: 1080 },
  DESKTOP,
  // Two common laptops, less the browser's own bars.
  { width: 1366, height: 641 },
  { width: 1280, height: 593 },
  // The first of them zoomed to 125%.
  { width: 1093, height: 513 },
  { width: 1024, height: 768 },
  { width: 901, height: 700 },
  TABLET,
  PHONE,
  // The same phone with Safari's bars showing, then smaller ones.
  { width: 390, height: 664, mobile: true },
  { width: 360, height: 640, mobile: true },
  { width: 360, height: 560, mobile: true },
  { width: 320, height: 568, mobile: true },
  PHONE_ON_ITS_SIDE,
  // A desktop page zoomed to 200%.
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
  const code = { Tab: 9, Escape: 27, " ": 32 }[key];
  const event = { key, code: key, windowsVirtualKeyCode: code, modifiers };
  await page.send("Input.dispatchKeyEvent", { type: "rawKeyDown", ...event });
  await page.send("Input.dispatchKeyEvent", { type: "keyUp", ...event });
}

/** The middle of the first match. */
async function middleOf(page, selector) {
  const point = await page.evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    const box = el && el.getClientRects()[0];
    return box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : null;
  })()`);
  if (!point) throw new Error(`nothing to point at for ${selector}`);
  return point;
}

const moveMouse = (page, point) => page.send("Input.dispatchMouseEvent", { type: "mouseMoved", ...point });

/** Clicks the middle of the first match, the way a visitor would. */
async function click(page, selector) {
  const event = { ...(await middleOf(page, selector)), button: "left", clickCount: 1 };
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

function panelProblems(count) {
  const problems = [];
  const panels = [...document.querySelectorAll("[data-panel]")];
  if (panels.length !== count) problems.push(`${panels.length} panels instead of ${count}`);
  const hero = document.querySelector("[data-hero]");
  const below = Math.round(scrollY + hero.getBoundingClientRect().bottom - innerHeight);
  if (getComputedStyle(hero).position === "sticky" && below > 0) problems.push(`${below}px of the opening can never be seen`);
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
function buttonProblem(selector) {
  const colorOf = (selector) => getComputedStyle(document.querySelector(selector)).backgroundColor;
  const button = colorOf(selector);
  return button === colorOf("#contact") ? `the menu button is ${button} on a section of the same colour` : null;
}

/** The menu button must not lie on the hero, so it waits until the first product is behind all of it. */
async function openingProblem(button) {
  const pill = document.querySelector(button);
  const first = document.querySelector("[data-panel]").previousElementSibling;
  scrollTo({ top: 0, behavior: "instant" });
  const end = first.getBoundingClientRect().top;
  for (let y = 0; y <= end; y += 24) {
    scrollTo({ top: y, behavior: "instant" });
    for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame);
    if (getComputedStyle(pill).visibility !== "visible") continue;
    const above = Math.round(first.getBoundingClientRect().top - pill.getBoundingClientRect().top);
    if (above > 0) return `the menu button still lies on the hero at ${y}px, with ${above}px of it`;
  }
  return null;
}

/** Notes from now on, frame by frame, how much of the menu's last colour is in the window, and where a name is. */
function recordMenu(menu) {
  const frames = [];
  window.menuFrames = frames;
  const last = [...document.querySelectorAll(`${menu} [data-tone]`)].at(-1);
  const row = document.querySelector(`${menu} li:nth-child(3)`);
  const link = row.querySelector("a");
  const name = document.createRange();
  name.selectNodeContents(link);
  const look = () => {
    if (window.menuFrames !== frames) return;
    const box = last.getClientRects()[0];
    const { left, width, top, height } = name.getBoundingClientRect();
    const middle = top + height / 2;
    frames.push({
      shown: box ? Math.max(0, Math.round(innerWidth - box.left)) : 0,
      width: Math.round(width),
      top: Math.round(top),
      astray: middle > row.getBoundingClientRect().bottom && link.contains(document.elementFromPoint(left + 4, middle))
    });
    requestAnimationFrame(look);
  };
  look();
}

/** The open menu: it fills the right side, and everything in it can be read and reached. */
function menuProblems(menu, button, products) {
  const problems = [];
  const nav = document.querySelector(menu);
  const box = nav.getBoundingClientRect();
  if (box.top > 0 || box.bottom < innerHeight || Math.round(box.right) !== document.documentElement.clientWidth) {
    problems.push("it does not fill the right side of the window");
  }
  const shown = [...nav.querySelectorAll("a, button")].filter((el) => el.getClientRects().length);
  const closing = shown.filter((el) => el.tagName === "BUTTON");
  if (closing.length !== 1) return [`it has ${closing.length} close buttons`];
  const [open, close] = [document.querySelector(button), closing[0]].map((el) => el.getBoundingClientRect());
  const off = Math.round(Math.hypot(open.right - close.right, open.top - close.top));
  if (off > 1) problems.push(`its close button lies ${off}px away from the menu button`);
  for (const id of products) {
    const row = nav.querySelector(`a[href="#${id}"]`);
    row.scrollIntoView({ block: "nearest", behavior: "instant" });
    const { top, height } = row.getBoundingClientRect();
    const colours = [box.left + 2, box.right - 2].map((x) => document.elementFromPoint(x, top + height / 2)?.closest("[data-tone]")?.dataset.tone);
    if (colours.some((colour) => colour !== id)) problems.push(`${id} lies on ${colours.join(" and ")} instead of its own colour`);
  }
  for (const el of shown) {
    el.scrollIntoView({ block: "nearest", behavior: "instant" });
    const name = `"${el.textContent.trim().slice(0, 40)}"`;
    const area = el.getBoundingClientRect();
    if (area.left < box.left || area.right > box.right || el.scrollWidth > el.clientWidth) problems.push(`${name} is too wide for it`);
    const text = document.createRange();
    text.selectNodeContents(el.firstChild);
    if (text.getClientRects().length > 1) problems.push(`${name} breaks into two lines`);
    const inSight = [area.top + 1, area.top + area.height / 2, area.bottom - 1].every((y) =>
      el.contains(document.elementFromPoint(area.left + area.width / 2, y))
    );
    if (!inSight) problems.push(`${name} is covered or out of reach`);
  }
  return problems;
}

/** How high an entry of the menu is, how wide its name, and whether it is underlined. */
function entrySize(menu, id) {
  const link = document.querySelector(`${menu} a[href="#${id}"]`);
  const text = document.createRange();
  text.selectNodeContents(link);
  return {
    height: link.getBoundingClientRect().height,
    name: text.getBoundingClientRect().width,
    underlined: getComputedStyle(link).textDecorationLine === "underline"
  };
}

/** Scrolls until a panel has come this far: 0 is where it starts, below the window or where the page opens, and 1 is its place. */
async function bringPanel(index, arrival) {
  const panels = document.querySelectorAll("[data-panel]");
  const panel = panels[index];
  const below = panels[index - 1] ?? document.querySelector("[data-hero]");
  const place = scrollY + panel.previousElementSibling.getBoundingClientRect().top;
  const start = Math.max(0, place - innerHeight);
  scrollTo({ top: start + (place - start) * arrival, behavior: "instant" });
  for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
  const { width, top, height } = below.getBoundingClientRect();
  return {
    stretch: parseFloat(getComputedStyle(panel.querySelector("h2")).fontStretch),
    picture: Math.round(panel.querySelector("picture").getBoundingClientRect().right - panel.getBoundingClientRect().right),
    below: Math.round((100 * width) / below.offsetWidth),
    middle: Math.round(top + height / 2)
  };
}

/** Scrolls until a section's heading is this far down the window, and says how wide its type is. */
async function headingStretch(id, place) {
  const heading = document.querySelector(`#${id} h2`);
  scrollTo({ top: scrollY + heading.getBoundingClientRect().top - innerHeight * place, behavior: "instant" });
  for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
  return parseFloat(getComputedStyle(heading).fontStretch);
}

/** The first panel comes up once: going to an address on the same page and Back must not start that again. */
async function replayProblem() {
  const panel = document.querySelector("[data-panel]");
  location.hash = "projects";
  for (let i = 0; i < 5; i++) await new Promise(requestAnimationFrame);
  history.back();
  let furthest = 0;
  for (let i = 0; i < 40; i++) {
    await new Promise(requestAnimationFrame);
    const below = panel.getBoundingClientRect().top - panel.previousElementSibling.getBoundingClientRect().top;
    furthest = Math.max(furthest, Math.round(below));
  }
  return furthest > 0 ? `the first panel comes up again after Back, from ${furthest}px below` : null;
}

/** Runs before the page does: the name and the first panel in every frame of the first two seconds. */
function recordOpening() {
  window.openingFrames = [];
  const look = () => {
    const name = document.querySelector("h1");
    const panel = document.querySelector("[data-panel]");
    if (name && panel?.querySelector("picture")) {
      const { fontStretch, opacity, visibility } = getComputedStyle(name);
      const { left, top } = name.getBoundingClientRect();
      const box = panel.getBoundingClientRect();
      window.openingFrames.push({
        name: `${fontStretch} at ${Math.round(left)}, ${Math.round(top)}`,
        shown: opacity === "1" && visibility === "visible",
        scrolled: Math.round(scrollY),
        // How far the panel is from where it belongs, which the empty element in front of it marks.
        below: Math.round(box.top - panel.previousElementSibling.getBoundingClientRect().top),
        title: getComputedStyle(panel.querySelector("h2")).fontStretch,
        picture: Math.round(panel.querySelector("picture").getBoundingClientRect().right - box.right)
      });
    }
    if (performance.now() < 2000) requestAnimationFrame(look);
  };
  look();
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
    if (HOMES.includes(pathname)) check(`${where}, panel text fits`, await page.evaluate(call(panelProblems, PRODUCTS.length)));
  }
  await page.evaluate("scrollTo({ top: document.body.scrollHeight, behavior: 'instant' })");
  await sleep(200);
  check(pathname, [...outside.get(page)].map((host) => `it loads something from ${host}`));
}

const lessMotion = (page, on) =>
  page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: on ? "reduce" : "" }] });

/** Titles widen and pictures move in while something scrolls into place, and then everything is where it belongs. */
async function auditMovement(page, path, size, timelines = true) {
  const where = `${path} at ${size.width}x${size.height}, movement${timelines ? "" : " without scroll timelines"}`;
  const pinned = size !== PHONE_ON_ITS_SIDE;
  await resize(page, size);
  // Firefox and older versions of Safari do not have them, and there Motion counts along itself.
  const source = timelines ? "" : "delete window.ViewTimeline; delete window.ScrollTimeline;";
  const { identifier } = await page.send("Page.addScriptToEvaluateOnNewDocument", { source });
  await open(page, path);
  await page.send("Page.removeScriptToEvaluateOnNewDocument", { identifier });

  // The first one slides over the opening, the others over the one before.
  for (const index of [0, 2]) {
    const which = `${where}, panel ${index + 1}`;
    const before = await page.evaluate(call(bringPanel, index, 0));
    const halfway = await page.evaluate(call(bringPanel, index, 0.5));
    check(`${which}, before it comes`, before.below !== 100 && `what it slides over is at ${before.below}% of its size`);
    check(`${which}, halfway`, [
      (halfway.stretch < 70 || halfway.stretch > 105) && `the title is at ${halfway.stretch}% of its normal width`,
      halfway.picture <= 0 && "the picture is already in its place",
      pinned && (halfway.below < 95 || halfway.below > 99) && `what it slides over is at ${halfway.below}% of its size`,
      pinned && Math.abs(halfway.middle - before.middle) > 1 && `what it slides over moves ${halfway.middle - before.middle}px`,
      !pinned && halfway.below !== 100 && `what is above it shrinks to ${halfway.below}%`
    ]);
    check(`${which}, halfway, sideways scroll`, await page.evaluate(call(sidewaysProblem)));
    const arrived = await page.evaluate(call(bringPanel, index, 1));
    check(`${which}, arrived`, [
      arrived.stretch !== 112 && `the title stops at ${arrived.stretch}%`,
      arrived.picture !== 0 && `the picture stops ${arrived.picture}px off`
    ]);
  }
  for (const id of SECTIONS) {
    const entering = await page.evaluate(call(headingStretch, id, 0.95));
    check(`${where}, #${id}`, entering > 80 && `its heading comes in at ${entering}%`);
    const read = await page.evaluate(call(headingStretch, id, 0.4));
    check(`${where}, #${id}`, read !== 112 && `its heading stops at ${read}%`);
  }

  if (size === PHONE) {
    await resize(page, PHONE_ON_ITS_SIDE);
    const { below } = await page.evaluate(call(bringPanel, 2, 0.5));
    check(`${where}, then turned on its side`, below !== 100 && `the panel above it shrinks to ${below}%`);
    await resize(page, size);
  }

  await lessMotion(page, true);
  for (const index of [0, 2]) {
    const still = await page.evaluate(call(bringPanel, index, 0.5));
    check(`${where}, panel ${index + 1}, less motion`, [
      still.stretch !== 112 && `the title still moves (${still.stretch}%)`,
      still.picture !== 0 && "the picture still moves",
      still.below !== 100 && "what it slides over still moves"
    ]);
  }
  await lessMotion(page, false);
}

/** When the page opens the name stands still, and the first panel comes up from below. */
async function auditOpening(page, path, size) {
  await resize(page, size);
  const { identifier } = await page.send("Page.addScriptToEvaluateOnNewDocument", { source: `(${recordOpening})()` });
  for (const less of [false, true]) {
    const where = `${path} at ${size.width}px, opening${less ? " with less motion" : ""}`;
    await lessMotion(page, less);
    await open(page, path);
    await sleep(1800);
    const frames = await page.evaluate("window.openingFrames");
    const different = (key) => [...new Set(frames.map((frame) => frame[key]))];
    check(where, [
      frames.some((frame) => !frame.shown) && "the name is hidden at first",
      different("name").length > 1 && `the name moves by itself: ${different("name").slice(0, 3).join("; ")}`,
      different("title").length > 1 && `the title of the first panel changes by itself: ${different("title").slice(0, 3).join(", ")}`,
      different("picture").length > 1 && `the picture of the first panel moves by itself: ${different("picture").slice(0, 3).join(", ")}`,
      frames.at(-1).below !== 0 && `the first panel stops ${frames.at(-1).below}px off its place`,
      frames.some(({ below }, i) => i && below > frames[i - 1].below) && "the first panel turns back on its way"
    ]);
    if (less) check(where, different("below").length > 1 && "the first panel moves although less motion is wanted");
    else {
      check(where, different("below").length < 5 && "the first panel is there at once instead of coming up");
      check(where, await page.evaluate(call(replayProblem)));
    }
  }
  await lessMotion(page, false);
  await page.send("Page.removeScriptToEvaluateOnNewDocument", { identifier });
}

/** Without JavaScript nothing moves, and everything is in its place. */
async function auditWithoutScripts(page) {
  const where = "/id without JavaScript";
  await resize(page, DESKTOP);
  await page.send("Emulation.setScriptExecutionDisabled", { value: true });
  await page.send("Page.navigate", { url: new URL("/id", BASE).href });
  await sleep(2000);
  const { title, stretches, pictures } = await page.evaluate(`({
    title: document.querySelector("h1")?.textContent ?? "",
    stretches: [...document.querySelectorAll("h1, h2")].map((el) => getComputedStyle(el).fontStretch),
    pictures: [...document.querySelectorAll("picture")].filter((el) => el.getBoundingClientRect().right > el.closest("[data-panel]").getBoundingClientRect().right).length
  })`);
  await page.send("Emulation.setScriptExecutionDisabled", { value: false });
  check(where, !title && "the page is empty");
  check(where, stretches.join() !== ["116%", ...Array(PRODUCTS.length + 3).fill("112%")].join() && `its headings are ${stretches.join(", ")} wide`);
  check(where, pictures > 0 && `${pictures} pictures are off their place`);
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
  const [SEND, SEND_FAKE, NEW_ORDER] = [1, 2, 3].map((n) => `[data-simulation] button:nth-of-type(${n})`);
  const flying = `document.querySelectorAll("[data-simulation] [data-token]").length`;
  const landed = async () => {
    for (let i = 0; i < 40 && (await page.evaluate(flying)) > 0; i++) await sleep(50);
  };
  const shows = async (when, expected, tokens) => {
    const [shown, inTheAir] = await page.evaluate(`[${numbers}, ${flying}]`);
    check(`${path}, simulation, ${when}`, [
      shown !== expected && `it shows "${shown}" instead of "${expected}"`,
      inTheAir !== tokens && `${inTheAir} notifications are on their way instead of ${tokens}`
    ]);
  };
  await page.evaluate(`document.querySelector(${JSON.stringify(SEND)}).scrollIntoView({ block: "center", behavior: "instant" })`);

  await shows("at first", "3 and 1", 0);
  await click(page, SEND);
  await shows("the same payment again", "4 and 1", 1);
  await landed();
  await shows("the same payment, after it was stopped", "4 and 1", 0);
  await click(page, SEND_FAKE);
  await shows("a fake one", "5 and 1", 1);
  await landed();
  await shows("a fake one, after it was refused", "5 and 1", 0);
  await click(page, NEW_ORDER);
  await click(page, SEND);
  await shows("a first payment on its way", "1 and 0", 1);
  await landed();
  await shows("a first payment, after it got there", "1 and 1", 0);
  await click(page, NEW_ORDER);
  for (let i = 0; i < 3; i++) await click(page, SEND);
  await shows("three at once", "3 and 0", 3);
  check(`${path}, simulation, three at once`, await page.evaluate(call(sidewaysProblem)));
  await landed();
  await shows("three at once, after they got there", "3 and 1", 0);
  await click(page, NEW_ORDER);
  await click(page, SEND);
  await click(page, NEW_ORDER);
  await shows("a new order while one is on its way", "0 and 0", 0);
  await sleep(800);
  await shows("a while after that", "0 and 0", 0);

  await lessMotion(page, true);
  await click(page, SEND);
  await shows("with less motion", "1 and 1", 0);
  await lessMotion(page, false);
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
  const { identifier } = await page.send("Page.addScriptToEvaluateOnNewDocument", { source: `(${recordOpening})()` });
  for (const id of ["projects", ...PRODUCTS, ...SECTIONS]) {
    await open(page, `${path}#${id}`);
    await stillness(page);
    check(`${where}, #${id}`, await page.evaluate(call(landingProblem, id)));
    const expected = id === "projects" ? PRODUCTS[0] : id;
    if (!SECTIONS.includes(id)) {
      const top = await page.evaluate(call(panelAtTop));
      check(`${where}, #${id}`, top !== expected && `${top ?? "no panel"} is on top instead of ${expected}`);
    }
    if (expected === PRODUCTS[0]) {
      // Coming up is for the top of the page. Here it would show the name first.
      const late = await page.evaluate("window.openingFrames.filter(({ scrolled, below }) => scrolled > 0 && below > 0).length");
      check(`${where}, #${id}`, late > 0 && `${expected} still comes up from below, for ${late} frames`);
    }
  }
  await page.send("Page.removeScriptToEvaluateOnNewDocument", { identifier });
}

/** Waits until nothing in the menu moves any more. */
const menuRest = (page) =>
  page.evaluate(`Promise.allSettled(
    document.getAnimations().filter(({ effect }) => effect.target?.closest("${MENU}")).map(({ finished }) => finished)
  )`);

/** Does something to the menu, and says how much of it was in the window in each frame until it was at rest. */
async function menuFrames(page, action) {
  await page.evaluate(call(recordMenu, MENU));
  await action();
  await menuRest(page);
  await sleep(50);
  const frames = await page.evaluate("window.menuFrames");
  await page.evaluate("window.menuFrames = null");
  return frames;
}

const MENU_IS_OPEN = `Boolean(document.querySelector("${MENU}:popover-open"))`;

/** How the menu opens and closes, where the keyboard goes, and what the mouse does to an entry. */
async function auditMenu(page, path, size) {
  await resize(page, size);
  await open(page, path);
  const where = `${path} at ${size.width}px, menu`;
  const visible = `getComputedStyle(document.querySelector("${MENU_BUTTON}")).visibility === "visible"`;

  if (!(await page.evaluate(`Boolean(document.querySelector("${MENU_BUTTON}"))`))) return check(where, "there is no menu button");
  check(where, (await page.evaluate(visible)) && "the button shows while the header is still there");
  await page.evaluate(`document.documentElement.dataset.theme = "light"`);
  await page.evaluate(`document.getElementById("contact").scrollIntoView({ behavior: "instant" })`);
  await sleep(500);
  check(`${where}, straight to the end`, await page.evaluate(call(buttonProblem, MENU_BUTTON)));
  await page.evaluate(`scrollTo({ top: innerHeight * 1.5, behavior: "instant" })`);
  await sleep(500);
  check(where, !(await page.evaluate(visible)) && "the button does not appear after scrolling");

  const opening = await menuFrames(page, () => click(page, MENU_BUTTON));
  const whole = opening.at(-1).shown;
  const onTheWay = (frames) => frames.filter(({ shown }) => shown > 0 && shown < whole).length;
  const names = opening.filter(({ shown }) => shown > 0);
  check(where, !(await page.evaluate(MENU_IS_OPEN)) && "it does not open");
  check(where, onTheWay(opening) < 3 && "it appears all at once instead of sliding in");
  check(where, new Set(names.map(({ width }) => width)).size > 1 && `a name is stretched from ${names[0].width}px to ${names.at(-1).width}px`);
  check(where, !(names[0].top > names.at(-1).top) && "the names do not come up into their rows");
  check(where, opening.some(({ astray }) => astray) && "a name shows in the row below its own at first");
  const closing = await menuFrames(page, () => press(page, "Escape"));
  check(where, (await page.evaluate(MENU_IS_OPEN)) && "Escape does not close it");
  check(where, onTheWay(closing) < 3 && "it is gone all at once instead of sliding out");
  check(where, closing.at(-1).shown !== 0 && `${closing.at(-1).shown}px of it stay in the window`);

  await click(page, MENU_BUTTON);
  await menuRest(page);
  await press(page, "Escape");
  await click(page, MENU_BUTTON);
  check(where, !(await page.evaluate(MENU_IS_OPEN)) && "it cannot be opened again while it slides out");
  await press(page, "Escape");
  await menuRest(page);

  // The keyboard goes along: into the menu, and back to its button.
  await page.evaluate(`document.querySelector("${MENU_BUTTON}").focus()`);
  await press(page, " ");
  await menuRest(page);
  for (const step of ["at first", "after Tab"]) {
    if (step === "after Tab") await press(page, "Tab");
    const inside = await page.evaluate(`Boolean(document.activeElement.closest("${MENU}"))`);
    check(`${where}, focus ${step}`, inside ? (await page.evaluate(call(focusProblem))).problem : "it is not in the menu");
  }
  await press(page, "Escape");
  await menuRest(page);
  check(where, !(await page.evaluate(`document.activeElement.matches("${MENU_BUTTON}")`)) && "focus does not return to its button");

  await click(page, MENU_BUTTON);
  await menuRest(page);
  for (const id of ["gm-workspace", "experience"]) {
    const sizeWithMouse = async (point) => {
      await moveMouse(page, point);
      await menuRest(page);
      return page.evaluate(call(entrySize, MENU, id));
    };
    // On phones the menu is as wide as the window, so there the mouse is on Seria instead.
    const away = { x: 1, y: 1 };
    const before = await sizeWithMouse(away);
    const under = await sizeWithMouse(await middleOf(page, `${MENU} a[href="#${id}"]`));
    const after = await sizeWithMouse(away);
    check(`${where}, with the mouse on ${id}`, [
      Math.abs(under.name - before.name) > 1 && "its name changes its size",
      PRODUCTS.includes(id) ? under.height < before.height * 1.2 && "its colour does not grow" : !under.underlined && "nothing shows it",
      (Math.abs(after.height - before.height) > 1 || after.underlined) && "it does not go back"
    ]);
  }
}

/** Where every entry of the menu leads. */
async function auditMenuLinks(page, path, size) {
  await resize(page, size);
  await open(page, path);
  const where = `${path} at ${size.width}px, menu`;
  await page.evaluate(`scrollTo({ top: innerHeight * 1.5, behavior: "instant" })`);
  await sleep(500);
  for (const id of [...PRODUCTS, ...SECTIONS]) {
    await click(page, MENU_BUTTON);
    await sleep(500); // near enough to its place to be hit
    await click(page, `${MENU} a[href="#${id}"]`);
    await stillness(page);
    check(`${where}, ${id}`, (await page.evaluate(MENU_IS_OPEN)) && "it stays open after a choice");
    check(`${where}, ${id}`, await page.evaluate(call(landingProblem, id)));
    if (PRODUCTS.includes(id)) {
      const top = await page.evaluate(call(panelAtTop));
      check(`${where}, ${id}`, top !== id && `it leads to ${top}`);
    }
  }
}

/** The open menu in every window, without its movement. */
async function auditMenuFits(page, path) {
  await lessMotion(page, true);
  await open(page, path);
  for (const size of SIZES) {
    const where = `${path} at ${size.width}x${size.height}, menu`;
    await resize(page, size);
    await sleep(100);
    check(where, await page.evaluate(call(openingProblem, MENU_BUTTON)));
    await page.evaluate(`document.getElementById("experience").scrollIntoView({ behavior: "instant" })`);
    await sleep(50);
    const moving = await page.evaluate(`(() => {
      const menu = document.querySelector("${MENU}");
      menu.showPopover();
      return document.getAnimations().filter(({ effect }) => menu.contains(effect.target)).length;
    })()`);
    check(where, moving > 0 && "it moves although less motion is wanted");
    check(where, await page.evaluate(call(menuProblems, MENU, MENU_BUTTON, PRODUCTS)));
    check(`${where}, sideways scroll`, await page.evaluate(call(sidewaysProblem)));
    await page.evaluate(`document.querySelector("${MENU}").hidePopover()`);
  }
  await lessMotion(page, false);
}

/** The button at the very end of a page, and where it leads. */
async function auditBackToTop(page, path, size) {
  await resize(page, size);
  await open(page, path);
  const where = `${path} at ${size.width}px, back to top`;
  const link = 'footer a[href="#top"]';
  await page.evaluate(`scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" })`);
  await sleep(500); // the menu button slides in
  await page.evaluate(`document.querySelector('${link}')?.focus({ preventScroll: true })`);
  const { done, problem } = await page.evaluate(call(focusProblem));
  check(where, done ? "there is no such button" : problem);
  if (done) return;

  await click(page, link);
  const top = await stillness(page);
  check(where, top !== 0 && `it stops ${Math.round(top)}px short`);
  await press(page, "Tab");
  const inHeader = `Boolean(document.activeElement.closest("[data-site-header]"))`;
  check(where, !(await page.evaluate(inHeader)) && "the Tab key does not go on from the top");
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
  await page.send("Network.setBlockedURLs", { urls: BLOCKED });
  page.on("Network.requestWillBeSent", ({ request }) => {
    const { protocol, host } = new URL(request.url);
    if (protocol.startsWith("http") && host !== new URL(BASE).host) outside.get(page)?.add(host);
  });
}

async function main() {
  await needServer(BASE);
  const sitemap = await (await fetch(new URL("/sitemap.xml", BASE))).text();
  const addresses = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const expected = HOMES.length * (1 + caseStudies.length);
  check("sitemap", addresses.length !== expected && `it lists ${addresses.length} pages instead of ${expected}`);

  const views = HOMES.flatMap((path) => [DESKTOP, PHONE].map((size) => [path, size]));
  // The longest first, so that no window is left with one at the end.
  const jobs = [
    ...[auditMenuLinks, auditMenu, auditAddresses].flatMap((audit) => views.map((view) => (page) => audit(page, ...view))),
    ...HOMES.map((path) => (page) => auditMenuFits(page, path)),
    ...[false, true].flatMap((backwards) => views.map((view) => (page) => auditKeyboard(page, ...view, backwards))),
    ...views.map((view) => (page) => auditBack(page, ...view)),
    ...[...views, ["/id", TABLET], ["/id/work/seria-payments", DESKTOP], ["/id/work/seria-payments", PHONE]].map(
      (view) => (page) => auditBackToTop(page, ...view)
    ),
    ...[...views, ["/id", PHONE_ON_ITS_SIDE], ["/id", DESKTOP, false], ["/id", PHONE, false]].map(
      (view) => (page) => auditMovement(page, ...view)
    ),
    ...views.map((view) => (page) => auditOpening(page, ...view)),
    auditWithoutScripts,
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
