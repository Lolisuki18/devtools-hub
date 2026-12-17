"use client";

import { useState } from "react";
import Link from "next/link";
import {
ArrowLeft,
Rocket,Bug,
Sparkles,
Shield,
Zap,
CheckCircle2,
Clock,
ChevronDown,
ChevronUp
} from "lucide-react";
import { SiteFooter } from "@/components/layout/site-footer";

import { RELEASES, type ChangeType, type Release } from "./changelog-data";
import { RELEASES_EN } from "./changelog-en";
import { useLanguage } from "@/components/language-provider";
import { defineToolStrings, fmt, useToolStrings } from "@/lib/i18n/tool-strings";

const STRINGS = defineToolStrings(
  {
    typeFeature: "Tính năng mới",
    typeFix: "Sửa lỗi",
    typeImprovement: "Cải tiến",
    typeSecurity: "Bảo mật",
    current: "Hiện tại",
    changeCount: "{count} thay đổi — nhấn để xem chi tiết",
    collapse: "Thu gọn",
    backHome: "Quay về trang chủ",
    topBar: "Verdbench • Lịch sử cập nhật",
    heading: "Changelog & Lịch sử cập nhật",
    intro:
      "Theo dõi mọi tính năng mới, cải tiến hiệu năng và bản vá lỗi của Verdbench theo từng phiên bản. Mỗi bản cập nhật đều hướng tới mục tiêu mang lại trải nghiệm lập trình viên nhanh hơn, an toàn hơn.",
    expandAll: "Mở tất cả",
    collapseAll: "Thu tất cả",
    backDashboard: "← Quay lại Bảng điều khiển",
    about: "Giới thiệu",
    shortcuts: "Phím tắt",
  },
  {
    typeFeature: "New features",
    typeFix: "Fixes",
    typeImprovement: "Improvements",
    typeSecurity: "Security",
    current: "Current",
    changeCount: "{count} changes — click to see the details",
    collapse: "Collapse",
    backHome: "Back to home",
    topBar: "Verdbench • Changelog",
    heading: "Changelog & Release History",
    intro:
      "Follow every new feature, performance improvement and bug fix in Verdbench, version by version. Each release aims to give developers a faster, safer experience.",
    expandAll: "Expand all",
    collapseAll: "Collapse all",
    backDashboard: "← Back to the dashboard",
    about: "About",
    shortcuts: "Shortcuts",
  }
);

/** The release in the chosen language; Vietnamese is the source, and a missing English entry falls back to it. */
function localise(release: Release, language: string): Release {
  const en = language === "en" ? RELEASES_EN[release.version] : undefined;
  if (!en) return release;
  return {
    ...release,
    date: en.date,
    label: release.label ? (en.label ?? release.label) : undefined,
    summary: en.summary,
    changes: release.changes.map((change, i) => ({ type: change.type, text: en.changes[i] ?? change.text })),
  };
}

type TypeLabels = Record<ChangeType, string>;

const CHANGE_META: Record<
  ChangeType,
  { icon: typeof Rocket; color: string; bg: string }
> = {
  feature: {
    icon: Sparkles,
    color: "text-emerald-700 dark:text-emerald-400",
    bg: "bg-emerald-500/10",
  },
  fix: {
    icon: Bug,
    color: "text-red-700 dark:text-red-400",
    bg: "bg-red-500/10",
  },
  improvement: {
    icon: Zap,
    color: "text-amber-700 dark:text-amber-400",
    bg: "bg-amber-500/10",
  },
  security: {
    icon: Shield,
    color: "text-blue-700 dark:text-blue-400",
    bg: "bg-blue-500/10",
  },
};


function ChangeIcon({ type }: { type: ChangeType }) {
  const { icon: Icon, color, bg } = CHANGE_META[type];
  return (
    <span className={`inline-flex shrink-0 size-5 items-center justify-center rounded-md ${bg}`}>
      <Icon className={`size-3 ${color}`} />
    </span>
  );
}

function ReleaseCard({
  release,
  idx,
  defaultExpanded,
  labels,
  ui,
}: {
  release: Release;
  idx: number;
  defaultExpanded: boolean;
  labels: TypeLabels;
  ui: { current: string; changeCount: string; collapse: string };
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const isLatest = idx === 0;

  return (
    <article className="relative">
      {/* Timeline dot */}
      <div
        className={`absolute -left-12 flex size-8 items-center justify-center rounded-full border-2 ${
          isLatest
            ? "border-emerald-500 bg-emerald-500/20 text-emerald-800 dark:text-emerald-400"
            : "border-border/60 bg-background text-muted-foreground"
        } shadow-sm`}
      >
        {isLatest ? (
          <Rocket className="size-3.5" />
        ) : (
          <Clock className="size-3.5" />
        )}
      </div>

      {/* Release card */}
      <div
        className={`rounded-2xl border ${
          isLatest
            ? "border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 via-card/80 to-background"
            : "border-border/60 bg-card/50"
        } overflow-hidden transition-all`}
      >
        {/* Clickable header — always visible */}
        <button
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="flex w-full items-start justify-between gap-4 p-5 sm:p-6 text-left group transition-colors hover:bg-muted/20"
        >
          <div className="space-y-1.5 flex-1 min-w-0">
            {/* Version + label row */}
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl font-bold tracking-tight text-foreground font-mono">
                {release.version}
              </h2>
              {release.label && (
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    release.labelVariant === "new"
                      ? "border border-emerald-500/30 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                      : "border border-border/60 bg-muted text-muted-foreground"
                  }`}
                >
                  {release.labelVariant === "new" && (
                    <Sparkles className="size-2.5" />
                  )}
                  {release.label}
                </span>
              )}
              {isLatest && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="size-3" />
                  {ui.current}
                </span>
              )}
            </div>

            {/* Date */}
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="size-3" />
              {release.date}
            </p>

            {/* Summary — always visible */}
            <p className="text-sm text-muted-foreground leading-relaxed pt-0.5">
              {release.summary}
            </p>

            {/* Collapsed count hint */}
            {!expanded && (
              <p className="text-[11px] text-muted-foreground pt-1">
                {fmt(ui.changeCount, { count: release.changes.length })}
              </p>
            )}
          </div>

          {/* Expand / collapse icon */}
          <div
            className={`mt-1 flex shrink-0 size-7 items-center justify-center rounded-lg border transition-all ${
              expanded
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-400"
                : "border-border/60 bg-muted/50 text-muted-foreground group-hover:border-border group-hover:text-foreground"
            }`}
          >
            {expanded ? (
              <ChevronUp className="size-3.5" />
            ) : (
              <ChevronDown className="size-3.5" />
            )}
          </div>
        </button>

        {/* Collapsible change list */}
        {expanded && (
          <div className="border-t border-border/40 px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
            {/* Badge count summary */}
            <div className="mb-4 flex flex-wrap gap-2">
              {(Object.keys(CHANGE_META) as ChangeType[]).map((type) => {
                const count = release.changes.filter((c) => c.type === type).length;
                if (count === 0) return null;
                const meta = CHANGE_META[type];
                const Icon = meta.icon;
                return (
                  <span
                    key={type}
                    className={`inline-flex items-center gap-1 rounded-md ${meta.bg} px-2 py-0.5 text-[10px] font-semibold ${meta.color}`}
                  >
                    <Icon className="size-2.5" />
                    {count} {labels[type]}
                  </span>
                );
              })}
            </div>

            <ul className="space-y-2.5">
              {release.changes.map((change, cIdx) => (
                <li key={cIdx} className="flex items-start gap-2.5 text-sm">
                  <ChangeIcon type={change.type} />
                  <span className="text-foreground/85 leading-relaxed">
                    {change.text}
                  </span>
                </li>
              ))}
            </ul>

            {/* Collapse button at the bottom */}
            <button
              onClick={() => setExpanded(false)}
              className="mt-5 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronUp className="size-3.5" />
              {ui.collapse}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export function ChangelogContent() {
  const ui = useToolStrings(STRINGS);
  const { language } = useLanguage();
  const labels: TypeLabels = { feature: ui.typeFeature, fix: ui.typeFix, improvement: ui.typeImprovement, security: ui.typeSecurity };
  const [allExpanded, setAllExpanded] = useState<boolean | null>(null);

  return (
    <div className="relative mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 md:py-12">
      {/* Back to home */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-border/80 bg-background/80 px-3.5 py-1.5 text-xs font-semibold text-foreground hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-600 transition-all shadow-xs"
        >
          <ArrowLeft className="size-3.5" />
          <span>{ui.backHome}</span>
        </Link>
        <span className="hidden text-xs text-muted-foreground sm:inline">
          {ui.topBar}
        </span>
      </div>

      {/* Page header */}
      <div className="space-y-3 border-b border-border/60 pb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          <Rocket className="size-3.5" />
          <span>Release Notes</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {ui.heading}
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">
          {ui.intro}
        </p>
      </div>

      {/* Legend + global expand/collapse controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {(Object.entries(CHANGE_META) as [ChangeType, (typeof CHANGE_META)[ChangeType]][]).map(
            ([type, meta]) => {
              const Icon = meta.icon;
              return (
                <div
                  key={type}
                  className={`inline-flex items-center gap-1.5 rounded-lg ${meta.bg} px-2.5 py-1 text-[11px] font-semibold ${meta.color}`}
                >
                  <Icon className="size-3" />
                  {labels[type]}
                </div>
              );
            },
          )}
        </div>

        {/* Expand / Collapse all */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={() => setAllExpanded(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-muted/40 px-3 py-1.5 text-[11px] font-semibold text-muted-foreground hover:border-emerald-500/40 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <ChevronDown className="size-3.5" />
            {ui.expandAll}
          </button>
          <button
            onClick={() => setAllExpanded(false)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-muted/40 px-3 py-1.5 text-[11px] font-semibold text-muted-foreground hover:border-border hover:text-foreground transition-colors"
          >
            <ChevronUp className="size-3.5" />
            {ui.collapseAll}
          </button>
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-4 top-2 bottom-2 w-px bg-gradient-to-b from-emerald-500/40 via-border/40 to-transparent" />

        <div className="flex flex-col gap-8 pl-12">
          {RELEASES.map((release, idx) => (
            <ReleaseCard
              key={`${release.version}-${allExpanded}`}
              release={localise(release, language)}
              labels={labels}
              ui={ui}
              idx={idx}
              defaultExpanded={allExpanded !== null ? allExpanded : idx === 0}
            />
          ))}
        </div>
      </div>

      {/* Footer nav */}
      <div className="flex items-center justify-between border-t border-border/60 pt-6 text-xs text-muted-foreground">
        <Link
          href="/"
          className="text-emerald-700 dark:text-emerald-400 hover:underline font-medium"
        >
          {ui.backDashboard}
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/about" className="hover:text-foreground hover:underline transition-colors">
            {ui.about}
          </Link>
          <span>•</span>
          <Link href="/shortcuts" className="hover:text-foreground hover:underline transition-colors">
            {ui.shortcuts}
          </Link>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
