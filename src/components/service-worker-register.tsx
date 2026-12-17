"use client";

import { useEffect } from "react";

import { toolsRegistry } from "@/lib/tools-registry";

/** Registers the offline service worker in production and pre-caches every tool page once idle. */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    let cancelled = false;
    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
        const ready = await navigator.serviceWorker.ready;
        if (cancelled) return;
        // Warming every page and its scripts downloads a few megabytes: skip it when the user asked to save data.
        const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
        if (connection?.saveData) return;
        const urls = ["/", ...toolsRegistry.map((t) => t.href), "/about", "/changelog", "/shortcuts"];
        (ready.active ?? registration.active)?.postMessage({ type: "PRECACHE", urls });
      } catch {
        // Offline support is a progressive enhancement; ignore registration failures.
      }
    };

    // Wait until the page is idle so precaching never competes with first paint.
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 2000));
    const id = idle(() => void register());
    return () => {
      cancelled = true;
      if (window.cancelIdleCallback && typeof id === "number") window.cancelIdleCallback(id);
    };
  }, []);

  return null;
}
