"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { useLanguage } from "@/components/language-provider";

/**
 * Clipboard helper shared by every tool: copies text, shows the localized toast and tracks which
 * item was copied last (`copiedKey`) so buttons can flash a check mark for ~1.5s.
 */
export function useCopy(resetMs = 1500) {
  const { dict } = useLanguage();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const copy = useCallback(
    async (text: string, key?: string): Promise<boolean> => {
      try {
        await navigator.clipboard.writeText(text);
        toast.success(dict.common.copiedToast);
        if (key !== undefined) {
          setCopiedKey(key);
          if (timer.current) clearTimeout(timer.current);
          timer.current = setTimeout(() => setCopiedKey(null), resetMs);
        }
        return true;
      } catch {
        toast.error(dict.common.copyErrorToast);
        return false;
      }
    },
    [dict, resetMs]
  );

  return { copy, copiedKey };
}
