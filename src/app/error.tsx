"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  captureError,
  getLocalErrors,
  getReportEndpoint,
  hasReportConsent,
  sendErrorReport,
  setReportConsent,
  type ErrorReport,
} from "@/lib/error-report";
import {
  AlertTriangle,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Home,
  Copy,
  Check,
  X,
  Send,
} from "lucide-react";

import { STRINGS } from "./error.strings";
import { CONTACT_TELEGRAM_LABEL, CONTACT_TELEGRAM_URL } from "@/lib/contact";
import { TelegramQrButton } from "@/components/shared/telegram-contact";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { useLanguage } from "@/components/language-provider";

const SUPPORT_CONTACT = CONTACT_TELEGRAM_LABEL;

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const ui = useToolStrings(STRINGS);
  const { language } = useLanguage();
  const [showDetails, setShowDetails] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [copiedTemplate, setCopiedTemplate] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [userNotes, setUserNotes] = useState("");
  // Anonymous reporting is opt-in and only offered when the deployment configured an endpoint.
  const reportEndpoint = getReportEndpoint();
  const [reportConsent, setReportConsent_] = useState(false);
  const [copiedLog, setCopiedLog] = useState(false);
  const reportRef = useRef<ErrorReport | null>(null);

  useEffect(() => {
    // Keep a local record of this crash (never leaves the browser unless the visitor opted in).
    reportRef.current = captureError(error, document.documentElement.lang || "vi");
    const id = setTimeout(() => setReportConsent_(hasReportConsent()), 0);
    return () => clearTimeout(id);
  }, [error]);

  const handleConsentChange = (granted: boolean) => {
    setReportConsent_(granted);
    setReportConsent(granted);
    if (granted && reportRef.current) sendErrorReport(reportRef.current);
  };

  const handleCopyLog = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(getLocalErrors(), null, 2));
      setCopiedLog(true);
      setTimeout(() => setCopiedLog(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  useEffect(() => {
    console.error("[Verdbench Error Boundary]", error);
  }, [error]);

  const currentUrl = typeof window !== "undefined" ? window.location.href : "N/A";
  const userAgent = typeof navigator !== "undefined" ? navigator.userAgent : "N/A";
  const timestamp = new Date().toLocaleString(language === "vi" ? "vi-VN" : "en-US", {
    timeZoneName: "short",
  });

  // Complete pre-filled email template for the user
  const emailTemplate = useMemo(() => {
    if (language !== "vi") {
      return `Hello Verdbench developer,

I ran into a problem while using the app. Details:

---
[1. WHAT I WAS DOING]
${userNotes.trim() || "- Before the error: (for example: clicked a convert button, pasted data, opened a tool...)"}
- Expected: the page works without crashing.

---
[2. SYSTEM INFORMATION]
- Page (URL): ${currentUrl}
- Time: ${timestamp}
- Error name: ${error.name || "Error"}
- Message: ${error.message || "An unknown error occurred."}
- Digest: ${error.digest || "N/A"}
- Browser and device: ${userAgent}

---
[3. STACK TRACE]
${(error.stack || "No stack trace available.").slice(0, 1500)}
`;
    }
    return `Kính gửi đội ngũ phát triển Verdbench,

Tôi gặp phải sự cố khi sử dụng ứng dụng. Dưới đây là thông tin chi tiết:

---
[1. MÔ TẢ THAO TÁC GÂY LỖI]
${userNotes.trim() ? userNotes.trim() : "- Thao tác trước khi lỗi xảy ra: (Ví dụ: đang nhấn nút chuyển đổi, dán dữ liệu, mở công cụ...)"}
- Kết quả mong muốn: Trang hoạt động bình thường, không bị crash.

---
[2. THÔNG TIN HỆ THỐNG TỰ ĐỘNG]
- Trang gặp sự cố (URL): ${currentUrl}
- Thời gian xảy ra lỗi: ${timestamp}
- Tên lỗi (Error Name): ${error.name || "Error"}
- Thông báo lỗi (Message): ${error.message || "An unknown error occurred."}
- Mã phân loại lỗi (Digest): ${error.digest || "N/A"}
- Trình duyệt & Thiết bị: ${userAgent}

---
[3. CHI TIẾT KỸ THUẬT (STACK TRACE)]
${(error.stack || "Không có stack trace khả dụng.").slice(0, 1500)}
`;
  }, [error, currentUrl, timestamp, userAgent, userNotes, language]);

  const handleCopyTemplate = async () => {
    try {
      await navigator.clipboard.writeText(emailTemplate);
      setCopiedTemplate(true);
      setTimeout(() => setCopiedTemplate(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SUPPORT_CONTACT);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Fallback
    }
  };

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
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-red-500/15 text-red-800 dark:text-red-400">
              <AlertTriangle className="size-5" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-foreground">
                {ui.heading}
              </h1>
              <p className="text-xs text-muted-foreground">
                Runtime Error — Verdbench Error Boundary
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
              {ui.body}
            </p>

            {/* Technical details collapsible */}
            <div className="rounded-xl border border-border/60 bg-muted/30 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowDetails((v) => !v)}
                className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-semibold text-foreground/80 hover:bg-muted/60 transition-colors cursor-pointer"
              >
                <span className="font-mono">{ui.technicalDetails}</span>
                {showDetails ? (
                  <ChevronUp className="size-3.5" />
                ) : (
                  <ChevronDown className="size-3.5" />
                )}
              </button>
              {showDetails && (
                <div className="border-t border-border/40 px-4 py-3 font-mono text-[11px] text-red-700 dark:text-red-400 break-all leading-relaxed bg-background/50">
                  <p className="font-bold mb-1">{error.name || "Error"}</p>
                  <p className="text-muted-foreground whitespace-pre-wrap">
                    {error.message || "An unknown error occurred."}
                  </p>
                  {error.stack && (
                    <details className="mt-2">
                      <summary className="cursor-pointer text-muted-foreground hover:text-muted-foreground">
                        Stack trace
                      </summary>
                      <pre className="mt-1 overflow-x-auto text-[10px] text-muted-foreground whitespace-pre-wrap">
                        {error.stack}
                      </pre>
                    </details>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleCopyLog}
              className="text-[11px] font-medium text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
            >
              {copiedLog ? ui.copiedLog : ui.copyLog}
            </button>

            {/* Action buttons */}
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => reset()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition-colors cursor-pointer"
              >
                <RefreshCw className="size-4" />
                <span>{ui.retry}</span>
              </button>

              <Link
                href="/"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-border/80 px-4 py-2.5 text-sm font-semibold text-foreground hover:border-emerald-500/40 hover:text-emerald-600 transition-colors"
              >
                <Home className="size-4" />
                <span>{ui.goHome}</span>
              </Link>

              <button
                type="button"
                onClick={() => setShowReportModal(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border/80 px-4 py-2.5 text-sm font-semibold text-foreground hover:border-red-500/40 hover:text-red-500 transition-colors cursor-pointer"
              >
                <Send className="size-3.5 text-red-700 dark:text-red-400" />
                <span>{ui.report}</span>
              </button>
            </div>
          </div>
        </div>

        {reportEndpoint && (
          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border/60 bg-card px-4 py-3 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={reportConsent}
              onChange={(e) => handleConsentChange(e.target.checked)}
              className="mt-0.5 size-3.5 accent-emerald-700"
            />
            <span>
              {ui.consent}
            </span>
          </label>
        )}

        {/* Privacy note */}
        <p className="text-center text-[11px] text-muted-foreground">
          {ui.privacyNote}
        </p>
      </div>

      {/* Bug Report Template Modal */}
      {showReportModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-xs animate-in fade-in-0 duration-150"
        >
          <div className="relative w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl border border-border bg-card shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border/70 bg-muted/40 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-800 dark:text-emerald-400">
                  <Send className="size-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    {ui.modalTitle}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {ui.modalSub}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                title={ui.closeWindow}
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 space-y-4 overflow-y-auto">
              {/* Recipient info */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/20 px-3.5 py-2.5 text-xs">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <span className="font-semibold text-foreground">{ui.sendTo}</span>
                  <code className="font-mono text-emerald-700 dark:text-emerald-400 font-bold">
                    {SUPPORT_CONTACT}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-background px-2 py-1 text-[11px] font-medium text-foreground hover:border-emerald-500/50 hover:text-emerald-600 transition-colors cursor-pointer"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
                      <span>{ui.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3" />
                      <span>{ui.copyContact}</span>
                    </>
                  )}
                </button>
                <TelegramQrButton />
              </div>

              {/* Optional user notes */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground flex items-center justify-between">
                  <span>{ui.notesLabel}</span>
                  <span className="text-[10px] text-muted-foreground font-normal">
                    {ui.notesHint}
                  </span>
                </label>
                <input
                  type="text"
                  value={userNotes}
                  onChange={(e) => setUserNotes(e.target.value)}
                  placeholder={ui.notesPlaceholder}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Template preview */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-foreground">
                    {ui.templateLabel}
                  </label>
                  <span className="text-[10px] text-muted-foreground">
                    {ui.templateHint}
                  </span>
                </div>
                <div className="relative">
                  <pre className="h-44 overflow-y-auto rounded-xl border border-border/70 bg-muted/40 p-3 font-mono text-[11px] leading-relaxed text-muted-foreground whitespace-pre-wrap select-all">
                    {emailTemplate}
                  </pre>
                </div>
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-2.5 border-t border-border/70 bg-muted/30 px-5 py-3.5">
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="w-full sm:w-auto px-4 py-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                {ui.close}
              </button>

              <div className="flex w-full sm:w-auto items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyTemplate}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl border border-border/80 bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:border-emerald-500/50 hover:text-emerald-600 transition-colors cursor-pointer"
                >
                  {copiedTemplate ? (
                    <>
                      <Check className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                      <span>{ui.copiedTemplate}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" />
                      <span>{ui.copyTemplate}</span>
                    </>
                  )}
                </button>

                <a
                  href={CONTACT_TELEGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => void handleCopyTemplate()}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-500 transition-colors"
                >
                  <Send className="size-3.5" />
                  <span>{ui.openTelegram}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
