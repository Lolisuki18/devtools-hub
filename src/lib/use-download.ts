"use client";

import { useCallback } from "react";
import { toast } from "sonner";

import { useLanguage } from "@/components/language-provider";
import { downloadBlob } from "@/lib/download";

/**
 * Download helper shared by tools: saves text/Blob as a file and shows a localized toast.
 *
 *   const download = useDownload();
 *   download(json, "data.json", "application/json");
 */
export function useDownload() {
  const { dict } = useLanguage();
  return useCallback(
    (data: Blob | string, filename: string, mime?: string): boolean => {
      try {
        downloadBlob(data, filename, mime);
        toast.success(`${dict.common.downloaded} ${filename}`);
        return true;
      } catch {
        toast.error(dict.common.downloadErrorToast);
        return false;
      }
    },
    [dict]
  );
}
