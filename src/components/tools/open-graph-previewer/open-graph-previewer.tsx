"use client";

import { useState } from "react";
import { MessageCircle, Search, Users, type LucideIcon } from "lucide-react";

import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import {
  CHAR_LIMITS,
  DEFAULT_OG_METADATA,
  getCounterStatus,
  type CounterStatus,
  type OgMetadata,
} from "@/lib/og-preview-utils";
import { GooglePreview } from "@/components/tools/open-graph-previewer/google-preview";
import { FacebookPreview } from "@/components/tools/open-graph-previewer/facebook-preview";
import { TwitterPreview } from "@/components/tools/open-graph-previewer/twitter-preview";
import { OgCodeViewer } from "@/components/tools/open-graph-previewer/og-code-viewer";

interface OpenGraphPreviewerProps {
  icon: LucideIcon;
}

type Platform = "google" | "facebook" | "twitter";

const COUNTER_CLASSES: Record<CounterStatus, string> = {
  good: "text-emerald-600 dark:text-emerald-400",
  warning: "text-amber-600 dark:text-amber-400",
  danger: "text-rose-600 dark:text-rose-400",
};

export function OpenGraphPreviewer({ icon }: OpenGraphPreviewerProps) {
  const { language } = useLanguage();

  const [data, setData] = useState<OgMetadata>(DEFAULT_OG_METADATA);
  const [platform, setPlatform] = useState<Platform>("google");

  function updateField<K extends keyof OgMetadata>(key: K, value: OgMetadata[K]) {
    setData((prev) => ({ ...prev, [key]: value }));
  }

  const t = {
    title: language === "vi" ? "Trình xem trước Open Graph & SEO" : "Open Graph & SEO Previewer",
    description:
      language === "vi"
        ? "Nhập metadata, xem ngay link của bạn hiển thị ra sao trên Google, Facebook, Twitter — và lấy sẵn code Next.js Metadata."
        : "Enter your metadata and instantly preview how your link looks on Google, Facebook, and Twitter — plus ready-to-use Next.js Metadata code.",
    fieldTitle: language === "vi" ? "Tiêu đề (Title)" : "Title",
    fieldDescription: language === "vi" ? "Mô tả (Description)" : "Description",
    fieldImage: language === "vi" ? "Đường dẫn ảnh (Image URL)" : "Image URL",
    fieldBaseUrl: language === "vi" ? "Đường dẫn trang web (Base URL)" : "Base URL",
    preview: language === "vi" ? "Xem trước" : "Preview",
    codeGen: language === "vi" ? "Trình tạo mã" : "Code generator",
    chars: language === "vi" ? "ký tự" : "chars",
  };

  const PLATFORMS: Array<{ id: Platform; label: string; icon: LucideIcon }> = [
    { id: "google", label: "Google Search", icon: Search },
    { id: "facebook", label: "Facebook / LinkedIn", icon: Users },
    { id: "twitter", label: "Twitter", icon: MessageCircle },
  ];

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <ShareButton persistKey="open-graph-previewer"
          value={data}
          apply={(s) => {
            if (!s || typeof s !== "object") return;
            setData((prev) => {
              const next = { ...prev };
              for (const key of Object.keys(DEFAULT_OG_METADATA) as (keyof OgMetadata)[]) {
                if (typeof s[key] === "string") next[key] = s[key];
              }
              return next;
            });
          }}
        />
      }
      statusBar={
        <>
          <span className={cn("font-mono", COUNTER_CLASSES[getCounterStatus(data.title.length, CHAR_LIMITS.title)])}>
            {t.fieldTitle}: {data.title.length}/{CHAR_LIMITS.title}
          </span>
          <span
            className={cn(
              "font-mono",
              COUNTER_CLASSES[getCounterStatus(data.description.length, CHAR_LIMITS.description)]
            )}
          >
            {t.fieldDescription}: {data.description.length}/{CHAR_LIMITS.description}
          </span>
        </>
      }
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[300px_1fr] lg:overflow-hidden">
        {/* Input panel */}
        <div className="flex flex-col gap-4 overflow-y-auto border-b border-border p-4 lg:border-r lg:border-b-0">
          <FieldWithCounter
            label={t.fieldTitle}
            value={data.title}
            max={CHAR_LIMITS.title}
            onChange={(v) => updateField("title", v)}
            charsLabel={t.chars}
          />
          <FieldWithCounter
            label={t.fieldDescription}
            value={data.description}
            max={CHAR_LIMITS.description}
            onChange={(v) => updateField("description", v)}
            charsLabel={t.chars}
            textarea
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">{t.fieldImage}</label>
            <input
              type="text"
              value={data.imageUrl}
              onChange={(e) => updateField("imageUrl", e.target.value)}
              spellCheck={false}
              className="h-9 w-full rounded-md border border-input bg-transparent px-2.5 font-mono text-xs outline-none focus:border-ring focus:ring-1 focus:ring-ring/30"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-foreground">{t.fieldBaseUrl}</label>
            <input
              type="text"
              value={data.baseUrl}
              onChange={(e) => updateField("baseUrl", e.target.value)}
              spellCheck={false}
              className="h-9 w-full rounded-md border border-input bg-transparent px-2.5 font-mono text-xs outline-none focus:border-ring focus:ring-1 focus:ring-ring/30"
            />
          </div>
        </div>

        {/* Preview + code */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {/* Platform preview */}
          <div className="flex min-h-[320px] flex-[1.3] flex-col overflow-hidden border-b border-border">
            <div className="flex shrink-0 items-center gap-1.5 border-b border-border/70 px-3 py-2 overflow-x-auto">
              {PLATFORMS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPlatform(p.id)}
                  className={cn(
                    "flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    platform === p.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  )}
                >
                  <p.icon className="size-3.5" />
                  {p.label}
                </button>
              ))}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto bg-muted/30 p-4 sm:p-6">
              {platform === "google" && <GooglePreview data={data} />}
              {platform === "facebook" && <FacebookPreview data={data} />}
              {platform === "twitter" && <TwitterPreview data={data} />}
            </div>
          </div>

          {/* Code generator */}
          <div className="min-h-[220px] flex-1 overflow-hidden p-3">
            <OgCodeViewer data={data} />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}

interface FieldWithCounterProps {
  label: string;
  value: string;
  max: number;
  onChange: (value: string) => void;
  charsLabel: string;
  textarea?: boolean;
}

function FieldWithCounter({ label, value, max, onChange, charsLabel, textarea }: FieldWithCounterProps) {
  const status = getCounterStatus(value.length, max);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-foreground">{label}</label>
        <span className={cn("font-mono text-[11px]", COUNTER_CLASSES[status])}>
          {value.length}/{max} {charsLabel}
        </span>
      </div>
      {textarea ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          spellCheck={false}
          className="w-full resize-none rounded-md border border-input bg-transparent px-2.5 py-2 text-xs leading-relaxed outline-none focus:border-ring focus:ring-1 focus:ring-ring/30"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          className="h-9 w-full rounded-md border border-input bg-transparent px-2.5 text-xs outline-none focus:border-ring focus:ring-1 focus:ring-ring/30"
        />
      )}
    </div>
  );
}
