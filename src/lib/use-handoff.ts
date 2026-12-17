"use client";

import { useEffect, useRef } from "react";

import { consumeHandoff } from "./tool-handoff";

/** For tools without a ShareButton: applies text sent from another tool once, after mount. */
export function useHandoff(toolId: string, apply: (text: string) => void) {
  const applyRef = useRef(apply);
  useEffect(() => {
    applyRef.current = apply;
  });
  useEffect(() => {
    let cancelled = false;
    // async, so this is not a synchronous setState inside the effect body
    Promise.resolve().then(() => {
      if (cancelled) return;
      const text = consumeHandoff(toolId);
      if (text !== null) applyRef.current(text);
    });
    return () => {
      cancelled = true;
    };
  }, [toolId]);
}
