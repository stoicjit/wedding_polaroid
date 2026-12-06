import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** false during SSR and the first client render, true afterwards. */
export function useHasHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
