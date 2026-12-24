"use client";

import * as React from "react";
import type { Dictionary } from "@/lib/i18n";

interface Toast {
  id: string;
  message: string;
  /** Playing its exit transition; removed once that has run. */
  leaving: boolean;
}

/** Long enough to read the longest message, which offers another way to write. */
const SHOWN_MS = 6000;
/** Matches the exit transition's duration in the markup below. */
const EXIT_MS = 250;

const ToastContext = React.createContext<((message: string) => void) | null>(null);

/** Shows a short message over the page, and announces it. */
export function useToast() {
  const toast = React.useContext(ToastContext);
  if (!toast) throw new Error("useToast must be used within <ToastProvider>");
  return toast;
}

export function ToastProvider({
  children,
  labels
}: {
  children: React.ReactNode;
  labels: Dictionary["toast"];
}) {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const dismiss = React.useCallback((id: string) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, EXIT_MS);
  }, []);

  const toast = React.useCallback(
    (message: string) => {
      const id = crypto.randomUUID();
      setToasts((prev) => [...prev, { id, message, leaving: false }]);
      setTimeout(() => dismiss(id), SHOWN_MS);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}

      {/* A named live region needs a role that allows a name. "status" is
          itself a polite live region, and it is always there, because one that
          arrives together with its text is not announced. On phones it is at
          the top, because the button it talks about is at the bottom. */}
      <div
        role="status"
        aria-label={labels.region}
        className="pointer-events-none fixed right-6 bottom-6 z-20 flex max-w-md flex-col-reverse gap-3 narrow:inset-x-4 narrow:top-4 narrow:bottom-auto narrow:max-w-none">
        {toasts.map((t) => (
          // Enters from @starting-style and leaves through the `leaving` classes;
          // the item is removed after EXIT_MS, so the exit is seen.
          <div
            key={t.id}
            data-tone="inverse"
            className={`pointer-events-auto flex items-center justify-between gap-4 rounded-3xl border-2 border-foreground py-2 pr-3 pl-5 font-medium transition-[opacity,translate] duration-250 ease-out starting:translate-y-4 starting:opacity-0 motion-reduce:transition-none narrow:starting:-translate-y-4 ${
              t.leaving ? "translate-y-4 opacity-0 narrow:-translate-y-4" : ""
            }`}>
            {t.message}
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              aria-label={labels.dismiss}
              className="grid size-11 shrink-0 place-items-center rounded-full">
              <svg width={16} height={16} viewBox="0 0 16 16" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
                <path d="M3 3l10 10M13 3L3 13" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
