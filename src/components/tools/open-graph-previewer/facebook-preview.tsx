"use client";

import { useLanguage } from "@/components/language-provider";
import type { OgMetadata } from "@/lib/og-preview-utils";
import { getDisplayDomain } from "@/lib/og-preview-utils";
import { PreviewImage } from "@/components/tools/open-graph-previewer/preview-image";

interface FacebookPreviewProps {
  data: OgMetadata;
}

export function FacebookPreview({ data }: FacebookPreviewProps) {
  const { language } = useLanguage();
  const domain = getDisplayDomain(data.baseUrl);

  return (
    <div className="mx-auto w-full max-w-md overflow-hidden rounded-lg border border-[#dadde1] bg-white shadow-sm dark:border-[#3e4042] dark:bg-[#242526]">
      <div className="aspect-[1.91/1] w-full bg-muted">
        <PreviewImage src={data.imageUrl} alt={data.title} className="rounded-none" />
      </div>
      <div className="border-t border-[#dadde1] bg-[#f0f2f5] p-3 dark:border-[#3e4042] dark:bg-[#3a3b3c]">
        <p className="truncate text-[11px] uppercase tracking-wide text-[#65676b] dark:text-[#b0b3b8]">
          {domain}
        </p>
        <p className="mt-0.5 line-clamp-1 text-[15px] font-semibold leading-snug text-[#050505] dark:text-[#e4e6eb]">
          {data.title || (language === "vi" ? "Tiêu đề trang web" : "Page title")}
        </p>
        <p className="line-clamp-1 text-[13px] leading-snug text-[#65676b] dark:text-[#b0b3b8]">
          {data.description || (language === "vi" ? "Mô tả trang web sẽ hiển thị ở đây." : "The page description will appear here.")}
        </p>
      </div>
    </div>
  );
}
