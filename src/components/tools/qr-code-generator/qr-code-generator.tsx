"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, Download, Eraser, type LucideIcon } from "lucide-react";

import { STRINGS } from "./qr-code-generator.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import { useDownload } from "@/lib/use-download";
import {
  buildPayload,
  contrastRatio,
  dataUrlToBlob,
  DEFAULT_QR_FIELDS,
  DEFAULT_QR_OPTIONS,
  isHexColor,
  MIN_SCANNABLE_CONTRAST,
  payloadBytes,
  QrTooLargeError,
  renderQr,
  type QrErrorLevel,
  type QrFields,
  type QrKind,
  type QrOptions,
  type QrRender,
  type WifiSecurity,
} from "@/lib/qr-code-generator-utils";

interface QrCodeGeneratorProps {
  icon: LucideIcon;
}

const inputClass =
  "w-full rounded-lg border border-input bg-background p-2.5 text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20";

function FieldLabel({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <label htmlFor={id} className="text-xs font-semibold text-foreground">
      {children}
    </label>
  );
}

export function QrCodeGenerator({ icon }: QrCodeGeneratorProps) {
  const { dict } = useLanguage();
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();
  const download = useDownload();

  const [kind, setKind] = useState<QrKind>("url");
  const [fields, setFields] = useState<QrFields>(DEFAULT_QR_FIELDS);
  const [options, setOptions] = useState<QrOptions>(DEFAULT_QR_OPTIONS);
  const [render, setRender] = useState<{ payload: string; result: QrRender | null; error: "tooLarge" | "failed" | null } | null>(null);

  const set = <K extends keyof QrFields>(key: K, value: QrFields[K]) => setFields((f) => ({ ...f, [key]: value }));
  const payload = useMemo(() => buildPayload(kind, fields), [kind, fields]);
  const colorsValid = isHexColor(options.dark) && isHexColor(options.light);
  const ratio = colorsValid ? contrastRatio(options.dark, options.light) : null;

  useEffect(() => {
    if (!payload || !colorsValid) return;
    let cancelled = false;
    renderQr(payload, options)
      .then((result) => !cancelled && setRender({ payload, result, error: null }))
      .catch((e) => !cancelled && setRender({ payload, result: null, error: e instanceof QrTooLargeError ? "tooLarge" : "failed" }));
    return () => {
      cancelled = true;
    };
  }, [payload, options, colorsValid]);

  const current = payload && colorsValid && render?.payload === payload ? render : null;
  const kinds: { value: QrKind; label: string }[] = [
    { value: "url", label: ui.kindUrl },
    { value: "text", label: ui.kindText },
    { value: "wifi", label: ui.kindWifi },
    { value: "email", label: ui.kindEmail },
    { value: "phone", label: ui.kindPhone },
  ];
  const levels: { value: QrErrorLevel; label: string }[] = (["L", "M", "Q", "H"] as const).map((l) => ({ value: l, label: l }));

  return (
    <ToolLayout
      title={ui.title}
      description={ui.description}
      icon={icon}
      actions={
        <>
          <ShareButton
            persistKey="qr-code-generator"
            // The Wi-Fi password is a secret: it is left out of share links and local storage on purpose.
            value={{ kind, fields: { ...fields, wifiPassword: "" }, options }}
            apply={(s) => {
              if (s?.kind) setKind(s.kind as QrKind);
              if (s?.fields) setFields((f) => ({ ...f, ...s.fields, wifiPassword: "" }) as QrFields);
              if (s?.options) setOptions((o) => ({ ...o, ...s.options }) as QrOptions);
            }}
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setFields(DEFAULT_QR_FIELDS);
              setOptions(DEFAULT_QR_OPTIONS);
            }}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
      statusBar={payload ? <span className="font-mono">{fmt(ui.bytes, { count: payloadBytes(payload) })}</span> : undefined}
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-2">
        <section className="flex flex-col gap-3">
          <SegmentedControl value={kind} onChange={setKind} options={kinds} label={ui.kind} />

          {kind === "text" && (
            <div className="flex flex-col gap-1.5">
              <FieldLabel id="qr-text">{ui.text}</FieldLabel>
              <textarea id="qr-text" value={fields.text} onChange={(e) => set("text", e.target.value)} rows={5} spellCheck={false} className={`${inputClass} resize-y font-mono`} />
            </div>
          )}
          {kind === "url" && (
            <div className="flex flex-col gap-1.5">
              <FieldLabel id="qr-url">{ui.url}</FieldLabel>
              <input id="qr-url" value={fields.url} onChange={(e) => set("url", e.target.value)} placeholder="https://example.com" spellCheck={false} autoComplete="off" className={`${inputClass} font-mono`} />
              <p className="text-[11px] text-muted-foreground">{ui.urlHint}</p>
            </div>
          )}
          {kind === "wifi" && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <FieldLabel id="qr-ssid">{ui.wifiSsid}</FieldLabel>
                <input id="qr-ssid" value={fields.wifiSsid} onChange={(e) => set("wifiSsid", e.target.value)} spellCheck={false} autoComplete="off" className={inputClass} />
              </div>
              <div className="flex flex-col gap-1.5">
                <FieldLabel id="qr-wifi-password">{ui.wifiPassword}</FieldLabel>
                <input
                  id="qr-wifi-password"
                  type="password"
                  value={fields.wifiPassword}
                  onChange={(e) => set("wifiPassword", e.target.value)}
                  disabled={fields.wifiSecurity === "nopass"}
                  autoComplete="off"
                  className={inputClass}
                />
                <p className="text-[11px] text-muted-foreground">{ui.wifiPasswordNote}</p>
              </div>
              <SegmentedControl<WifiSecurity>
                value={fields.wifiSecurity}
                onChange={(v) => set("wifiSecurity", v)}
                label={ui.wifiSecurity}
                role="radiogroup"
                options={[
                  { value: "WPA", label: "WPA/WPA2/WPA3" },
                  { value: "WEP", label: "WEP" },
                  { value: "nopass", label: "None" },
                ]}
              />
              <label className="flex items-center gap-2 text-xs">
                <Checkbox checked={fields.wifiHidden} onCheckedChange={(v) => set("wifiHidden", v === true)} />
                {ui.wifiHidden}
              </label>
            </div>
          )}
          {kind === "email" && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <FieldLabel id="qr-email-to">{ui.emailTo}</FieldLabel>
                <input id="qr-email-to" type="email" value={fields.emailTo} onChange={(e) => set("emailTo", e.target.value)} autoComplete="off" className={inputClass} />
              </div>
              <div className="flex flex-col gap-1.5">
                <FieldLabel id="qr-email-subject">{ui.emailSubject}</FieldLabel>
                <input id="qr-email-subject" value={fields.emailSubject} onChange={(e) => set("emailSubject", e.target.value)} className={inputClass} />
              </div>
              <div className="flex flex-col gap-1.5">
                <FieldLabel id="qr-email-body">{ui.emailBody}</FieldLabel>
                <textarea id="qr-email-body" value={fields.emailBody} onChange={(e) => set("emailBody", e.target.value)} rows={3} className={`${inputClass} resize-y`} />
              </div>
            </div>
          )}
          {kind === "phone" && (
            <div className="flex flex-col gap-1.5">
              <FieldLabel id="qr-phone">{ui.phone}</FieldLabel>
              <input id="qr-phone" type="tel" value={fields.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+84 90 123 4567" autoComplete="off" className={`${inputClass} font-mono`} />
            </div>
          )}

          <fieldset className="flex flex-col gap-3 rounded-lg border border-border/80 p-3">
            <legend className="px-1 text-xs font-semibold text-foreground">{ui.options}</legend>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-foreground">{ui.errorLevel}</span>
              <SegmentedControl value={options.errorLevel} onChange={(v) => setOptions((o) => ({ ...o, errorLevel: v }))} options={levels} label={ui.errorLevel} role="radiogroup" mono />
              <p className="text-[11px] text-muted-foreground">{ui.errorLevelHint}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <FieldLabel id="qr-margin">{ui.margin}</FieldLabel>
                <input id="qr-margin" type="number" min={0} max={10} value={options.margin} onChange={(e) => setOptions((o) => ({ ...o, margin: Math.min(10, Math.max(0, Math.floor(Number(e.target.value) || 0))) }))} className={`${inputClass} font-mono`} />
              </div>
              <div className="flex flex-col gap-1.5">
                <FieldLabel id="qr-size">{ui.size}</FieldLabel>
                <input id="qr-size" type="number" min={128} max={2048} step={64} value={options.size} onChange={(e) => setOptions((o) => ({ ...o, size: Math.min(2048, Math.max(128, Math.floor(Number(e.target.value) || 512))) }))} className={`${inputClass} font-mono`} />
              </div>
              <div className="flex flex-col gap-1.5">
                <FieldLabel id="qr-dark">{ui.dark}</FieldLabel>
                <input id="qr-dark" value={options.dark} onChange={(e) => setOptions((o) => ({ ...o, dark: e.target.value }))} spellCheck={false} aria-invalid={!isHexColor(options.dark)} className={`${inputClass} font-mono`} />
              </div>
              <div className="flex flex-col gap-1.5">
                <FieldLabel id="qr-light">{ui.light}</FieldLabel>
                <input id="qr-light" value={options.light} onChange={(e) => setOptions((o) => ({ ...o, light: e.target.value }))} spellCheck={false} aria-invalid={!isHexColor(options.light)} className={`${inputClass} font-mono`} />
              </div>
            </div>
            {!colorsValid && <p role="alert" className="text-[11px] text-red-500">{ui.invalidColor}</p>}
            {ratio !== null && ratio < MIN_SCANNABLE_CONTRAST && (
              <p role="alert" className="text-[11px] text-amber-600 dark:text-amber-400">{fmt(ui.lowContrast, { ratio: ratio.toFixed(1) })}</p>
            )}
          </fieldset>
        </section>

        <section className="flex flex-col gap-3">
          <h3 className="text-xs font-semibold text-foreground">{ui.preview}</h3>
          <div className="flex min-h-[260px] flex-1 flex-col items-center justify-center gap-3 rounded-lg border border-border/80 bg-muted/20 p-4" aria-live="polite">
            {current?.result ? (
              // eslint-disable-next-line @next/next/no-img-element -- generated data URL
              <img src={current.result.pngDataUrl} alt={ui.qrAlt} className="size-64 max-w-full rounded-md [image-rendering:pixelated]" />
            ) : current?.error ? (
              <p role="alert" className="text-center text-xs text-red-500">{current.error === "tooLarge" ? ui.tooLarge : ui.renderError}</p>
            ) : (
              <p className="text-center text-xs text-muted-foreground">{ui.placeholder}</p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" disabled={!current?.result} onClick={() => current?.result && download(current.result.svg, "qr-code.svg", "image/svg+xml")} className="gap-1.5">
              <Download className="size-3.5" />
              {ui.downloadSvg}
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!current?.result}
              onClick={() => {
                // Not fetch(): the CSP's connect-src forbids data: URLs.
                if (current?.result) download(dataUrlToBlob(current.result.pngDataUrl), "qr-code.png", "image/png");
              }}
              className="gap-1.5"
            >
              <Download className="size-3.5" />
              {ui.downloadPng}
            </Button>
            <Button variant="ghost" size="sm" disabled={!payload} onClick={() => copy(payload)} className="gap-1.5 text-muted-foreground hover:text-foreground">
              <Copy className="size-3.5" />
              {ui.copyPayload}
            </Button>
          </div>
          {payload && (
            <div className="flex flex-col gap-1">
              <span className="text-[11px] font-medium text-muted-foreground">{ui.payload}</span>
              <pre className="max-h-32 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-border/80 bg-muted/20 p-2 font-mono text-[11px]">
                {kind === "wifi" ? payload.replace(/(;P:)(?:\\.|[^;])*/, "$1••••••") : payload}
              </pre>
            </div>
          )}
        </section>
      </div>
    </ToolLayout>
  );
}
