"use client";

import { useCallback, useEffect, useRef, useState, type DragEvent } from "react";
import { Copy, Eraser, ExternalLink, Eye, EyeOff, ImageUp, type LucideIcon } from "lucide-react";

import { STRINGS } from "./qr-code-reader.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import { cn } from "@/lib/utils";
import { classifyQrContent, decodeQrFromImage, QrImageError, type QrContent } from "@/lib/qr-code-reader-utils";

interface QrCodeReaderProps {
  icon: LucideIcon;
}

const MAX_BYTES = 15 * 1024 * 1024;

type Scan =
  | { status: "idle" }
  | { status: "scanning" }
  | { status: "error"; error: "notFound" | "notImage" | "tooBig" }
  | { status: "done"; text: string; content: QrContent };

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-0.5 sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-3">
      <dt className="text-[11px] font-medium text-muted-foreground">{label}</dt>
      <dd className="break-all font-mono text-xs">{children}</dd>
    </div>
  );
}

export function QrCodeReader({ icon }: QrCodeReaderProps) {
  const { dict } = useLanguage();
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();

  const [scan, setScan] = useState<Scan>({ status: "idle" });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  // Only the latest scan may update the screen when several images are dropped quickly.
  const runId = useRef(0);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFile = useCallback(async (file: Blob) => {
    const id = ++runId.current;
    setShowPassword(false);
    setPreviewUrl(URL.createObjectURL(file));
    if (file.size > MAX_BYTES) {
      setScan({ status: "error", error: "tooBig" });
      return;
    }
    setScan({ status: "scanning" });
    try {
      const decoded = await decodeQrFromImage(file);
      if (id !== runId.current) return;
      setScan(decoded ? { status: "done", text: decoded.text, content: classifyQrContent(decoded.text) } : { status: "error", error: "notFound" });
    } catch (e) {
      if (id !== runId.current) return;
      setScan({ status: "error", error: e instanceof QrImageError ? "notImage" : "notFound" });
    }
  }, []);

  // Pasting an image anywhere on the page scans it.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = Array.from(e.clipboardData?.items ?? []).find((i) => i.kind === "file" && i.type.startsWith("image/"));
      const file = item?.getAsFile();
      if (file) {
        e.preventDefault();
        void handleFile(file);
      }
    };
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
  }, [handleFile]);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const reset = () => {
    runId.current++;
    setScan({ status: "idle" });
    setPreviewUrl(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const content = scan.status === "done" ? scan.content : null;
  const typeLabel = !content
    ? ""
    : { url: ui.typeUrl, wifi: ui.typeWifi, email: ui.typeEmail, phone: ui.typePhone, text: ui.typeText }[content.kind];

  return (
    <ToolLayout
      title={ui.title}
      description={ui.description}
      icon={icon}
      actions={
        <Button variant="ghost" size="sm" onClick={reset} className="gap-1.5 text-muted-foreground hover:text-foreground">
          <Eraser className="size-3.5" />
          <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
        </Button>
      }
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-2">
        <section className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={cn(
              "flex min-h-[160px] flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-4 text-center transition-colors",
              dragging ? "border-emerald-500 bg-emerald-500/10" : "border-border hover:border-emerald-500/50 hover:bg-muted/30"
            )}
          >
            <ImageUp className="size-6 text-muted-foreground" />
            <span className="text-xs font-semibold text-foreground">{ui.dropTitle}</span>
            <span className="max-w-sm text-[11px] text-muted-foreground">{ui.dropHint}</span>
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            aria-label={ui.chooseFile}
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleFile(file);
            }}
          />
          {previewUrl && (
            <figure className="flex flex-col gap-1.5">
              <figcaption className="text-xs font-semibold text-foreground">{ui.preview}</figcaption>
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL preview */}
              <img src={previewUrl} alt={ui.preview} className="max-h-72 w-auto max-w-full self-start rounded-lg border border-border/80 bg-white object-contain" />
            </figure>
          )}
        </section>

        <section className="flex flex-col gap-3" aria-live="polite">
          <h3 className="text-xs font-semibold text-foreground">{ui.result}</h3>
          {scan.status === "idle" && <p className="text-xs text-muted-foreground">{ui.empty}</p>}
          {scan.status === "scanning" && <p className="text-xs text-muted-foreground">{ui.scanning}</p>}
          {scan.status === "error" && (
            <p role="alert" className="text-xs text-red-500">
              {scan.error === "notFound" ? ui.notFound : scan.error === "notImage" ? ui.notImage : ui.tooBig}
            </p>
          )}
          {scan.status === "done" && content && (
            <article className="flex flex-col gap-3 rounded-lg border border-border/80 bg-muted/20 p-3">
              <dl className="flex flex-col gap-2">
                <Row label={ui.type}>{typeLabel}</Row>
                {content.kind === "wifi" && (
                  <>
                    <Row label={ui.ssid}>{content.ssid}</Row>
                    <Row label={ui.security}>{content.security}</Row>
                    <Row label={ui.hidden}>{content.hidden ? ui.yes : ui.no}</Row>
                    <Row label={ui.password}>
                      <span className="inline-flex items-center gap-1.5">
                        {content.password ? (showPassword ? content.password : "••••••••") : "-"}
                        {content.password && (
                          <Button variant="ghost" size="icon-sm" className="size-6" aria-label={showPassword ? ui.hidePassword : ui.showPassword} onClick={() => setShowPassword((v) => !v)}>
                            {showPassword ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
                          </Button>
                        )}
                      </span>
                    </Row>
                  </>
                )}
                {content.kind === "email" && (
                  <>
                    <Row label={ui.emailTo}>{content.to}</Row>
                    {content.subject && <Row label={ui.emailSubject}>{content.subject}</Row>}
                    {content.body && <Row label={ui.emailBody}>{content.body}</Row>}
                  </>
                )}
                {content.kind === "phone" && <Row label={ui.phone}>{content.number}</Row>}
                <Row label={ui.rawData}>
                  <pre className="whitespace-pre-wrap break-all">{scan.text}</pre>
                </Row>
              </dl>
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => copy(scan.text)} className="gap-1.5">
                  <Copy className="size-3.5" />
                  {ui.copy}
                </Button>
                {content.kind === "url" && content.safe && (
                  <Button
                    variant="outline"
                    size="sm"
                    nativeButton={false}
                    render={<a href={content.url} target="_blank" rel="noopener noreferrer nofollow" />}
                    className="gap-1.5"
                  >
                    <ExternalLink className="size-3.5" />
                    {ui.openLink}
                  </Button>
                )}
              </div>
              {content.kind === "url" && (
                <p role="note" className={cn("text-[11px]", content.safe ? "text-muted-foreground" : "text-amber-700 dark:text-amber-400")}>
                  {content.safe ? ui.phishingWarning : ui.unsafeLink}
                </p>
              )}
            </article>
          )}
        </section>
      </div>
    </ToolLayout>
  );
}
