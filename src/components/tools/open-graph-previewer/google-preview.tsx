"use client";

import { Globe } from "lucide-react";

import { useLanguage } from "@/components/language-provider";
import type { OgMetadata } from "@/lib/og-preview-utils";
import { getDisplayDomain } from "@/lib/og-preview-utils";

interface GooglePreviewProps {
  data: OgMetadata;
}

export function GooglePreview({ data }: GooglePreviewProps) {
  const { language } = useLanguage();
  const domain = getDisplayDomain(data.baseUrl);
  const path = (() => {
    try {
      const url = new URL(data.baseUrl);
      return url.pathname === "/" ? "" : url.pathname;
    } catch {
      return "";
    }
  })();

  return (
    <div className="mx-auto w-full max-w-xl rounded-lg bg-white p-4 font-sans shadow-sm dark:bg-[#1f1f1f]">
      <div className="mb-1 flex items-center gap-2.5">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#f1f3f4] dark:bg-[#3c4043]">
          <Globe className="size-3.5 text-[#5f6368] dark:text-[#9aa0a6]" />
        </div>
        <div className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-sm text-[#202124] dark:text-[#e8eaed]">{domain}</span>
          <span className="truncate text-xs text-[#4d5156] dark:text-[#9aa0a6]">
            {data.baseUrl}
            {path}
          </span>
        </div>
      </div>
      <p className="mb-0.5 line-clamp-1 text-xl leading-snug text-[#1a0dab] hover:underline dark:text-[#8ab4f8]">
        {data.title || (language === "vi" ? "Tiêu đề trang web" : "Page title")}
      </p>
      <p className="line-clamp-2 text-sm leading-relaxed text-[#4d5156] dark:text-[#bdc1c6]">
        {data.description || (language === "vi" ? "Mô tả trang web sẽ hiển thị ở đây." : "The page description will appear here.")}
      </p>
    </div>
  );
}
