import { test } from "node:test";
import assert from "node:assert/strict";
import { refuseReason } from "../lib/turnstile-verdict.ts";

const RULES = {
  hosts: new Set(["irfana.tech", "www.irfana.tech"]),
  action: "contact",
  allowTestKeys: false
};
const GENUINE = { success: true, hostname: "www.irfana.tech", action: "contact", "error-codes": [] };
// What Cloudflare answers for its published test secrets, measured on 2026-12-24.
const FROM_TEST_KEY = {
  success: true,
  hostname: "example.com",
  "error-codes": [],
  metadata: { result_with_testing_key: true }
};

test("a genuine answer from this site's form is accepted", () => {
  assert.equal(refuseReason(GENUINE, RULES), null);
  assert.equal(refuseReason({ ...GENUINE, hostname: "irfana.tech" }, RULES), null);
});

test("an answer Cloudflare rejects is refused, and the log says why", () => {
  const reason = refuseReason({ success: false, "error-codes": ["timeout-or-duplicate"] }, RULES);
  assert.match(reason, /timeout-or-duplicate/);
});

test("an answer made on another site is refused", () => {
  assert.match(refuseReason({ ...GENUINE, hostname: "evil.example" }, RULES), /evil\.example/);
  assert.ok(refuseReason({ ...GENUINE, hostname: undefined }, RULES));
});

test("an answer made for another action is refused", () => {
  assert.match(refuseReason({ ...GENUINE, action: "login" }, RULES), /login/);
  assert.ok(refuseReason({ ...GENUINE, action: undefined }, RULES));
});

test("Cloudflare's test keys work only where they are allowed", () => {
  assert.match(refuseReason(FROM_TEST_KEY, RULES), /test key/);
  assert.equal(refuseReason(FROM_TEST_KEY, { ...RULES, allowTestKeys: true }), null);
});
