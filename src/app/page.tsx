"use client";

import {
  Code2,
  ShieldCheck,
  Terminal,
  Zap,
  Lock,
  Command,
} from "lucide-react";

import { toolsRegistry } from "@/lib/tools-registry";
import { ToolExplorer } from "@/components/home/tool-explorer";
import { useLanguage } from "@/components/language-provider";
import { useModPrefix } from "@/components/shared/mod-key";
import { BrandLogo } from "@/components/layout/brand-logo";
import { SiteFooter } from "@/components/layout/site-footer";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export default function Home() {
  const { dict } = useLanguage();
  const mod = useModPrefix();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    inLanguage: ["vi", "en"],
  };

  return (
    <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-5 sm:gap-10 sm:px-6 lg:px-8 md:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* Ambient background glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-96 overflow-hidden"
      >
        <div
          className="absolute left-1/2 -top-32 h-80 w-[600px] -translate-x-1/2 rounded-full opacity-20 blur-3xl"
          style={{
            backgroundImage:
              "radial-gradient(ellipse at center, var(--primary), transparent 70%)",
          }}
        />
      </div>

      {/* Hero Section: Balanced 2-Column layout on desktop */}
      <section className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12 lg:gap-12">
        {/* Left Column: Title, Subtitle & Glassmorphic Status Bar */}
        <div className="flex flex-col gap-3 sm:gap-5 lg:col-span-7">
          {/* Eyebrow status pill */}
          <div className="hidden w-fit items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-3 py-1 sm:inline-flex text-xs font-medium text-emerald-700 backdrop-blur-sm dark:bg-emerald-500/10 dark:text-emerald-300">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500"></span>
            </span>
            <span>{dict.home.badgeLive}</span>
          </div>

          {/* Main Title & Subtitle */}
          <div className="space-y-3">
            <div className="flex items-center gap-3.5">
              <BrandLogo size={40} withGlow className="shrink-0" />
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Verd<span className="text-gradient-brand">bench</span>
                <span className="sr-only"> — {dict.home.h1Suffix}</span>
              </h1>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {dict.home.subtitle}
            </p>
          </div>

          {/* Inline Glassmorphism Status Bar / Pill Badges */}
          <div className="hidden flex-wrap items-center gap-2.5 pt-1 sm:flex">
            <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3.5 py-1.5 text-xs text-muted-foreground shadow-xs backdrop-blur-md transition-colors hover:border-emerald-500/30">
              <Terminal className="size-3.5 text-emerald-700 dark:text-emerald-400" />
              <span className="font-semibold text-foreground">
                {toolsRegistry.length}
              </span>
              <span>{dict.home.statsTools}</span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3.5 py-1.5 text-xs text-muted-foreground shadow-xs backdrop-blur-md transition-colors hover:border-emerald-500/30">
              <ShieldCheck className="size-3.5 text-emerald-700 dark:text-emerald-400" />
              <span className="font-semibold text-foreground">100%</span>
              <span>{dict.home.statsOffline}</span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3.5 py-1.5 text-xs text-muted-foreground shadow-xs backdrop-blur-md transition-colors hover:border-emerald-500/30">
              <Code2 className="size-3.5 text-emerald-700 dark:text-emerald-400" />
              <span className="font-semibold text-foreground">TypeScript</span>
              <span>{dict.home.statsTypeSafe}</span>
            </div>
          </div>
        </div>

        {/* Right Column: privacy facts. Hidden on phones (the footer and /privacy-policy carry the same promise) so the tool search stays above the fold. */}
        <div className="hidden flex-col lg:col-span-5 lg:flex">
          <div className="relative overflow-hidden rounded-2xl border border-border/70 bg-card/50 p-5 shadow-xs backdrop-blur-md">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border/50 pb-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <Lock className="size-3.5 text-emerald-700 dark:text-emerald-400" />
                <span>{dict.home.quickStatsTitle}</span>
              </div>
              <span className="inline-flex items-center rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-800 dark:text-emerald-300">
                0 telemetry
              </span>
            </div>

            {/* Feature telemetry rows */}
            <div className="mt-3.5 space-y-3">
              <div className="flex items-start gap-2.5 text-xs">
                <Zap className="mt-0.5 size-3.5 shrink-0 text-amber-500/90" />
                <div className="flex-1">
                  <span className="font-medium text-foreground">
                    {dict.home.quickStatsLocal}
                  </span>
                  <p className="text-[11px] text-muted-foreground">
                    Client-side Web APIs &amp; Workers
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 text-xs">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <div className="flex-1">
                  <span className="font-medium text-foreground">
                    {dict.home.quickStatsPrivacy}
                  </span>
                  <p className="text-[11px] text-muted-foreground">
                    No tracking cookies, no analytics
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 text-xs">
                <Command className="mt-0.5 size-3.5 shrink-0 text-primary" />
                <div className="flex-1">
                  <span className="font-medium text-foreground">
                    {dict.home.quickStatsShortcut.replaceAll("⌘", mod)}
                  </span>
                  <p className="text-[11px] text-muted-foreground">
                    {dict.home.quickStatsShortcutHint.replaceAll("⌘", mod)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Tool Explorer: Search, Filters & Cards Grid */}
      <main>
        <h2 className="sr-only">{dict.home.toolsHeading}</h2>
      <ToolExplorer />
      </main>

      {/* Footer */}
      <SiteFooter />
    </div>
  );
}
