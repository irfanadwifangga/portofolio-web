import { test } from "node:test";
import assert from "node:assert/strict";
import config from "../next.config.ts";

const CLOUDFLARE = "https://challenges.cloudflare.com";

const [{ headers }] = await config.headers();
const policy = headers.find((header) => header.key === "Content-Security-Policy").value;
const directives = Object.fromEntries(
  policy.split("; ").map((directive) => {
    const [name, ...sources] = directive.split(" ");
    return [name, sources];
  })
);

test("the browser may load the spam check from Cloudflare, and nothing else from outside", () => {
  assert.deepEqual(directives["script-src"], ["'self'", "'unsafe-inline'", CLOUDFLARE]);
  assert.deepEqual(directives["frame-src"], [CLOUDFLARE]);
  assert.deepEqual(directives["connect-src"], ["'self'"]);
  assert.doesNotMatch(policy, /google|gstatic/);
});

test("the address above the case studies leads to the project list", async () => {
  assert.deepEqual(await config.redirects(), [
    { source: "/work", destination: "/#projects", permanent: false },
    { source: "/id/work", destination: "/id#projects", permanent: false }
  ]);
});
