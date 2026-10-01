"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, ExternalLink, ChevronDown, ChevronUp, Home } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    console.error("[DevForge Error Boundary]", error);
  }, [error]);

  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-6 px-4 py-16">
      {/* Ambient glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-64 overflow-hidden"
      >
        <div className="absolute left-1/2 -top-20 h-56 w-[400px] -translate-x-1/2 rounded-full bg-red-500/10 opacity-60 blur-3xl" />
      </div>

      <div className="w-full max-w-lg space-y-4">
        {/* Error card */}
        <div className="overflow-hidden rounded-2xl border border-red-500/30 bg-card shadow-lg">
          {/* Header */}
          <div className="flex items-center gap-3 border-b border-border/60 bg-red-500/5 px-5 py-4">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-red-500/15 text-red-500">
              <AlertTriangle className="size-5" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-foreground">
                Lỗi không mong muốn
              </h1>
              <p className="text-xs text-muted-foreground">
                Runtime Error — DevForge Error Boundary
              </p>
            </div>
            {error.digest && (
              <span className="ml-auto rounded-md border border-border/60 bg-muted px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                #{error.digest}
              </span>
            )}
          </div>

          {/* Body */}
          <div className="px-5 py-5 space-y-4">
            <p className="text-sm text-muted-foreground leading-relaxed">
              Rất tiếc, đã xảy ra lỗi trong quá trình hiển thị trang này. Hãy
              thử làm mới hoặc quay về trang chủ. Dữ liệu của bạn vẫn an toàn
              — mọi xử lý đều diễn ra 100% phía trình duyệt.
            </p>

            {/* Technical details collapsible */}
            <div className="rounded-xl border border-border/60 bg-muted/30 overflow-hidden">
              <button
                onClick={() => setShowDetails((v) => !v)}
                className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-semibold text-foreground/80 hover:bg-muted/60 transition-colors"
              >
                <span className="font-mono">Chi tiết kỹ thuật</span>
                {showDetails ? (
                  <ChevronUp className="size-3.5" />
                ) : (
                  <ChevronDown className="size-3.5" />
                )}
              </button>
              {showDetails && (
                <div className="border-t border-border/40 px-4 py-3 font-mono text-[11px] text-red-500 dark:text-red-400 break-all leading-relaxed bg-background/50">
                  <p className="font-bold mb-1">{error.name || "Error"}</p>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {error.message || "An unknown error occurred."}
                  </p>
                  {error.stack && (
                    <details className="mt-2">
                      <summary className="cursor-pointer text-muted-foreground/70 hover:text-muted-foreground">
                        Stack trace
                      </summary>
                      <pre className="mt-1 overflow-x-auto text-[10px] text-muted-foreground/60 whitespace-pre-wrap">
                        {error.stack}
                      </pre>
                    </details>
                  )}
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                onClick={() => reset()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors"
              >
                <RefreshCw className="size-4" />
                <span>Thử lại (Reset)</span>
              </button>

              <Link
                href="/"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-border/80 px-4 py-2.5 text-sm font-semibold text-foreground hover:border-emerald-500/40 hover:text-emerald-600 transition-colors"
              >
                <Home className="size-4" />
                <span>Về Trang chủ</span>
              </Link>

              <a
                href={`https://github.com/Lolisuki18/devtools-hub/issues/new?title=${encodeURIComponent(
                  `[Bug] ${error.name ?? "Error"}: ${(error.message ?? "").slice(0, 80)}`,
                )}&body=${encodeURIComponent(
                  `**Error digest:** ${error.digest ?? "N/A"}\n**Message:** ${error.message ?? "N/A"}\n\n**Steps to reproduce:**\n1. \n\n**Stack trace:**\n\`\`\`\n${(error.stack ?? "").slice(0, 500)}\n\`\`\``,
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border/80 px-4 py-2.5 text-sm font-semibold text-foreground hover:border-red-500/40 hover:text-red-500 transition-colors"
              >
                <ExternalLink className="size-3.5" />
                <span>Báo lỗi</span>
              </a>
            </div>
          </div>
        </div>

        {/* Privacy note */}
        <p className="text-center text-[11px] text-muted-foreground/70">
          Thông tin lỗi chỉ hiển thị cục bộ trên trình duyệt của bạn và không
          được gửi lên bất kỳ máy chủ nào của DevForge.
        </p>
      </div>
    </div>
  );
}
