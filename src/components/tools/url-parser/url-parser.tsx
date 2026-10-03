"use client";

import { useMemo, useState } from "react";
import { AlertCircle, Copy, Eraser, Plus, Trash2, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import { decodeComponent, encodeComponent, parseUrl, withQueryParams, type QueryParam } from "@/lib/url-utils";

interface UrlParserProps {
  icon: LucideIcon;
}

const SAMPLE_URL = "https://user:secret@api.example.com:8443/v1/search/ti%E1%BA%BFng-vi%E1%BB%87t?q=hello+world&page=2&tags=a&tags=b#results";

export function UrlParser({ icon }: UrlParserProps) {
  const { dict, language } = useLanguage();
  const isVi = language === "vi";

  const [url, setUrl] = useState(SAMPLE_URL);
  const [codecInput, setCodecInput] = useState("");

  const parsed = useMemo(() => parseUrl(url), [url]);
  const decoded = useMemo(() => (codecInput ? decodeComponent(codecInput) : null), [codecInput]);

  const t = {
    title: isVi ? "Phân tích & tạo URL" : "URL Parser & Builder",
    description: isVi
      ? "Tách URL thành các thành phần, chỉnh sửa query string bằng bảng và mã hóa/giải mã chuỗi."
      : "Break a URL into parts, edit its query string in a table, and encode/decode strings.",
    urlLabel: isVi ? "URL" : "URL",
    parts: isVi ? "Thành phần" : "Components",
    params: isVi ? "Tham số truy vấn (Query)" : "Query parameters",
    addParam: isVi ? "Thêm tham số" : "Add parameter",
    key: isVi ? "Khóa" : "Key",
    value: isVi ? "Giá trị" : "Value",
    invalid: isVi ? "Không phải URL hợp lệ" : "Not a valid URL",
    noParams: isVi ? "URL không có tham số truy vấn." : "This URL has no query parameters.",
    codec: isVi ? "Mã hóa / Giải mã" : "Encode / Decode",
    codecPlaceholder: isVi ? "Nhập chuỗi để mã hóa hoặc dán chuỗi %XX để giải mã" : "Type text to encode, or paste a %XX string to decode",
    encoded: isVi ? "Đã mã hóa (encodeURIComponent)" : "Encoded (encodeURIComponent)",
    decodedLabel: isVi ? "Đã giải mã" : "Decoded",
    decodeFail: isVi ? "Chuỗi %XX không hợp lệ" : "Malformed %XX sequence",
    copy: isVi ? "Sao chép" : "Copy",
  };

  function copy(text: string) {
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success(dict.common.copiedToast))
      .catch(() => toast.error(dict.common.copyErrorToast));
  }

  function updateParams(next: QueryParam[]) {
    setUrl(withQueryParams(url, next));
  }

  const partRows: { label: string; value: string }[] = parsed.ok
    ? [
        { label: "Origin", value: parsed.parts.origin },
        { label: "Protocol", value: parsed.parts.protocol },
        { label: "Username", value: parsed.parts.username },
        { label: "Password", value: parsed.parts.password },
        { label: "Hostname", value: parsed.parts.hostname },
        { label: "Port", value: parsed.parts.port },
        { label: "Path", value: parsed.parts.pathname },
        { label: "Hash", value: parsed.parts.hash },
      ].filter((r) => r.value !== "")
    : [];

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton
            persistKey="url-parser"
            value={{ url, codecInput }}
            apply={(s) => {
              if (typeof s?.url === "string") setUrl(s.url);
              if (typeof s?.codecInput === "string") setCodecInput(s.codecInput);
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setUrl("");
              setCodecInput("");
            }}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="hidden sm:inline">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={
        <>
          {parsed.ok ? (
            <span className="font-medium text-emerald-600 dark:text-emerald-400">{isVi ? "Hợp lệ" : "Valid"}</span>
          ) : url.trim() ? (
            <span className="font-medium text-destructive">{isVi ? "Không hợp lệ" : "Invalid"}</span>
          ) : null}
          {parsed.ok && (
            <span className="font-mono">
              {parsed.params.length} {isVi ? "tham số" : "params"}
            </span>
          )}
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        <div className="flex shrink-0 flex-col gap-1.5">
          <label htmlFor="url-input" className="text-xs font-semibold text-foreground">
            {t.urlLabel}
          </label>
          <textarea
            id="url-input"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            spellCheck={false}
            rows={3}
            className={cn(
              "w-full resize-y rounded-lg border bg-background p-3 font-mono text-xs leading-relaxed outline-none transition-all",
              !parsed.ok && url.trim()
                ? "border-destructive/50 focus:ring-2 focus:ring-destructive/20"
                : "border-input focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
            )}
          />
          {!parsed.ok && url.trim() && (
            <p className="flex items-center gap-1.5 text-xs text-destructive">
              <AlertCircle className="size-3.5" />
              {t.invalid}
            </p>
          )}
        </div>

        <div className="grid min-h-0 grid-cols-1 gap-4 lg:grid-cols-2">
          <section className="flex flex-col gap-2 rounded-xl border border-border bg-card/40 p-3">
            <h3 className="text-xs font-semibold text-foreground">{t.parts}</h3>
            {partRows.length === 0 ? (
              <p className="p-4 text-center text-xs text-muted-foreground">—</p>
            ) : (
              <dl className="divide-y divide-border/40 rounded-lg border border-border/60">
                {partRows.map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-3 px-3 py-2">
                    <div className="min-w-0">
                      <dt className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{row.label}</dt>
                      <dd className="truncate font-mono text-xs text-foreground" title={row.value}>
                        {row.value}
                      </dd>
                    </div>
                    <button
                      type="button"
                      onClick={() => copy(row.value)}
                      aria-label={t.copy}
                      className="shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <Copy className="size-3.5" />
                    </button>
                  </div>
                ))}
              </dl>
            )}
          </section>

          <section className="flex flex-col gap-2 rounded-xl border border-border bg-card/40 p-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-foreground">{t.params}</h3>
              <Button
                variant="ghost"
                size="xs"
                disabled={!parsed.ok}
                onClick={() => parsed.ok && updateParams([...parsed.params, { key: "key", value: "" }])}
                className="h-7 gap-1 text-xs"
              >
                <Plus className="size-3" />
                {t.addParam}
              </Button>
            </div>
            {parsed.ok && parsed.params.length === 0 && (
              <p className="p-4 text-center text-xs text-muted-foreground">{t.noParams}</p>
            )}
            {parsed.ok && parsed.params.length > 0 && (
              <ul className="flex flex-col gap-1.5">
                {parsed.params.map((param, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <input
                      aria-label={t.key}
                      value={param.key}
                      placeholder={t.key}
                      onChange={(e) =>
                        updateParams(parsed.params.map((p, j) => (j === i ? { ...p, key: e.target.value } : p)))
                      }
                      className="h-8 w-2/5 min-w-0 rounded-md border border-input bg-background px-2 font-mono text-xs outline-none focus:border-emerald-500/60"
                    />
                    <input
                      aria-label={t.value}
                      value={param.value}
                      placeholder={t.value}
                      onChange={(e) =>
                        updateParams(parsed.params.map((p, j) => (j === i ? { ...p, value: e.target.value } : p)))
                      }
                      className="h-8 min-w-0 flex-1 rounded-md border border-input bg-background px-2 font-mono text-xs outline-none focus:border-emerald-500/60"
                    />
                    <button
                      type="button"
                      onClick={() => updateParams(parsed.params.filter((_, j) => j !== i))}
                      aria-label={isVi ? "Xóa tham số" : "Remove parameter"}
                      className="shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section className="flex shrink-0 flex-col gap-2 rounded-xl border border-border bg-card/40 p-3">
          <h3 className="text-xs font-semibold text-foreground">{t.codec}</h3>
          <textarea
            value={codecInput}
            onChange={(e) => setCodecInput(e.target.value)}
            spellCheck={false}
            rows={2}
            placeholder={t.codecPlaceholder}
            className="w-full resize-y rounded-lg border border-input bg-background p-3 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
          />
          {codecInput && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="rounded-lg border border-border/60 p-2">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t.encoded}</p>
                <div className="flex items-start justify-between gap-2">
                  <p className="break-all font-mono text-xs">{encodeComponent(codecInput)}</p>
                  <button
                    type="button"
                    onClick={() => copy(encodeComponent(codecInput))}
                    aria-label={t.copy}
                    className="shrink-0 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <Copy className="size-3.5" />
                  </button>
                </div>
              </div>
              <div className="rounded-lg border border-border/60 p-2">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t.decodedLabel}</p>
                {decoded?.ok ? (
                  <div className="flex items-start justify-between gap-2">
                    <p className="break-all font-mono text-xs">{decoded.value}</p>
                    <button
                      type="button"
                      onClick={() => copy(decoded.value)}
                      aria-label={t.copy}
                      className="shrink-0 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <Copy className="size-3.5" />
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-destructive">{t.decodeFail}</p>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </ToolLayout>
  );
}
