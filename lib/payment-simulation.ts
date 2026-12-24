/**
 * The rules of the simulated order in the "seria-payments" case study: check
 * the signature, let the order's status decide, and only then give the item.
 *
 * Import-free, so the tests can load it into Node.
 */
export type Notice = "genuine" | "fake";
export type Outcome = "granted" | "stopped" | "rejected";

export interface Order {
  /** Payment notifications so far. */
  received: number;
  /** Items given for this order. The point is that it never passes one. */
  given: number;
  /** What happened to the last few, newest first. */
  log: { number: number; outcome: Outcome }[];
}

const LOG_LENGTH = 4;

export const NEW_ORDER: Order = { received: 0, given: 0, log: [] };

/** Paid, with two repeats: the page makes its point before anyone clicks. */
export const START: Order = receive(receive(receive(NEW_ORDER, "genuine"), "genuine"), "genuine");

export function receive(order: Order, notice: Notice): Order {
  const number = order.received + 1;
  const paid = order.given > 0;
  const outcome: Outcome = notice === "fake" ? "rejected" : paid ? "stopped" : "granted";
  return {
    received: number,
    given: outcome === "granted" ? order.given + 1 : order.given,
    log: [{ number, outcome }, ...order.log].slice(0, LOG_LENGTH)
  };
}

/** The large number has room for two digits. */
export function shownCount(count: number): number {
  return Math.min(count, 99);
}
