"use client";

import { useMemo, useState } from "react";
import { ArrowLeftRight, Check, Wand2, X, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import {
  evaluateContrast,
  getContrastRatio,
  isValidColor,
  normalizeToHex,
  suggestForeground,
} from "@/lib/contrast-utils";

interface ContrastCheckerProps {
  icon: LucideIcon;
}

interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function ColorField({ label, value, onChange }: ColorFieldProps) {
  const valid = isValidColor(value);
  const hex = normalizeToHex(value)?.slice(0, 7) ?? "#000000";
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-foreground">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={hex}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label}
          className="h-11 w-14 shrink-0 cursor-pointer rounded-lg border border-input bg-background p-1"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          aria-invalid={!valid}
          className={cn(
            "h-11 w-full rounded-lg border bg-background px-3 font-mono text-sm outline-none transition-all",
            valid
              ? "border-input focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
              : "border-destructive/50 text-destructive focus:ring-2 focus:ring-destructive/20"
          )}
        />
      </div>
    </div>
  );
}

function Badge({ pass, label }: { pass: boolean; label: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold",
        pass
          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
          : "bg-rose-500/15 text-rose-700 dark:text-rose-400"
      )}
    >
      {pass ? <Check className="size-3" /> : <X className="size-3" />}
      {label}
    </span>
  );
}

export function ContrastChecker({ icon }: ContrastCheckerProps) {
  const { language } = useLanguage();
  const isVi = language === "vi";

  const [foreground, setForeground] = useState("#374151");
  const [background, setBackground] = useState("#ffffff");

  const ratio = useMemo(() => getContrastRatio(foreground, background), [foreground, background]);
  const result = ratio === null ? null : evaluateContrast(ratio);
  const suggestion = useMemo(
    () => (result && !result.normalAA ? suggestForeground(foreground, background) : null),
    [result, foreground, background]
  );

  const t = {
    title: isVi ? "Kiểm tra độ tương phản WCAG" : "WCAG Contrast Checker",
    description: isVi
      ? "Kiểm tra tỉ lệ tương phản giữa màu chữ và màu nền theo chuẩn WCAG 2.x (AA / AAA)."
      : "Check the contrast ratio between text and background colours against WCAG 2.x (AA / AAA).",
    fg: isVi ? "Màu chữ (Foreground)" : "Text colour (Foreground)",
    bg: isVi ? "Màu nền (Background)" : "Background colour",
    ratio: isVi ? "Tỉ lệ tương phản" : "Contrast ratio",
    invalid: isVi ? "Màu không hợp lệ — thử #RRGGBB, rgb(), hsl() hoặc tên màu." : "Invalid colour — try #RRGGBB, rgb(), hsl() or a colour name.",
    normal: isVi ? "Chữ thường" : "Normal text",
    large: isVi ? "Chữ lớn (≥ 24px hoặc ≥ 18.66px đậm)" : "Large text (≥ 24px or ≥ 18.66px bold)",
    ui: isVi ? "Thành phần giao diện & đồ họa" : "UI components & graphics",
    swap: isVi ? "Đổi chỗ" : "Swap",
    suggest: isVi ? "Gợi ý màu chữ đạt AA" : "Suggest AA text colour",
    previewTitle: isVi ? "Xem trước" : "Preview",
    sampleLarge: isVi ? "Tiêu đề lớn mẫu" : "Large heading sample",
    sampleBody: isVi
      ? "Đây là đoạn văn bản mẫu để bạn cảm nhận độ dễ đọc của cặp màu này trên giao diện thực tế."
      : "This is a sample paragraph so you can judge how readable this colour pair is in a real interface.",
    applied: isVi ? "Đã áp dụng màu gợi ý" : "Suggested colour applied",
  };

  function swap() {
    setForeground(background);
    setBackground(foreground);
  }

  function applySuggestion() {
    if (!suggestion) return;
    setForeground(suggestion);
    toast.success(`${t.applied}: ${suggestion}`);
  }

  const previewFg = isValidColor(foreground) ? foreground : "#000000";
  const previewBg = isValidColor(background) ? background : "#ffffff";

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton persistKey="contrast-checker"
            value={{ foreground, background }}
            apply={(s) => {
              if (typeof s?.foreground === "string") setForeground(s.foreground);
              if (typeof s?.background === "string") setBackground(s.background);
            }}
          />
          <Button variant="outline" size="sm" onClick={swap} className="gap-1.5">
            <ArrowLeftRight className="size-3.5" />
            <span className="hidden sm:inline">{t.swap}</span>
          </Button>
        </>
      }
      statusBar={
        <>
          <span className="font-mono">{ratio !== null ? `${ratio}:1` : "—"}</span>
          {result &&
            (result.normalAAA ? (
              <span className="font-medium text-emerald-600 dark:text-emerald-400">AAA</span>
            ) : result.normalAA ? (
              <span className="font-medium text-emerald-600 dark:text-emerald-400">AA</span>
            ) : (
              <span className="font-medium text-rose-600 dark:text-rose-400">{isVi ? "Không đạt" : "Fail"}</span>
            ))}
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        <div className="grid shrink-0 grid-cols-1 gap-4 sm:grid-cols-2">
          <ColorField label={t.fg} value={foreground} onChange={setForeground} />
          <ColorField label={t.bg} value={background} onChange={setBackground} />
        </div>

        {!result && <p className="shrink-0 text-xs text-destructive">{t.invalid}</p>}

        <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Ratio + WCAG matrix */}
          <section className="flex flex-col gap-4 rounded-xl border border-border bg-card/40 p-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{t.ratio}</p>
              <p className="font-mono text-4xl font-bold tabular-nums text-foreground">
                {ratio !== null ? ratio.toFixed(2) : "—"}
                <span className="text-xl text-muted-foreground">:1</span>
              </p>
            </div>

            {result && (
              <div className="flex flex-col divide-y divide-border/50 rounded-lg border border-border/60">
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                  <span className="text-xs font-medium">{t.normal}</span>
                  <span className="flex gap-1.5">
                    <Badge pass={result.normalAA} label="AA 4.5" />
                    <Badge pass={result.normalAAA} label="AAA 7" />
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                  <span className="text-xs font-medium">{t.large}</span>
                  <span className="flex gap-1.5">
                    <Badge pass={result.largeAA} label="AA 3" />
                    <Badge pass={result.largeAAA} label="AAA 4.5" />
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                  <span className="text-xs font-medium">{t.ui}</span>
                  <Badge pass={result.uiAA} label="AA 3" />
                </div>
              </div>
            )}

            {suggestion && (
              <Button variant="outline" size="sm" onClick={applySuggestion} className="w-fit gap-1.5">
                <Wand2 className="size-3.5" />
                {t.suggest}
                <span className="ml-1 inline-block size-3.5 rounded-sm border border-border" style={{ background: suggestion }} />
                <span className="font-mono text-[11px]">{suggestion}</span>
              </Button>
            )}
          </section>

          {/* Live preview */}
          <section className="flex min-h-[220px] flex-col gap-2 rounded-xl border border-border bg-card/40 p-4">
            <h3 className="text-xs font-semibold text-foreground">{t.previewTitle}</h3>
            <div
              className="flex flex-1 flex-col justify-center gap-3 rounded-lg border border-border/60 p-5"
              style={{ background: previewBg, color: previewFg }}
            >
              <p className="text-2xl font-bold leading-tight">{t.sampleLarge}</p>
              <p className="text-sm leading-relaxed">{t.sampleBody}</p>
              <span
                className="w-fit rounded-md border-2 px-3 py-1 text-xs font-semibold"
                style={{ borderColor: previewFg }}
              >
                Button
              </span>
            </div>
          </section>
        </div>
      </div>
    </ToolLayout>
  );
}
