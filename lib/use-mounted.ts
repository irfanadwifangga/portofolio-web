import * as React from "react";

const subscribe = () => () => {};

/**
 * True once the component has hydrated on the client. Implemented with
 * useSyncExternalStore (rather than a useEffect + setState) so it never
 * triggers a synchronous setState-in-effect render.
 */
export function useMounted(): boolean {
  return React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

/**
 * Tracks prefers-reduced-motion via useSyncExternalStore so the browser's
 * media-query state is read the same way on subscribe and on change —
 * no setState-in-effect involved.
 */
export function usePrefersReducedMotion(): boolean {
  return React.useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/**
 * Matches a media query without a setState-in-effect round trip.
 *
 * Server snapshot is `false`, so anything gated on a min-width query renders
 * its small-screen branch during SSR and swaps after hydration — which is what
 * useSyncExternalStore is built for.
 */
export function useMediaQuery(query: string): boolean {
  return React.useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
