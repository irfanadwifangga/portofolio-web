"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createTokenGate } from "@/lib/token-gate";
import { TURNSTILE_ACTION } from "@/lib/turnstile-verdict";

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

/** How long a submit waits for an answer. It normally takes about two seconds. */
const PATIENCE_MS = 20_000;

/** The "flexible" widget is never narrower than this. */
const FLEXIBLE_MIN_PX = 300;

interface TurnstileApi {
  render(
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      language: string;
      theme: "dark";
      size: "flexible" | "compact";
      appearance: "interaction-only";
      "response-field": false;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "before-interactive-callback": () => void;
      "after-interactive-callback": () => void;
      "unsupported-callback": () => void;
      "error-callback": () => boolean;
    }
  ): string | undefined;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () =>
      window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile did not start"));
    script.onerror = () => {
      script.remove(); // so another attempt can add it again
      reject(new Error("Turnstile could not be loaded"));
    };
    document.head.append(script);
  });
}

/**
 * Cloudflare Turnstile for one form.
 *
 * It weighs about 300 KB, so nothing is loaded until `start`, which the form
 * calls when a visitor enters it. The widget takes up no space unless
 * Cloudflare wants a click. `token` waits for an answer, or says why there is
 * none; an answer works once, so call `renew` after using it.
 */
export function useTurnstile(siteKey: string, language: string) {
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<{ api: TurnstileApi; id: string } | null>(null);
  const loading = useRef(false);
  const [gate] = useState(createTokenGate);

  const start = useCallback(async () => {
    if (loading.current || widget.current || !box.current) return;
    if (!siteKey) return gate.refuse("failed");
    loading.current = true;
    gate.clear(); // a second attempt after a failure
    try {
      const api = await loadTurnstile();
      const id = api.render(box.current, {
        sitekey: siteKey,
        action: TURNSTILE_ACTION,
        language,
        theme: "dark",
        size: box.current.clientWidth < FLEXIBLE_MIN_PX ? "compact" : "flexible",
        appearance: "interaction-only",
        "response-field": false,
        callback: gate.give,
        "expired-callback": gate.clear, // Turnstile fetches a new answer by itself
        "before-interactive-callback": () => gate.refuse("click"),
        "after-interactive-callback": gate.resume,
        "unsupported-callback": () => gate.refuse("failed"),
        "error-callback": () => {
          gate.refuse("failed");
          return true; // handled here, so Turnstile does not log it as well
        }
      });
      if (!id) throw new Error("Turnstile did not render");
      widget.current = { api, id };
    } catch {
      gate.refuse("failed");
    } finally {
      loading.current = false;
    }
  }, [gate, language, siteKey]);

  const token = useCallback(() => {
    void start();
    return gate.take(PATIENCE_MS);
  }, [gate, start]);

  const renew = useCallback(() => {
    gate.clear();
    if (widget.current) widget.current.api.reset(widget.current.id);
  }, [gate]);

  useEffect(
    () => () => {
      widget.current?.api.remove(widget.current.id);
      widget.current = null;
    },
    []
  );

  return { box, start, token, renew };
}
