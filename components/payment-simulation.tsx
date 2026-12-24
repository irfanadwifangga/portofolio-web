"use client";

import { useEffectEvent, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { spring, type DOMKeyframesDefinition } from "motion";
import { animate } from "motion/mini";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/locales";
import { NEW_ORDER, receive, shownCount, START, type Notice, type Order, type Outcome } from "@/lib/payment-simulation";

type Count = RefObject<HTMLElement | null>;

/** A number answers by springing back to its size. */
function bounce(count: Count) {
  animate(count.current, { scale: [0.85, 1] }, { type: spring, bounce: 0.5, duration: 0.6 });
}

/** The places a thrown thing passes: at a steady pace sideways, and pulled down. */
function toss([x0, y0]: number[], [x1, y1]: number[], height: number) {
  return Array.from({ length: 17 }, (_, i) => {
    const t = i / 16;
    return `${x0 + (x1 - x0) * t}px ${y0 + (y1 - y0) * t - 4 * height * t * (1 - t)}px`;
  });
}

interface TokenProps {
  number: number;
  outcome: Outcome;
  from: Count;
  to: Count;
  onEnd: () => void;
}

/**
 * A notification on its way from the first number to the second. A genuine one
 * goes in, a repeat bounces off, and a fake one falls before it gets anywhere.
 */
function Token({ number, outcome, from, to, onEnd }: TokenProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const end = useEffectEvent(onEnd);

  useLayoutEffect(() => {
    const [token, start, goal] = [ref.current, from.current, to.current];
    if (!token || !start || !goal) return;
    /** On top of a number, in its middle. */
    const above = (count: HTMLElement) => [
      count.offsetLeft + (count.offsetWidth - token.offsetWidth) / 2,
      count.offsetTop - token.offsetHeight
    ];
    const [a, b] = [above(start), above(goal)];
    const [width, height] = [b[0] - a[0], goal.offsetHeight];

    // Low enough to stay below the text above the numbers.
    const rise = height * 0.12;
    const play = (keyframes: DOMKeyframesDefinition) => animate(token, keyframes, { duration: 0.45, ease: "linear" });
    const fall = ([x, y]: number[], side: 1 | -1) =>
      play({
        translate: toss([x, y], [x + side * width * 0.35, y + height * 0.7], rise),
        rotate: ["0deg", `${side * 75}deg`],
        opacity: [1, 1, 0]
      });

    let moving: ReturnType<typeof animate>;
    const run = async () => {
      if (outcome === "rejected") {
        moving = fall(a, 1);
      } else {
        const inside = [b[0], b[1] + (height + token.offsetHeight) / 2];
        moving = play({ translate: toss(a, outcome === "granted" ? inside : b, rise) });
        if (outcome === "stopped") {
          await moving.finished;
          moving = fall(b, -1);
        }
      }
      await moving.finished;
      end();
    };
    run();
    // What is cancelled never finishes, so nothing above goes on after this.
    return () => moving.cancel();
  }, [outcome, from, to]);

  // Solid or outlined, like the button that sent it.
  const look = outcome === "rejected" ? "bg-background" : "bg-foreground text-background";
  return (
    <span
      ref={ref}
      data-token
      aria-hidden
      className={`absolute top-0 left-0 grid h-13 min-w-13 place-items-center rounded-full border-2 border-foreground px-2 text-xl font-bold ring-2 ring-background narrow:h-9 narrow:min-w-9 narrow:px-1.5 narrow:text-base ${look}`}>
      {number}
    </span>
  );
}

/** One order that can be paid only once, however often the visitor tries. */
export function PaymentSimulation({ copy }: { copy: Dictionary["simulation"] }) {
  const [order, setOrder] = useState(START);
  const [tokens, setTokens] = useState<Order["log"]>([]);
  const received = useRef<HTMLElement>(null);
  const given = useRef<HTMLElement>(null);

  // An item is given when its notification gets there.
  const isOnItsWay = tokens.some(({ outcome }) => outcome === "granted");

  const send = (notice: Notice) => {
    const next = receive(order, notice);
    setOrder(next);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setTokens([...tokens, next.log[0]]);
    bounce(received);
  };

  const arrive = ({ number, outcome }: Order["log"][number]) => {
    setTokens((all) => all.filter((token) => token.number !== number));
    if (outcome === "granted") bounce(given);
  };

  const startOver = () => {
    setOrder(NEW_ORDER);
    setTokens([]);
  };

  return (
    <div data-simulation>
      <div className="relative mt-16 mb-10 grid grid-cols-[4fr_3fr_5fr] items-end gap-x-10 gap-y-7 narrow:mt-10 narrow:mb-7 narrow:grid-cols-2 narrow:items-start narrow:gap-x-4">
        <p>
          <b ref={received} className="type-count block w-max origin-bottom-left pb-[0.1em]">
            {shownCount(order.received)}
          </b>
          <span className="text-xl font-semibold narrow:text-base">{copy.received}</span>
        </p>
        <p>
          <b ref={given} className="type-count block w-max origin-bottom-left pb-[0.1em]">
            {order.given - (isOnItsWay ? 1 : 0)}
          </b>
          <span className="text-xl font-semibold narrow:text-base">{copy.given}</span>
        </p>
        <div
          role="log"
          aria-label={copy.log}
          className="flex min-h-50 flex-col justify-end font-medium narrow:col-span-full narrow:justify-start">
          {order.log.length > 0 ? (
            <ol>
              {order.log.map(({ number, outcome }) => (
                <li key={number} className="border-t-2 py-2.5 first:font-bold">
                  {fill(copy[outcome], { n: number })}
                </li>
              ))}
            </ol>
          ) : (
            <p className="border-t-2 py-2.5">{copy.empty}</p>
          )}
        </div>
        {tokens.map((token) => (
          <Token key={token.number} {...token} from={received} to={given} onEnd={() => arrive(token)} />
        ))}
      </div>

      <div className="flex flex-wrap gap-3 narrow:flex-col">
        <button type="button" onClick={() => send("genuine")} className="pill">
          {copy.send}
        </button>
        <button type="button" onClick={() => send("fake")} className="pill-line">
          {copy.sendFake}
        </button>
        <button
          type="button"
          onClick={startOver}
          className="min-h-13 px-3 font-semibold underline decoration-2 underline-offset-[0.2em] hover:decoration-3">
          {copy.newOrder}
        </button>
      </div>
    </div>
  );
}
