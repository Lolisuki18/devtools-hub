"use client";

import Link from "next/link";
import { Sparkles, ShieldCheck, Zap, Cpu, Layers, Code2, Send, CheckCircle2, Lock, ArrowRight, ArrowLeft } from "lucide-react";
import { TelegramQrButton } from "@/components/shared/telegram-contact";
import { CONTACT_TELEGRAM_URL } from "@/lib/contact";

import { STRINGS } from "./about-content.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { RichText } from "@/components/shared/rich-text";
import { BrandLogo } from "@/components/layout/brand-logo";
import { SiteFooter } from "@/components/layout/site-footer";
import { useLanguage } from "@/components/language-provider";
import { toolsRegistry } from "@/lib/tools-registry";

export function AboutContent() {
  const ui = useToolStrings(STRINGS);
  const { dict } = useLanguage();

  const techStack = [
    { name: "Next.js (App Router)", role: ui.tech1, tag: "Framework" },
    { name: "Web Crypto API", role: ui.tech2, tag: "Security" },
    { name: "Tailwind CSS & Base UI", role: ui.tech3, tag: "Styling" },
    { name: "Quicktype Core", role: ui.tech4, tag: "Engine" },
    { name: "Web Workers & Local Storage", role: ui.tech5, tag: "Performance" },
    { name: "TypeScript", role: ui.tech6, tag: "Language" },
  ];

  const values = [
    { icon: ShieldCheck, title: ui.value1Title, desc: ui.value1Desc },
    { icon: Zap, title: ui.value2Title, desc: ui.value2Desc },
    { icon: Lock, title: ui.value3Title, desc: ui.value3Desc },
  ];

  return (
    <div className="relative mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 md:py-12">
      {/* Top Action Bar: Back to Home */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-border/80 bg-background/80 px-3.5 py-1.5 text-xs font-semibold text-foreground hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-600 transition-all shadow-xs"
        >
          <ArrowLeft className="size-3.5" />
          <span>{ui.backHome}</span>
        </Link>
        <span className="text-xs text-muted-foreground hidden sm:inline">{ui.topTag}</span>
      </div>

      {/* Hero Header */}
      <div className="flex flex-col items-start gap-4 border-b border-border/60 pb-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
            <Sparkles className="size-3.5" />
            <span>{ui.badge}</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">{ui.title}</h1>
          <p className="text-base text-muted-foreground max-w-2xl leading-relaxed">{ui.lead}</p>
        </div>

        <div className="hidden sm:flex shrink-0 p-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 shadow-inner">
          <BrandLogo size={56} withGlow={true} />
        </div>
      </div>

      {/* Mission */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <Layers className="size-6 text-emerald-700 dark:text-emerald-400" />
          <span>{ui.missionTitle}</span>
        </h2>
        <div className="space-y-3 text-sm leading-relaxed text-foreground/90">
          <p>
            <RichText text={ui.mission1} />
          </p>
          <p>
            <RichText text={ui.mission2} />
          </p>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 sm:p-5 mt-2">
            <p className="font-semibold text-foreground text-sm">{ui.missionBoxTitle}</p>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1 leading-relaxed">
              <RichText text={ui.missionBoxBody} />
            </p>
          </div>
        </div>
      </section>

      {/* Core values */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-foreground">{ui.valuesTitle}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {values.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-border/70 bg-card/70 p-5 space-y-2.5 transition-all hover:border-emerald-500/40 hover:shadow-xs"
              >
                <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-800 dark:text-emerald-400">
                  <Icon className="size-5" />
                </div>
                <h3 className="font-bold text-foreground text-base">{item.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tech stack */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Cpu className="size-5 text-emerald-700 dark:text-emerald-400" />
          <span>{ui.techTitle}</span>
        </h2>
        <p className="text-sm text-muted-foreground">{ui.techIntro}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {techStack.map((tech) => (
            <div
              key={tech.name}
              className="flex items-start justify-between rounded-lg border border-border/60 bg-muted/30 p-3.5 hover:bg-muted/50 transition-colors"
            >
              <div className="space-y-1">
                <div className="font-semibold text-foreground text-sm flex items-center gap-2">
                  <Code2 className="size-4 text-emerald-700 dark:text-emerald-400" />
                  <span>{tech.name}</span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{tech.role}</p>
              </div>
              <span className="rounded-md bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground shrink-0 ml-2">
                {tech.tag}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Tools */}
      <section className="space-y-4 rounded-xl border border-border/70 bg-card/60 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-foreground">{fmt(ui.toolsTitle, { count: toolsRegistry.length })}</h2>
            <p className="text-xs text-muted-foreground">{ui.toolsSub}</p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:text-emerald-500 transition-colors"
          >
            <span>{ui.toolsLink}</span>
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 text-xs">
          {toolsRegistry.map((tool, idx) => (
            <div
              key={tool.id}
              className="flex items-center gap-1.5 rounded-md border border-border/50 bg-background/50 px-2.5 py-1.5 text-foreground/85 font-medium"
            >
              <CheckCircle2 className="size-3 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span className="truncate">
                {idx + 1}. {dict.tools[tool.id].title}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section className="space-y-4 rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 via-card/80 to-background p-6 sm:p-8">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            <Send className="size-3.5" />
            <span>{ui.contactTag}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-foreground">{ui.contactTitle}</h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl leading-relaxed">{ui.contactBody}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={CONTACT_TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-emerald-500 transition-colors"
          >
            <Send className="size-4" />
            <span>{ui.contactButton}</span>
          </a>
          <TelegramQrButton />
        </div>
      </section>

      {/* Footer navigation */}
      <div className="flex items-center justify-between border-t border-border/60 pt-6 text-xs text-muted-foreground">
        <Link href="/" className="text-emerald-700 dark:text-emerald-400 hover:underline font-medium">
          {ui.backToDashboard}
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/privacy-policy" className="text-muted-foreground hover:text-foreground hover:underline">
            {ui.privacy}
          </Link>
          <span>•</span>
          <Link href="/terms" className="text-muted-foreground hover:text-foreground hover:underline">
            {ui.terms}
          </Link>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
