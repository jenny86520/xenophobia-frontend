"use client";

import { useSyncExternalStore } from "react";

const noSubscription = () => () => {};

/** False in the server HTML and during hydration, true after: for what only works with JavaScript. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
}
