import type { Metadata } from "next";

import { ShortcutsContent } from "./shortcuts-content";

export const metadata: Metadata = {
  title: "Phím tắt bàn phím — Keyboard Shortcuts",
  description:
    "Toàn bộ phím tắt bàn phím của Verdbench: mở nhanh công cụ, điều hướng, Command Palette và tìm kiếm giúp tăng tốc workflow lập trình viên.",
  robots: { index: true, follow: true },
};

export default function ShortcutsPage() {
  return <ShortcutsContent />;
}
