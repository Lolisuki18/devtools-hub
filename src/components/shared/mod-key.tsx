"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** "⌘" on Apple devices, "Ctrl" elsewhere (and in the server HTML). */
export function useModKey(): "⌘" | "Ctrl" {
  return useSyncExternalStore(subscribe, () => (/Mac|iPhone|iPad/i.test(navigator.platform) ? "⌘" : "Ctrl"), () => "Ctrl");
}

/** Prefix of a shortcut hint: "⌘" (⌘K) or "Ctrl+" (Ctrl+K). */
export function useModPrefix(): string {
  const key = useModKey();
  return key === "⌘" ? key : `${key}+`;
}

export function ModKey() {
  return <>{useModPrefix()}</>;
}
