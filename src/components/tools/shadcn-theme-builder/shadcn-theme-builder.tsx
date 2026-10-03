"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Code2,
  Moon,
  Palette,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import {
  generateTheme,
  isValidHexColor,
  themeToCssBlock,
  themeToPreviewVars,
  type ThemeStyleVariant,
} from "@/lib/shadcn-theme-utils";
import { ThemeMockPreview } from "@/components/tools/shadcn-theme-builder/theme-mock-preview";

interface ShadcnThemeBuilderProps {
  icon: LucideIcon;
}

const PRESET_COLORS = [
  "#6366f1", // indigo
  "#10b981", // emerald
  "#f59e0b", // amber
  "#ef4444", // red
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#8b5cf6", // violet
];

export function ShadcnThemeBuilder({ icon }: ShadcnThemeBuilderProps) {
  const { dict, language } = useLanguage();

  const [primaryHex, setPrimaryHex] = useState("#6366f1");
  const [hexText, setHexText] = useState("#6366f1");
  const [hexError, setHexError] = useState(false);
  const [radius, setRadius] = useState(0.5);
  const [variant, setVariant] = useState<ThemeStyleVariant>("default");
  const [previewMode, setPreviewMode] = useState<"light" | "dark">("light");
  const [isCodeOpen, setIsCodeOpen] = useState(false);

  const theme = useMemo(() => generateTheme(primaryHex, variant), [primaryHex, variant]);
  const cssBlock = useMemo(() => themeToCssBlock(theme, radius), [theme, radius]);
  const previewVars = useMemo(
    () => themeToPreviewVars(theme[previewMode], radius),
    [theme, previewMode, radius]
  );

  function handleHexTextChange(value: string) {
    setHexText(value);
    const normalized = value.startsWith("#") ? value : `#${value}`;
    if (isValidHexColor(normalized)) {
      setHexError(false);
      setPrimaryHex(normalized);
    } else {
      setHexError(true);
    }
  }

  function handlePickerChange(value: string) {
    setPrimaryHex(value);
    setHexText(value);
    setHexError(false);
  }

  async function handleCopyCss() {
    try {
      await navigator.clipboard.writeText(cssBlock);
      toast.success(dict.common.copiedToast);
    } catch {
      toast.error(dict.common.copyErrorToast);
    }
  }

  const t = {
    title: language === "vi" ? "Trình tạo Theme shadcn/ui" : "shadcn/ui Theme Builder",
    description:
      language === "vi"
        ? "Chọn một màu chủ đạo, sinh trọn bộ biến CSS HSL cho theme shadcn/ui, đảm bảo tương phản chuẩn WCAG."
        : "Pick a primary color and generate a full shadcn/ui HSL theme with guaranteed WCAG contrast.",
    viewCode: language === "vi" ? "Xem mã CSS" : "View Code",
    primaryColor: language === "vi" ? "Màu chủ đạo (Primary)" : "Primary Color",
    hexLabel: language === "vi" ? "Mã HEX" : "HEX code",
    invalidHex: language === "vi" ? "Mã HEX không hợp lệ" : "Invalid HEX code",
    presets: language === "vi" ? "Màu gợi ý" : "Presets",
    radiusLabel: language === "vi" ? "Độ bo góc (Radius)" : "Radius",
    styleVariant: language === "vi" ? "Kiểu nền (Style)" : "Style variant",
    styleDefault: language === "vi" ? "Mặc định" : "Default",
    styleZinc: language === "vi" ? "Zinc / Trung tính" : "Zinc / Neutral",
    preview: language === "vi" ? "Xem trước trực tiếp" : "Live Preview",
    light: language === "vi" ? "Sáng" : "Light",
    dark: language === "vi" ? "Tối" : "Dark",
    codeModalTitle:
      language === "vi" ? "CSS theme đã tạo (@layer base)" : "Generated theme CSS (@layer base)",
    codeModalDesc:
      language === "vi"
        ? "Dán khối này vào globals.css của dự án shadcn/ui (dùng cấu hình HSL kinh điển)."
        : "Paste this block into your shadcn/ui project's globals.css (classic HSL setup).",
    copyCss: language === "vi" ? "Sao chép CSS" : "Copy CSS",
    close: language === "vi" ? "Đóng" : "Close",
    contrastNote:
      language === "vi"
        ? "Đã tự động hiệu chỉnh để đạt tối thiểu tỷ lệ tương phản WCAG AA (4.5:1) cho chữ trên nền Primary và Destructive."
        : "Automatically adjusted to guarantee at least WCAG AA (4.5:1) contrast for text on Primary and Destructive surfaces.",
  };

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton persistKey="shadcn-theme"
            value={{ primaryHex, radius, variant }}
            apply={(s) => {
              if (typeof s?.primaryHex === "string" && /^#[0-9a-fA-F]{6}$/.test(s.primaryHex)) {
                setPrimaryHex(s.primaryHex);
                setHexText(s.primaryHex);
                setHexError(false);
              }
              if (typeof s?.radius === "number" && Number.isFinite(s.radius)) setRadius(s.radius);
              if (s?.variant === "default" || s?.variant === "zinc") setVariant(s.variant);
            }}
          />
        <Button size="sm" onClick={() => setIsCodeOpen(true)} className="gap-1.5">
          <Code2 className="size-3.5" />
          {t.viewCode}
        </Button>
        </>
      }
      statusBar={
        <>
          <span className="flex items-center gap-1.5">
            <span
              className="size-2.5 rounded-full border border-border/60"
              style={{ backgroundColor: primaryHex }}
            />
            {primaryHex.toUpperCase()}
          </span>
          <span>{t.radiusLabel}: {radius.toFixed(2)}rem</span>
          <span>{variant === "default" ? t.styleDefault : t.styleZinc}</span>
        </>
      }
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[280px_1fr] lg:overflow-hidden">
        {/* Control panel */}
        <div className="flex flex-col gap-5 overflow-y-auto border-b border-border p-4 lg:border-r lg:border-b-0">
          {/* Primary color */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-foreground">
              {t.primaryColor}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={primaryHex}
                onChange={(e) => handlePickerChange(e.target.value)}
                className="size-9 shrink-0 cursor-pointer rounded-md border border-input bg-transparent p-0.5"
                aria-label={t.primaryColor}
              />
              <div className="flex-1">
                <input aria-label={t.primaryColor} type="text" value={hexText}
                  onChange={(e) => handleHexTextChange(e.target.value)}
                  spellCheck={false}
                  className={cn(
                    "h-9 w-full rounded-md border bg-transparent px-2.5 font-mono text-sm outline-none focus:ring-1",
                    hexError
                      ? "border-destructive text-destructive focus:ring-destructive/30"
                      : "border-input focus:border-ring focus:ring-ring/30"
                  )}
                />
              </div>
            </div>
            {hexError && (
              <p className="text-[11px] text-destructive">{t.invalidHex}</p>
            )}

            <div className="flex flex-wrap gap-1.5 pt-1">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => handlePickerChange(color)}
                  style={{ backgroundColor: color }}
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full ring-1 ring-black/10 transition-transform hover:scale-110",
                    primaryHex.toLowerCase() === color && "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                  )}
                  aria-label={color}
                >
                  {primaryHex.toLowerCase() === color && (
                    <Check className="size-3 text-white drop-shadow" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="h-px bg-border" />

          {/* Radius */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-foreground">
                {t.radiusLabel}
              </label>
              <span className="font-mono text-xs text-muted-foreground">
                {radius.toFixed(2)}rem
              </span>
            </div>
            <Slider label="Border radius (rem)"
              value={radius}
              onValueChange={(value) => setRadius(value as number)}
              min={0}
              max={2}
              step={0.05}
            />
          </div>

          <div className="h-px bg-border" />

          {/* Style variant */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-foreground">
              {t.styleVariant}
            </label>
            <div className="flex rounded-md border border-input p-0.5">
              {(["default", "zinc"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setVariant(v)}
                  className={cn(
                    "flex-1 rounded-[5px] px-2 py-1.5 text-xs font-medium transition-colors",
                    variant === v
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {v === "default" ? t.styleDefault : t.styleZinc}
                </button>
              ))}
            </div>
          </div>

          <div className="h-px bg-border" />

          <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-muted-foreground">
            <Palette className="mt-0.5 size-3 shrink-0 text-emerald-700 dark:text-emerald-400" />
            {t.contrastNote}
          </p>
        </div>

        {/* Live preview */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-2">
            <span className="text-xs font-semibold text-muted-foreground">
              {t.preview}
            </span>
            <div className="flex rounded-md border border-input p-0.5">
              <button
                type="button"
                onClick={() => setPreviewMode("light")}
                className={cn(
                  "flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-xs font-medium transition-colors",
                  previewMode === "light"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Sun className="size-3.5" />
                {t.light}
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode("dark")}
                className={cn(
                  "flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-xs font-medium transition-colors",
                  previewMode === "dark"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Moon className="size-3.5" />
                {t.dark}
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto bg-muted/30 p-3 sm:p-4">
            <div
              className={cn(
                "mx-auto max-w-2xl overflow-hidden rounded-[var(--radius-lg)] border border-border shadow-sm",
                previewMode === "dark" && "dark"
              )}
              style={previewVars as React.CSSProperties}
            >
              <ThemeMockPreview language={language} />
            </div>
          </div>
        </div>
      </div>

      {/* Code output modal */}
      <Dialog open={isCodeOpen} onOpenChange={setIsCodeOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{t.codeModalTitle}</DialogTitle>
            <DialogDescription>{t.codeModalDesc}</DialogDescription>
          </DialogHeader>
          <pre className="max-h-[50vh] overflow-auto rounded-lg border border-border bg-muted/40 p-4 font-mono text-xs leading-relaxed whitespace-pre text-foreground">
            <code>{cssBlock}</code>
          </pre>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCodeOpen(false)}>
              {t.close}
            </Button>
            <Button onClick={handleCopyCss} className="gap-1.5">
              <Code2 className="size-3.5" />
              {t.copyCss}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ToolLayout>
  );
}
