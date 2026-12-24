import { test } from "node:test";
import assert from "node:assert/strict";
import { fill, isLocale, otherLocale, pathFor, workPath } from "../lib/i18n/locales.ts";
import { formatPeriod } from "../lib/i18n/format.ts";

test("an ongoing period is written out in the page's language", () => {
  assert.equal(formatPeriod({ start: "2026-01", end: "present" }, "en"), "January 2026 to now");
  assert.equal(formatPeriod({ start: "2026-01", end: "present" }, "id"), "Januari 2026 sampai sekarang");
});

test("a period inside one year names the year once", () => {
  assert.equal(formatPeriod({ start: "2026-02", end: "2026-06" }, "en"), "February to June 2026");
  assert.equal(formatPeriod({ start: "2026-02", end: "2026-06" }, "id"), "Februari sampai Juni 2026");
});

test("a period across years names both", () => {
  assert.equal(formatPeriod({ start: "2023-08", end: "2026-09" }, "en"), "August 2023 to September 2026");
  assert.equal(formatPeriod({ start: "2023-08", end: "2026-09" }, "id"), "Agustus 2023 sampai September 2026");
});

test("a single month renders once", () => {
  assert.equal(formatPeriod({ start: "2026-10", end: "2026-10" }, "en"), "October 2026");
  assert.equal(formatPeriod({ start: "2026-10", end: "2026-10" }, "id"), "Oktober 2026");
});

test("an impossible month is a loud error, not a blank", () => {
  assert.throws(() => formatPeriod({ start: "2026-13", end: "present" }, "en"), /2026-13/);
});

test("fill replaces named placeholders and leaves unknown ones visible", () => {
  assert.equal(fill("Notification {n} stopped", { n: 4 }), "Notification 4 stopped");
  assert.equal(fill("{tools} tools", {}), "{tools} tools");
});

test("locale helpers", () => {
  assert.equal(isLocale("en"), true);
  assert.equal(isLocale("id"), true);
  assert.equal(isLocale("fr"), false);
  assert.equal(isLocale(undefined), false);
  assert.equal(pathFor("en"), "/");
  assert.equal(pathFor("id"), "/id");
  assert.equal(otherLocale("en"), "id");
  assert.equal(otherLocale("id"), "en");
});

test("a case study has the same address in both languages, with /id in front for Indonesian", () => {
  assert.equal(workPath("en", "kaseto-cancel"), "/work/kaseto-cancel");
  assert.equal(workPath("id", "kaseto-cancel"), "/id/work/kaseto-cancel");
});
