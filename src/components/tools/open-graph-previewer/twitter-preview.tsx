"use client";

import type { OgMetadata } from "@/lib/og-preview-utils";
import { getDisplayDomain } from "@/lib/og-preview-utils";
import { PreviewImage } from "@/components/tools/open-graph-previewer/preview-image";

interface TwitterPreviewProps {
  data: OgMetadata;
}

export function TwitterPreview({ data }: TwitterPreviewProps) {
  const domain = getDisplayDomain(data.baseUrl);

  return (
    <div className="mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-[#cfd9de] bg-white dark:border-[#38444d] dark:bg-black">
      <div className="aspect-[1.91/1] w-full bg-muted">
        <PreviewImage src={data.imageUrl} alt={data.title} className="rounded-none" />
      </div>
      <div className="p-3">
        <p className="truncate text-[13px] text-[#536471] dark:text-[#71767b]">{domain}</p>
        <p className="line-clamp-1 text-[15px] leading-snug text-[#0f1419] dark:text-[#e7e9ea]">
          {data.title || "Tiêu đề trang web"}
        </p>
        <p className="line-clamp-1 text-[13px] leading-snug text-[#536471] dark:text-[#71767b]">
          {data.description || "Mô tả trang web sẽ hiển thị ở đây."}
        </p>
      </div>
    </div>
  );
}
