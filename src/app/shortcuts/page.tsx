import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Keyboard,
  FileJson,
  Code2,
  Terminal,
  Hash,
  Lock,
  KeyRound,
  FileText,
  Regex,
  GitCompare,
  Command,
  Search,
  Sun,
  Monitor,
  Globe2,
  ChevronDown,
  CornerDownLeft,
  Slash,
} from "lucide-react";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata: Metadata = {
  title: "Phím tắt bàn phím — Keyboard Shortcuts",
  description:
    "Toàn bộ phím tắt bàn phím của DevForge: mở nhanh công cụ, điều hướng, Command Palette, đổi theme và ngôn ngữ giúp tăng tốc workflow lập trình viên.",
  robots: { index: true, follow: true },
};

interface Shortcut {
  keys: string[];
  description: string;
  vi?: boolean;
}

interface ShortcutSection {
  title: string;
  icon: typeof Keyboard;
  shortcuts: Shortcut[];
}

const SHORTCUT_SECTIONS: ShortcutSection[] = [
  {
    title: "Mở nhanh công cụ",
    icon: Command,
    shortcuts: [
      { keys: ["⌘", "1"], description: "Kiểm tra & Định dạng JSON" },
      { keys: ["⌘", "2"], description: "Chuyển JSON sang Code" },
      { keys: ["⌘", "3"], description: "Chuyển cURL sang Code" },
      { keys: ["⌘", "4"], description: "UUID / ULID & Mã băm" },
      { keys: ["⌘", "5"], description: "Mã hóa / Giải mã Base64" },
      { keys: ["⌘", "6"], description: "Giải mã Token JWT" },
      { keys: ["⌘", "7"], description: "Trình soạn thảo Markdown" },
      { keys: ["⌘", "8"], description: "Kiểm tra Biểu thức Regex" },
      { keys: ["⌘", "9"], description: "So sánh & Tìm khác biệt Text" },
    ],
  },
  {
    title: "Điều hướng & Giao diện",
    icon: Keyboard,
    shortcuts: [
      { keys: ["⌘", "K"], description: "Mở Command Palette — tìm kiếm công cụ nhanh" },
      { keys: ["Esc"], description: "Đóng Command Palette / modal đang mở" },
      { keys: ["⌘", "B"], description: "Thu / Mở Sidebar điều hướng bên trái" },
      { keys: ["⌘", "Shift", "L"], description: "Chuyển đổi Dark / Light mode" },
      { keys: ["⌘", "Shift", "V"], description: "Chuyển ngôn ngữ Tiếng Việt ↔ English" },
    ],
  },
  {
    title: "JSON Formatter (⌘1)",
    icon: FileJson,
    shortcuts: [
      { keys: ["⌘", "Enter"], description: "Format & Prettify JSON ngay lập tức" },
      { keys: ["⌘", "Shift", "M"], description: "Minify / nén JSON thành 1 dòng" },
      { keys: ["⌘", "Shift", "C"], description: "Sao chép toàn bộ output vào clipboard" },
      { keys: ["⌘", "Shift", "X"], description: "Xóa sạch toàn bộ nội dung editor" },
    ],
  },
  {
    title: "Regex Tester (⌘8)",
    icon: Regex,
    shortcuts: [
      { keys: ["⌘", "Enter"], description: "Chạy kiểm tra Regex ngay lập tức" },
      { keys: ["⌘", "G"], description: "Bật / tắt flag global (g)" },
      { keys: ["⌘", "I"], description: "Bật / tắt flag case-insensitive (i)" },
      { keys: ["⌘", "M"], description: "Bật / tắt flag multiline (m)" },
    ],
  },
  {
    title: "Markdown Editor (⌘7)",
    icon: FileText,
    shortcuts: [
      { keys: ["⌘", "B"], description: "In đậm văn bản được chọn (**bold**)" },
      { keys: ["⌘", "I"], description: "In nghiêng văn bản được chọn (*italic*)" },
      { keys: ["⌘", "Shift", "K"], description: "Chèn liên kết [text](url)" },
      { keys: ["⌘", "Enter"], description: "Bật / tắt chế độ toàn màn hình Preview" },
    ],
  },
  {
    title: "Command Palette",
    icon: Search,
    shortcuts: [
      { keys: ["↑", "↓"], description: "Di chuyển lên / xuống danh sách kết quả" },
      { keys: ["Enter"], description: "Mở công cụ đang được chọn" },
      { keys: ["Esc"], description: "Đóng Command Palette" },
      { keys: ["Tab"], description: "Tự động điền từ khóa gợi ý" },
    ],
  },
];

const TOOL_ICONS: Record<string, typeof Keyboard> = {
  "⌘1": FileJson,
  "⌘2": Code2,
  "⌘3": Terminal,
  "⌘4": Hash,
  "⌘5": Lock,
  "⌘6": KeyRound,
  "⌘7": FileText,
  "⌘8": Regex,
  "⌘9": GitCompare,
};

function Kbd({ children }: { children: string }) {
  return (
    <kbd className="inline-flex h-7 min-w-[28px] items-center justify-center rounded-md border border-border/80 bg-muted px-2 font-mono text-[11px] font-semibold text-foreground shadow-[0_2px_0_0_hsl(var(--border))]">
      {children}
    </kbd>
  );
}

export default function ShortcutsPage() {
  return (
    <div className="relative mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 md:py-12">
      {/* Back to home */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-border/80 bg-background/80 px-3.5 py-1.5 text-xs font-semibold text-foreground hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-600 transition-all shadow-xs"
        >
          <ArrowLeft className="size-3.5" />
          <span>Quay về trang chủ</span>
        </Link>
        <span className="hidden text-xs text-muted-foreground sm:inline">
          DevForge • Keyboard Shortcuts
        </span>
      </div>

      {/* Page header */}
      <div className="space-y-3 border-b border-border/60 pb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          <Keyboard className="size-3.5" />
          <span>Keyboard Shortcuts Reference</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Phím tắt bàn phím
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
          Nắm vững các phím tắt để điều hướng và sử dụng DevForge nhanh như gió.
          Tất cả phím tắt hoạt động trên cả macOS (⌘) và Windows/Linux (Ctrl).
        </p>
        {/* Platform note */}
        <div className="inline-flex items-center gap-1.5 rounded-lg border border-border/60 bg-muted/50 px-3 py-1.5 text-[11px] text-muted-foreground">
          <Monitor className="size-3.5" />
          <span>
            Trên <strong>Windows / Linux</strong>: thay <kbd className="font-mono text-[10px]">⌘</kbd> bằng <kbd className="font-mono text-[10px]">Ctrl</kbd>
          </span>
        </div>
      </div>

      {/* Quick launch grid — visual highlight */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          <Command className="size-5 text-emerald-600 dark:text-emerald-400" />
          Mở nhanh 9 công cụ (⌘1 – ⌘9)
        </h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {SHORTCUT_SECTIONS[0].shortcuts.map((sc, idx) => {
            const numKey = sc.keys.join("").replace("⌘", "⌘");
            const Icon = TOOL_ICONS[numKey] ?? Keyboard;
            return (
              <div
                key={idx}
                className="group flex items-center gap-3 rounded-xl border border-border/70 bg-card/60 p-3.5 hover:border-emerald-500/30 hover:bg-emerald-500/5 transition-all"
              >
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <Icon className="size-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-foreground/90">
                    {sc.description}
                  </p>
                  <div className="mt-1 flex items-center gap-1">
                    {sc.keys.map((k) => (
                      <Kbd key={k}>{k}</Kbd>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Remaining sections */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {SHORTCUT_SECTIONS.slice(1).map((section) => {
          const Icon = section.icon;
          return (
            <section
              key={section.title}
              className="space-y-3 rounded-xl border border-border/70 bg-card/50 p-5"
            >
              <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
                <Icon className="size-4 text-emerald-600 dark:text-emerald-400" />
                {section.title}
              </h2>
              <ul className="space-y-2.5">
                {section.shortcuts.map((sc, idx) => (
                  <li key={idx} className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-foreground/80 leading-relaxed">
                      {sc.description}
                    </span>
                    <div className="flex shrink-0 items-center gap-1">
                      {sc.keys.map((k) => (
                        <Kbd key={k}>{k}</Kbd>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {/* Tips */}
      <section className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 via-card/80 to-background p-5 sm:p-6 space-y-3">
        <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
          <Slash className="size-4 text-emerald-600 dark:text-emerald-400" />
          Mẹo sử dụng hiệu quả
        </h2>
        <ul className="space-y-2 text-xs text-muted-foreground leading-relaxed">
          <li className="flex items-start gap-2">
            <CornerDownLeft className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
            <span>
              Nhấn <Kbd>⌘K</Kbd> để mở <strong className="text-foreground">Command Palette</strong> — cách nhanh nhất để tìm bất kỳ công cụ nào chỉ bằng từ khóa.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <ChevronDown className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
            <span>
              Khi ở trong Command Palette, dùng <Kbd>↑</Kbd> <Kbd>↓</Kbd> để điều hướng, <Kbd>Enter</Kbd> để mở công cụ.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Sun className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
            <span>
              Đổi theme nhanh bằng <Kbd>⌘</Kbd><Kbd>Shift</Kbd><Kbd>L</Kbd> — DevForge ghi nhớ lựa chọn của bạn vào localStorage.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <Globe2 className="mt-0.5 size-3.5 shrink-0 text-emerald-500" />
            <span>
              Chuyển ngôn ngữ <Kbd>⌘</Kbd><Kbd>Shift</Kbd><Kbd>V</Kbd> để xem giao diện bằng Tiếng Việt hoặc English.
            </span>
          </li>
        </ul>
      </section>

      {/* Footer nav */}
      <div className="flex items-center justify-between border-t border-border/60 pt-6 text-xs text-muted-foreground">
        <Link
          href="/"
          className="text-emerald-600 dark:text-emerald-400 hover:underline font-medium"
        >
          ← Quay lại Bảng điều khiển
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/changelog" className="hover:text-foreground hover:underline transition-colors">
            Changelog
          </Link>
          <span>•</span>
          <Link href="/about" className="hover:text-foreground hover:underline transition-colors">
            Giới thiệu
          </Link>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
