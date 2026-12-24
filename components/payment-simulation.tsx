"use client";

import { useRef, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { fill } from "@/lib/i18n/locales";
import { NEW_ORDER, receive, shownCount, START, type Notice } from "@/lib/payment-simulation";

/** A number answers a click by springing back to its size. */
function spring(element: HTMLElement | null) {
  if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  element.animate({ scale: ["0.9", "1"] }, { duration: 160, easing: "ease-out" });
}

/** One order that can be paid only once, however often the visitor tries. */
export function PaymentSimulation({ copy }: { copy: Dictionary["simulation"] }) {
  const [order, setOrder] = useState(START);
  const received = useRef<HTMLElement>(null);
  const given = useRef<HTMLElement>(null);

  const send = (notice: Notice) => {
    const next = receive(order, notice);
    setOrder(next);
    spring(received.current);
    if (next.given !== order.given) spring(given.current);
  };

  return (
    <div data-simulation>
      <div className="mt-16 mb-10 grid grid-cols-[4fr_3fr_5fr] items-end gap-x-10 gap-y-7 narrow:mt-10 narrow:mb-7 narrow:grid-cols-2 narrow:items-start narrow:gap-x-4">
        <p>
          <b ref={received} className="type-count block w-max origin-bottom-left pb-[0.1em]">
            {shownCount(order.received)}
          </b>
          <span className="text-xl font-semibold narrow:text-base">{copy.received}</span>
        </p>
        <p>
          <b ref={given} className="type-count block w-max origin-bottom-left pb-[0.1em]">
            {order.given}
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
          onClick={() => setOrder(NEW_ORDER)}
          className="min-h-13 px-3 font-semibold underline decoration-2 underline-offset-[0.2em] hover:decoration-3">
          {copy.newOrder}
        </button>
      </div>
    </div>
  );
}
