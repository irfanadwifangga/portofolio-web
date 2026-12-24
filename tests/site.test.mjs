import { test } from "node:test";
import assert from "node:assert/strict";
import { SITE_HOST } from "../lib/site.ts";

// The social card shows this host, and the contact form's reCAPTCHA check
// accepts it with and without www. "www.irfana.tech" here would shut out the
// bare domain and allow "www.www.irfana.tech" instead.
test("the site host has no www", () => {
  assert.equal(SITE_HOST, "irfana.tech");
});
