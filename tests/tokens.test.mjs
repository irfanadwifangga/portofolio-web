import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { projects } from "../lib/content.ts";
import { TONES } from "../lib/tones.ts";
import { composite, contrast, parseHex } from "../scripts/lib/contrast.mjs";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

/** Custom properties declared directly in `selector { ... }`. */
function tokens(selector) {
  const start = css.indexOf(`\n${selector} {`);
  assert.notEqual(start, -1, `globals.css has no "${selector} {" block`);
  const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("}", start));
  return Object.fromEntries(
    [...body.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()])
  );
}

const tone = (name) => `[data-tone="${name}"]`;

/** Every block that sets colours, with the exact values the design asks for. */
const EXPECTED = {
  // the page
  ":root": { background: "#000000", foreground: "#ffffff", muted: "#b9c0c7" },
  ':root[data-theme="light"]': { background: "#e8ebee", foreground: "#000000", muted: "#41484f" },
  // the products
  [tone("seria")]: { background: "#7ccdd6", foreground: "#000000", muted: "#000000" },
  [tone("seria-store")]: { background: "#ff9a08", foreground: "#000000", muted: "#000000" },
  [tone("seria-cms")]: { background: "#6b3412", foreground: "#ffffff", muted: "#ffffff" },
  [tone("gm-workspace")]: { background: "#612cbc", foreground: "#ffffff", muted: "#ffffff" },
  [tone("rstpos")]: { background: "#d90e27", foreground: "#ffffff", muted: "#ffffff" },
  [tone("kaseto")]: { background: "#aabdee", foreground: "#000000", muted: "#000000" },
  // the closing section, and what lies over the page or over that section
  [tone("closing")]: {
    background: "#000000", foreground: "#ffffff", muted: "#b9c0c7", field: "#8d959d", error: "#ff8f85"
  },
  [tone("inverse")]: { background: "#ffffff", foreground: "#000000", muted: "#41484f" },
  [`:root[data-theme="light"] ${tone("inverse")}`]: {
    background: "#000000", foreground: "#e8ebee", muted: "#b9c0c7"
  },
  [`:root ${tone("closing")} ${tone("inverse")}`]: {
    background: "#ffffff", foreground: "#000000", muted: "#41484f"
  }
};

/** Text needs 4.5:1. The border of a field is a control, which needs 3:1. */
const MINIMUM = { foreground: 4.5, muted: 4.5, error: 4.5, field: 3 };

test("the contrast helper matches known WCAG values", () => {
  assert.equal(contrast(parseHex("#ffffff"), parseHex("#000000")).toFixed(2), "21.00");
  assert.equal(contrast(parseHex("#5b8def"), parseHex("#08090b")).toFixed(2), "6.17");
  assert.deepEqual(composite([255, 255, 255, 0.5], [0, 0, 0]), [127.5, 127.5, 127.5, 1]);
});

test("every block that sets colours is in the list above", () => {
  const blocks = [...css.matchAll(/^([^\s@}][^{\n]*) \{[^}]*--background:/gm)].map(([, selector]) => selector);
  assert.deepEqual(blocks, Object.keys(EXPECTED));
});

for (const [selector, expected] of Object.entries(EXPECTED)) {
  test(`${selector} holds the colours of the design`, () => {
    assert.deepEqual(tokens(selector), expected);
  });

  test(`${selector} is readable`, () => {
    const { background, ...inks } = tokens(selector);
    for (const [name, value] of Object.entries(inks)) {
      const ratio = contrast(parseHex(value), parseHex(background));
      assert.ok(ratio >= MINIMUM[name], `${name} on ${background} is ${ratio.toFixed(2)}:1`);
    }
  });
}

// The card generator cannot read CSS, so lib/tones.ts repeats these colours.
test("the social cards use the same product colours as the site", () => {
  assert.deepEqual(Object.keys(TONES), projects.map((project) => project.id));
  for (const { id } of projects) {
    const { background, foreground } = tokens(tone(id));
    assert.deepEqual(TONES[id], { background, foreground }, id);
  }
});
