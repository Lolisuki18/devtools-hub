import type { Metadata } from "next";

import { pageMetadata } from "@/lib/seo";
import { ChangelogContent } from "./changelog-content";

export const metadata: Metadata = pageMetadata({
  title: "Changelog — Lịch sử cập nhật",
  description:
    "Theo dõi lịch sử phát triển, tính năng mới, sửa lỗi và cải tiến hiệu năng của Verdbench qua từng phiên bản.",
  path: "/changelog",
});

export default function ChangelogPage() {
  return <ChangelogContent />;
}
