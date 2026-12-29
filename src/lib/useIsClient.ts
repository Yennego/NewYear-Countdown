"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

/** False during the static prerender / hydration pass, true once running in the browser. */
export function useIsClient(): boolean {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

/** Read a URL query flag on the client (false during prerender). */
export function useQueryFlag(name: string): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => new URLSearchParams(window.location.search).has(name),
    () => false,
  );
}
