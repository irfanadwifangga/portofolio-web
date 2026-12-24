import { test } from "node:test";
import assert from "node:assert/strict";
import { createTokenGate } from "../lib/token-gate.ts";

const LONG = 5000;
const SHORT = 10;

/** What `run` gives, and proof that it did not wait for the patience to run out. */
async function atOnce(run) {
  const started = Date.now();
  const result = await run();
  assert.ok(Date.now() - started < 1000);
  return result;
}

test("a token is handed out once", async () => {
  const gate = createTokenGate();
  gate.give("first");
  assert.deepEqual(await gate.take(LONG), { token: "first" });
  assert.deepEqual(await gate.take(SHORT), { refused: "failed" });
});

test("a submit that comes before the token waits for it", async () => {
  const gate = createTokenGate();
  const submit = gate.take(LONG);
  gate.give("late");
  assert.deepEqual(await submit, { token: "late" });
});

test("two waiting submits never share a token", async () => {
  const gate = createTokenGate();
  const first = gate.take(LONG);
  const second = gate.take(LONG);
  gate.give("one");
  gate.give("two");
  assert.deepEqual(await Promise.all([first, second]), [{ token: "one" }, { token: "two" }]);
});

test("an expired token is not handed out", async () => {
  const gate = createTokenGate();
  gate.give("old");
  gate.clear();
  assert.deepEqual(await gate.take(SHORT), { refused: "failed" });
});

test("a failed load turns a waiting submit away at once", async () => {
  const gate = createTokenGate();
  const submit = gate.take(LONG);
  gate.refuse("failed");
  assert.deepEqual(await atOnce(() => submit), { refused: "failed" });
});

test("after a failure a submit is turned away until the check works again", async () => {
  const gate = createTokenGate();
  gate.refuse("failed");
  assert.deepEqual(await atOnce(() => gate.take(LONG)), { refused: "failed" });

  gate.give("recovered");
  assert.deepEqual(await gate.take(LONG), { token: "recovered" });

  gate.refuse("failed");
  gate.clear();
  const submit = gate.take(LONG);
  gate.give("retried");
  assert.deepEqual(await submit, { token: "retried" });
});

test("when the check wants a click, every submit hears that at once", async () => {
  const gate = createTokenGate();
  const early = gate.take(LONG);
  gate.refuse("click");
  assert.deepEqual(await atOnce(() => early), { refused: "click" });
  assert.deepEqual(await atOnce(() => gate.take(LONG)), { refused: "click" });
});

test("after the click a submit waits for the token again", async () => {
  const gate = createTokenGate();
  gate.refuse("click");
  gate.resume();
  const submit = gate.take(LONG);
  gate.give("clicked");
  assert.deepEqual(await submit, { token: "clicked" });
});

test("a token that is there before the end of the click is kept", async () => {
  const gate = createTokenGate();
  gate.refuse("click");
  gate.give("quick");
  gate.resume();
  assert.deepEqual(await gate.take(LONG), { token: "quick" });
});

test("the end of a click does not hide a failure", async () => {
  const gate = createTokenGate();
  gate.refuse("failed");
  gate.resume();
  assert.deepEqual(await atOnce(() => gate.take(LONG)), { refused: "failed" });
});

test("a wait ends after its timeout, and a token that comes later is kept for the next submit", async () => {
  const gate = createTokenGate();
  assert.deepEqual(await gate.take(SHORT), { refused: "failed" });
  gate.give("too late for the first");
  assert.deepEqual(await gate.take(LONG), { token: "too late for the first" });
});
