import type { Metadata } from "next";
import { ChangelogContent } from "./changelog-content";

export const metadata: Metadata = {
  title: "Changelog — Lịch sử cập nhật",
  description:
    "Theo dõi lịch sử phát triển, tính năng mới, sửa lỗi và cải tiến hiệu năng của Verdbench qua từng phiên bản.",
  robots: { index: true, follow: true },
};

export default function ChangelogPage() {
  return <ChangelogContent />;
}
