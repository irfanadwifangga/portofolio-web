/**
 * Hands each answer of the spam check to one submit.
 *
 * An answer arrives a second or two after it was asked for, works once and
 * expires after five minutes. A submit can come before it, after it, or never,
 * so the two meet here instead of in the form.
 *
 * Import-free, so the tests can load it into Node.
 */
export interface TokenGate {
  /** A new answer. The submit that has waited longest gets it. */
  give(token: string): void;
  /** Forgets an expired answer, or a refusal before another attempt. */
  clear(): void;
  /** There is no answer now: turns away who is waiting, and who comes next. */
  refuse(reason: Refusal): void;
  /** The visitor clicked, so the answer is on its way and submits wait again. */
  resume(): void;
  /** The answer for one submit, after `timeoutMs` at the latest. */
  take(timeoutMs: number): Promise<Answer>;
}

/** The check cannot run, or it wants the visitor to click first. */
export type Refusal = "failed" | "click";

export type Answer = { token: string } | { refused: Refusal };

export function createTokenGate(): TokenGate {
  let token: string | null = null;
  let refused: Refusal | null = null;
  let waiting: ((answer: Answer) => void)[] = [];

  return {
    give(next) {
      refused = null;
      const first = waiting.shift();
      if (first) first({ token: next });
      else token = next;
    },

    clear() {
      token = null;
      refused = null;
    },

    refuse(reason) {
      token = null;
      refused = reason;
      for (const answer of waiting.splice(0)) answer({ refused: reason });
    },

    resume() {
      if (refused === "click") refused = null;
    },

    take(timeoutMs) {
      if (token !== null) {
        const taken = token;
        token = null;
        return Promise.resolve({ token: taken });
      }
      if (refused) return Promise.resolve({ refused });

      return new Promise((resolve) => {
        const answer = (given: Answer) => {
          clearTimeout(timer);
          resolve(given);
        };
        const timer = setTimeout(() => {
          waiting = waiting.filter((other) => other !== answer);
          resolve({ refused: "failed" });
        }, timeoutMs);
        waiting.push(answer);
      });
    }
  };
}
