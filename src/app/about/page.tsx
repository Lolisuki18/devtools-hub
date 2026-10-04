import type { Metadata } from "next";

import { AboutContent } from "./about-content";

export const metadata: Metadata = {
  title: "Giới thiệu về Verdbench",
  description:
    "Verdbench là nền tảng tiện ích lập trình viên hiện đại, chạy 100% Client-Side trong trình duyệt với cam kết không thu thập dữ liệu và bảo mật tuyệt đối.",
  robots: {
    index: true,
    follow: true,
  },
};

export default function AboutPage() {
  return <AboutContent />;
}
