"use client";

import { useMemo, useRef, useState, type DragEvent } from "react";
import { AlertCircle, Copy, Download, Eraser, ImageUp, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { STRINGS } from "./image-base64.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import { useDownload } from "@/lib/use-download";
import { useTextFileDrop } from "@/lib/use-file-drop";
import { formatBytes } from "@/lib/image-compress-utils";
import { cn } from "@/lib/utils";
import {
  MAX_IMAGE_BYTES,
  base64DecodedSize,
  buildSnippets,
  bytesToBase64,
  extensionForMime,
  parseImageInput,
  sniffMime,
  toDataUri,
  truncateMiddle,
  type SnippetKey,
} from "@/lib/image-base64-utils";

interface ImageBase64Props {
  icon: LucideIcon;
}

type Mode = "encode" | "decode";

interface Source {
  name: string;
  mime: string;
  base64: string;
  size: number;
}

export function ImageBase64({ icon }: ImageBase64Props) {
  const { dict } = useLanguage();
  const t = useToolStrings(STRINGS);
  const { copy } = useCopy();
  const download = useDownload();

  const [mode, setMode] = useState<Mode>("encode");
  const [source, setSource] = useState<Source | null>(null);
  const [snippetKey, setSnippetKey] = useState<SnippetKey>("dataUri");
  const [pasted, setPasted] = useState("");
  const [dims, setDims] = useState<{ src: string; width: number; height: number } | null>(null);
  const [broken, setBroken] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const textDrop = useTextFileDrop((text) => setPasted(text));

  async function loadFile(file: File | undefined) {
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error(t.tooLarge);
      return;
    }
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const mime = sniffMime(bytes) ?? (file.type.startsWith("image/") ? file.type : null);
      if (!mime || !mime.startsWith("image/")) {
        toast.error(t.notImage);
        return;
      }
      setSource({ name: file.name, mime, base64: bytesToBase64(bytes), size: bytes.length });
    } catch {
      toast.error(t.readError);
    }
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    void loadFile(e.dataTransfer.files?.[0]);
  }

  const snippets = useMemo(() => (source ? buildSnippets(source.mime, source.base64, source.name.replace(/\.[^.]+$/, "") || "image") : []), [source]);
  const snippet = snippets.find((s) => s.key === snippetKey) ?? snippets[0];
  const shown = snippet ? truncateMiddle(snippet.code) : null;

  const parsed = useMemo(() => (mode === "decode" ? parseImageInput(pasted) : null), [mode, pasted]);
  const decoded = parsed?.ok ? parsed.value : null;
  const decodedBase64 = useMemo(() => (decoded ? bytesToBase64(decoded.bytes) : ""), [decoded]);
  const decodedUri = decoded?.mime ? toDataUri(decoded.mime, decodedBase64) : null;
  const previewable = !!decoded?.mime?.startsWith("image/");

  const SNIPPET_LABEL: Record<SnippetKey, string> = {
    dataUri: t.snDataUri,
    base64: t.snBase64,
    html: t.snHtml,
    css: t.snCss,
    markdown: t.snMarkdown,
    json: t.snJson,
  };

  const preview = (src: string, label: string) => (
    <div className="flex min-h-[200px] flex-1 items-center justify-center overflow-auto rounded-lg border border-border bg-[repeating-conic-gradient(var(--muted)_0%_25%,transparent_0%_50%)] bg-[length:16px_16px] p-3">
      {broken === src ? (
        <p className="flex items-center gap-2 text-xs text-destructive">
          <AlertCircle className="size-4" />
          {t.imageLoadError}
        </p>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- a user-supplied data URI cannot go through next/image
        <img
          src={src}
          alt={label}
          onLoad={(e) => setDims({ src, width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })}
          onError={() => setBroken(src)}
          className="max-h-[320px] max-w-full object-contain"
        />
      )}
    </div>
  );

  const detail = (label: string, value: string) => (
    <div className="flex items-baseline justify-between gap-3 text-xs">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="break-all text-right font-mono text-foreground">{value}</dd>
    </div>
  );

  const sizeOf = (src: string) => (dims?.src === src ? `${dims.width} × ${dims.height}px` : "…");

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton
            persistKey="image-base64"
            // Only the pasted Base64 (decode direction) is shareable; picked images never leave the page.
            value={{ mode, text: mode === "decode" ? pasted : "" }}
            apply={(s) => {
              if (s?.mode === "encode" || s?.mode === "decode") setMode(s.mode);
              if (typeof s?.text === "string" && s.text) setPasted(s.text);
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSource(null);
              setPasted("");
              setDims(null);
              setBroken(null);
            }}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={
        mode === "encode" && source ? (
          <>
            <span>{formatBytes(source.size)}</span>
            <span>→ {formatBytes(source.base64.length)}</span>
            <span>{source.mime}</span>
          </>
        ) : mode === "decode" && decoded ? (
          <>
            <span>{formatBytes(decoded.bytes.length)}</span>
            <span>{decoded.mime ?? t.unknownType}</span>
          </>
        ) : (
          <span>{mode === "encode" ? t.emptyEncode : t.emptyDecode}</span>
        )
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <SegmentedControl
          value={mode}
          onChange={setMode}
          label={t.mode}
          options={[
            { value: "encode", label: t.toBase64 },
            { value: "decode", label: t.toImage },
          ]}
        />

        {mode === "encode" ? (
          <div className="grid min-h-0 grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                className={cn(
                  "flex min-h-[140px] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-4 text-center transition-colors",
                  dragging ? "border-emerald-500 bg-emerald-500/10" : "border-border hover:border-emerald-500/60 hover:bg-muted/30"
                )}
              >
                <ImageUp className="size-6 text-emerald-600 dark:text-emerald-400" />
                <span className="text-sm font-medium text-foreground">{source ? t.chooseOther : t.dropImage}</span>
                <span className="max-w-sm text-xs text-muted-foreground">{t.dropHint}</span>
              </button>
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                className="sr-only"
                aria-label={t.dropImage}
                onChange={(e) => {
                  void loadFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              {source && (
                <>
                  <h3 className="text-xs font-semibold text-foreground">{t.preview}</h3>
                  {preview(toDataUri(source.mime, source.base64), source.name)}
                  <dl className="flex flex-col gap-1.5 rounded-lg border border-border bg-card/40 p-3">
                    {detail(t.fileName, source.name)}
                    {detail(t.type, source.mime)}
                    {detail(t.dimensions, sizeOf(toDataUri(source.mime, source.base64)))}
                    {detail(t.original, formatBytes(source.size))}
                    {detail(
                      t.encoded,
                      `${formatBytes(source.base64.length)} ${fmt(t.overhead, { percent: Math.round((source.base64.length / source.size - 1) * 100) })}`
                    )}
                  </dl>
                </>
              )}
            </div>

            <div className="flex min-w-0 flex-col gap-2">
              <span className="text-xs font-semibold text-foreground">{t.snippet}</span>
              <SegmentedControl
                value={snippetKey}
                onChange={setSnippetKey}
                label={t.snippet}
                options={(Object.keys(SNIPPET_LABEL) as SnippetKey[]).map((key) => ({ value: key, label: SNIPPET_LABEL[key] }))}
              />
              <div className="flex min-h-[200px] flex-1 flex-col rounded-lg border border-border/80 bg-muted/20">
                {snippet && shown ? (
                  <>
                    <pre className="min-h-0 flex-1 overflow-auto whitespace-pre-wrap break-all p-3 font-mono text-xs leading-relaxed" tabIndex={0}>
                      {shown.text}
                    </pre>
                    {shown.hidden > 0 && <p className="border-t border-border/60 px-3 py-1.5 text-[11px] text-muted-foreground">{fmt(t.hiddenChars, { count: shown.hidden.toLocaleString("en-US") })}</p>}
                    <div className="flex gap-2 border-t border-border/60 p-2">
                      <Button size="sm" variant="outline" onClick={() => copy(snippet.code)} className="gap-1.5">
                        <Copy className="size-3.5" />
                        {t.copySnippet}
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => download(snippet.code, snippet.filename, snippet.mime)} className="gap-1.5">
                        <Download className="size-3.5" />
                        {t.downloadSnippet}
                      </Button>
                    </div>
                  </>
                ) : (
                  <p className="p-3 text-xs text-muted-foreground">{t.emptyEncode}</p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid min-h-0 grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="imgb64-input" className="text-xs font-semibold text-foreground">
                {t.pasteLabel}
              </label>
              <textarea
                {...textDrop}
                id="imgb64-input"
                value={pasted}
                onChange={(e) => setPasted(e.target.value)}
                spellCheck={false}
                placeholder={t.pastePlaceholder}
                className={cn(
                  "min-h-[240px] w-full flex-1 resize-y rounded-lg border bg-background p-3 font-mono text-xs leading-relaxed outline-none transition-all",
                  parsed && !parsed.ok && parsed.reason === "invalid"
                    ? "border-destructive/50 focus:ring-2 focus:ring-destructive/20"
                    : "border-input focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
                )}
              />
              {parsed && !parsed.ok && parsed.reason === "invalid" && (
                <p className="flex items-center gap-1.5 text-xs text-destructive">
                  <AlertCircle className="size-3.5" />
                  {t.invalidBase64}
                </p>
              )}
            </div>

            <div className="flex min-w-0 flex-col gap-3">
              <h3 className="text-xs font-semibold text-foreground">{t.preview}</h3>
              {decoded && decodedUri && previewable ? (
                preview(decodedUri, "decoded image")
              ) : (
                <div className="flex min-h-[200px] flex-1 items-center justify-center rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                  {decoded ? t.noPreview : t.emptyDecode}
                </div>
              )}
              {decoded && (
                <>
                  <dl className="flex flex-col gap-1.5 rounded-lg border border-border bg-card/40 p-3">
                    {detail(t.detectedType, decoded.mime ?? t.unknownType)}
                    {decoded.declaredMime && detail(t.declaredType, decoded.declaredMime)}
                    {previewable && decodedUri && detail(t.dimensions, sizeOf(decodedUri))}
                    {detail(t.original, formatBytes(base64DecodedSize(decodedBase64)))}
                  </dl>
                  {decoded.declaredMime && decoded.mime && decoded.declaredMime !== decoded.mime && (
                    <p className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-2 text-xs text-amber-800 dark:text-amber-300">
                      {fmt(t.mismatch, { declared: decoded.declaredMime, actual: decoded.mime })}
                    </p>
                  )}
                  <Button
                    size="sm"
                    onClick={() =>
                      download(new Blob([decoded.bytes as BlobPart], { type: decoded.mime ?? "application/octet-stream" }), `image.${extensionForMime(decoded.mime)}`)
                    }
                    className="w-fit gap-1.5"
                  >
                    <Download className="size-3.5" />
                    {t.downloadImage}
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
