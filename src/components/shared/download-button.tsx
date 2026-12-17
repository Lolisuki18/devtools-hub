"use client";

import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useDownload } from "@/lib/use-download";

interface DownloadButtonProps {
  /** Text to save; the button is disabled while it is empty. */
  content: string | null | undefined;
  filename: string;
  mime?: string;
  className?: string;
}

/** Header-style "Download" button that saves `content` as `filename` (see useDownload). */
export function DownloadButton({ content, filename, mime, className }: DownloadButtonProps) {
  const { dict } = useLanguage();
  const download = useDownload();
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => content && download(content, filename, mime)}
      disabled={!content}
      className={className ?? "gap-1.5"}
    >
      <Download className="size-3.5" />
      <span className="sr-only sm:not-sr-only">{dict.common.download}</span>
    </Button>
  );
}
