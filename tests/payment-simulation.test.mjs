import { test } from "node:test";
import assert from "node:assert/strict";
import { NEW_ORDER, receive, shownCount, START } from "../lib/payment-simulation.ts";

const outcomes = (order) => order.log.map(({ number, outcome }) => `${number} ${outcome}`);

test("it starts with its point already made: three notifications, one item", () => {
  assert.equal(START.received, 3);
  assert.equal(START.given, 1);
  assert.deepEqual(outcomes(START), ["3 stopped", "2 stopped", "1 granted"]);
});

test("a genuine notification gives the item once, however often it comes", () => {
  const once = receive(NEW_ORDER, "genuine");
  assert.deepEqual([once.received, once.given], [1, 1]);

  const twice = receive(once, "genuine");
  assert.deepEqual([twice.received, twice.given], [2, 1]);
  assert.deepEqual(outcomes(twice), ["2 stopped", "1 granted"]);
});

test("a fake notification never gives the item, and the order can still be paid", () => {
  const fake = receive(NEW_ORDER, "fake");
  assert.deepEqual([fake.received, fake.given], [1, 0]);
  assert.deepEqual(outcomes(fake), ["1 rejected"]);

  const paid = receive(fake, "genuine");
  assert.deepEqual([paid.received, paid.given], [2, 1]);
  assert.deepEqual(outcomes(paid), ["2 granted", "1 rejected"]);
});

test("a fake notification on a paid order is rejected for its signature", () => {
  assert.deepEqual(outcomes(receive(START, "fake"))[0], "4 rejected");
  assert.equal(receive(START, "fake").given, 1);
});

test("the list keeps the last four, newest first", () => {
  const order = receive(receive(START, "genuine"), "fake");
  assert.deepEqual(outcomes(order), ["5 rejected", "4 stopped", "3 stopped", "2 stopped"]);
});

test("receiving leaves the order it was given unchanged", () => {
  const before = structuredClone(START);
  receive(START, "genuine");
  assert.deepEqual(START, before);
  assert.deepEqual([NEW_ORDER.received, NEW_ORDER.given, NEW_ORDER.log.length], [0, 0, 0]);
});

test("the large number stops at 99", () => {
  assert.equal(shownCount(7), 7);
  assert.equal(shownCount(99), 99);
  assert.equal(shownCount(120), 99);
});
