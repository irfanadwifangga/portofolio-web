import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { CV_PATH, SITE_HOST } from "../lib/site.ts";

// The footer shows this host, and the contact form's spam check
// accepts it with and without www. "www.irfana.tech" here would shut out the
// bare domain and allow "www.www.irfana.tech" instead.
test("the site host has no www", () => {
  assert.equal(SITE_HOST, "irfana.tech");
});

test("the CV behind the download buttons is in public/", () => {
  assert.ok(existsSync(`public${CV_PATH}`));
});
