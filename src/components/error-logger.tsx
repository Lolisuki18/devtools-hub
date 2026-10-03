"use client";

import { useEffect } from "react";

import { useLanguage } from "@/components/language-provider";
import { captureError } from "@/lib/error-report";

/** Records uncaught errors and unhandled promise rejections in the local log (and reports them if the visitor opted in). */
export function ErrorLogger() {
  const { language } = useLanguage();

  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      captureError(event.error ?? { name: "Error", message: event.message }, language);
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      captureError(
        reason instanceof Error ? reason : { name: "UnhandledRejection", message: String(reason) },
        language
      );
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, [language]);

  return null;
}
