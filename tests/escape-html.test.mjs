import assert from "node:assert/strict";
import { test } from "node:test";

import { escapeHtml } from "../lib/escape-html.ts";

test("neutralises markup", () => {
  assert.equal(
    escapeHtml('<a href="https://evil.test">click</a>'),
    "&lt;a href=&quot;https://evil.test&quot;&gt;click&lt;/a&gt;"
  );
});

test("escapes ampersands once and single quotes", () => {
  assert.equal(escapeHtml("Tom & Jerry's &lt;"), "Tom &amp; Jerry&#39;s &amp;lt;");
});

test("leaves plain text and newlines alone", () => {
  assert.equal(escapeHtml("Halo,\napa kabar?"), "Halo,\napa kabar?");
});
