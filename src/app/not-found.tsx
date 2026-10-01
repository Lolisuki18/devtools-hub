"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Search,
  Terminal,
  FileJson,
  Lock,
  Regex,
  Code2,
  Hash,
  GitCompare,
  FileText,
  KeyRound,
  XCircle,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";

const POPULAR_TOOLS = [
  { label: "JSON Formatter", href: "/json-formatter", icon: FileJson },
  { label: "Regex Tester", href: "/regex-tester", icon: Regex },
  { label: "JWT Decoder", href: "/jwt-decoder", icon: KeyRound },
  { label: "Base64 Encoder", href: "/base64-url-encoder", icon: Lock },
  { label: "cURL to Code", href: "/curl-to-code", icon: Code2 },
  { label: "UUID & Hash", href: "/uuid-hash-generator", icon: Hash },
  { label: "Text Diff", href: "/text-diff-checker", icon: GitCompare },
  { label: "Markdown Editor", href: "/markdown-editor", icon: FileText },
];

const ALL_TOOL_HREFS = POPULAR_TOOLS.map((t) => t.href);

export default function NotFoundPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const filtered = query.trim()
    ? POPULAR_TOOLS.filter((t) =>
        t.label.toLowerCase().includes(query.toLowerCase()),
      )
    : POPULAR_TOOLS;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const hit = POPULAR_TOOLS.find((t) =>
      t.label.toLowerCase().includes(query.toLowerCase()),
    );
    if (hit) router.push(hit.href);
  };

  return (
    <div className="relative flex min-h-full flex-col items-center justify-center gap-10 px-4 py-16">
      {/* Ambient glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 overflow-hidden"
      >
        <div
          className="absolute left-1/2 -top-32 h-72 w-[500px] -translate-x-1/2 rounded-full opacity-15 blur-3xl"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at center, var(--primary), transparent 70%)",
          }}
        />
      </div>

      {/* Terminal Card */}
      <div className="w-full max-w-2xl space-y-6">
        {/* Terminal header */}
        <div className="overflow-hidden rounded-xl border border-border/80 bg-card shadow-lg">
          {/* Traffic light bar */}
          <div className="flex items-center gap-2 border-b border-border/60 bg-muted/50 px-4 py-2.5">
            <span className="size-3 rounded-full bg-red-500/80" />
            <span className="size-3 rounded-full bg-yellow-500/80" />
            <span className="size-3 rounded-full bg-emerald-500/80" />
            <span className="ml-auto flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
              <Terminal className="size-3.5" />
              devforge ~ bash
            </span>
          </div>

          {/* Terminal body */}
          <div className="px-6 py-8 font-mono text-sm">
            <p className="text-muted-foreground/70">
              <span className="text-emerald-500">devforge</span>
              <span className="text-muted-foreground/50">@browser</span>
              <span className="text-muted-foreground/50">:~$ </span>
              <span className="text-foreground">GET {"{requested_path}"}</span>
            </p>
            <div className="mt-4 space-y-1">
              <p className="flex items-center gap-1.5 text-red-400">
                <XCircle className="size-3.5 shrink-0" />
                <span>Error: Route not found (HTTP 404)</span>
              </p>
              <p className="text-muted-foreground/70">
                → The requested path does not exist in this workspace.
              </p>
              <p className="text-muted-foreground/70">
                → Verify the URL or navigate back to the dashboard.
              </p>
            </div>
            <div className="mt-6 flex items-end gap-1">
              <span className="text-emerald-500">devforge</span>
              <span className="text-muted-foreground/50">@browser</span>
              <span className="text-muted-foreground/50">:~$ </span>
              <span className="animate-pulse text-foreground">▌</span>
            </div>
          </div>
        </div>

        {/* 404 label */}
        <div className="flex flex-col items-center gap-2 text-center">
          <p className="text-8xl font-black tracking-tight text-transparent bg-clip-text"
            style={{ backgroundImage: "var(--gradient-brand)" }}>
            404
          </p>
          <p className="text-lg font-semibold text-foreground">
            Trang không tồn tại
          </p>
          <p className="text-sm text-muted-foreground max-w-sm">
            Đường dẫn bạn yêu cầu không tìm thấy. Hãy thử tìm kiếm công cụ
            hoặc quay về trang chủ.
          </p>
        </div>

        {/* Quick Search */}
        <form onSubmit={handleSearch} className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            id="not-found-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm công cụ (JSON, Regex, JWT…)"
            className="w-full rounded-xl border border-border/80 bg-background py-3 pl-10 pr-4 text-sm placeholder:text-muted-foreground/60 focus:border-emerald-500/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
          />
        </form>

        {/* Popular Tools Grid */}
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {query.trim() && filtered.length > 0
              ? `${filtered.length} kết quả`
              : query.trim()
              ? "Không tìm thấy"
              : "Công cụ phổ biến"}
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {filtered.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="group flex flex-col items-center gap-2 rounded-xl border border-border/70 bg-card/60 p-3.5 text-center text-xs font-medium text-foreground/80 transition-all hover:border-emerald-500/40 hover:bg-emerald-500/5 hover:text-emerald-600 dark:hover:text-emerald-400 hover:shadow-sm"
                >
                  <Icon className="size-5 text-muted-foreground group-hover:text-emerald-500 transition-colors" />
                  <span>{tool.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500 transition-colors sm:w-auto"
          >
            <BrandLogo size={16} withGlow={false} className="brightness-0 invert" />
            <span>Quay về Trang chủ DevForge</span>
          </Link>
          <button
            onClick={() => router.back()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border/80 px-6 py-3 text-sm font-semibold text-foreground hover:border-emerald-500/40 hover:text-emerald-600 transition-colors sm:w-auto"
          >
            <ArrowLeft className="size-4" />
            <span>Trang trước</span>
          </button>
        </div>
      </div>
    </div>
  );
}
