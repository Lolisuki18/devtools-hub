import { useSyncExternalStore } from "react";

/** false during SSR/prerender and hydration, true afterwards - for output that depends on the current time. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
