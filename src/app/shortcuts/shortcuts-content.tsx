"use client";

import Link from "next/link";
import { ArrowLeft, Keyboard, FileJson, FileText, Command, Search, Sun, Monitor, Globe2, ChevronDown, CornerDownLeft, Slash } from "lucide-react";

import { STRINGS } from "./shortcuts-content.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { RichText } from "@/components/shared/rich-text";
import { SiteFooter } from "@/components/layout/site-footer";
import { useLanguage } from "@/components/language-provider";
import { useModKey, useModPrefix } from "@/components/shared/mod-key";
import { toolsRegistry, type ToolId } from "@/lib/tools-registry";

interface ShortcutSection {
  title: string;
  icon: typeof Keyboard;
  shortcuts: { keys: string[]; description: string }[];
}

function Kbd({ children }: { children: string }) {
  return (
    <kbd className="inline-flex h-7 min-w-[28px] items-center justify-center rounded-md border border-border/80 bg-muted px-2 font-mono text-[11px] font-semibold text-foreground shadow-[0_2px_0_0_hsl(var(--border))]">
      {children}
    </kbd>
  );
}

export function ShortcutsContent() {
  const ui = useToolStrings(STRINGS);
  const { dict } = useLanguage();
  const modKey = useModKey();
  const mod = useModPrefix();

  const label = (id: ToolId) => {
    const tool = toolsRegistry.find((t) => t.id === id);
    return tool?.shortcut ? ` (${mod}${tool.shortcut.toUpperCase()})` : "";
  };

  const sections: ShortcutSection[] = [
    {
      title: ui.navTitle,
      icon: Keyboard,
      shortcuts: [
        { keys: [modKey, "K"], description: ui.navPalette },
        { keys: ["/"], description: ui.navSlash },
        { keys: ["?"], description: ui.navHelp },
        { keys: ["Esc"], description: ui.navEsc },
        { keys: [modKey, "B"], description: ui.navSidebar },
        { keys: [modKey, "Enter"], description: ui.toolRun },
        { keys: [modKey, "Shift", "Enter"], description: ui.toolCopy },
      ],
    },
    {
      title: `${ui.jsonTitle}${label("json-formatter")}`,
      icon: FileJson,
      shortcuts: [{ keys: [modKey, "Enter"], description: ui.jsonFormat }],
    },
    {
      title: `${ui.diffTitle}${label("text-diff-checker")}`,
      icon: FileText,
      shortcuts: [{ keys: [modKey, "Enter"], description: ui.diffCompare }],
    },
    {
      title: ui.paletteTitle,
      icon: Search,
      shortcuts: [
        { keys: ["↑", "↓"], description: ui.paletteMove },
        { keys: ["Enter"], description: ui.paletteOpen },
        { keys: ["Esc"], description: ui.paletteClose },
      ],
    },
  ];

  const tips = [
    { icon: CornerDownLeft, text: ui.tip1.replaceAll("⌘", mod) },
    { icon: Slash, text: ui.tip2 },
    { icon: ChevronDown, text: ui.tip3 },
    { icon: Sun, text: ui.tip4 },
  ];

  return (
    <div className="relative mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 md:py-12">
      {/* Back to home */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-border/80 bg-background/80 px-3.5 py-1.5 text-xs font-semibold text-foreground hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-600 transition-all shadow-xs"
        >
          <ArrowLeft className="size-3.5" />
          <span>{ui.backHome}</span>
        </Link>
        <span className="hidden text-xs text-muted-foreground sm:inline">{ui.topTag}</span>
      </div>

      {/* Page header */}
      <div className="space-y-3 border-b border-border/60 pb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          <Keyboard className="size-3.5" />
          <span>{ui.badge}</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">{ui.title}</h1>
        <p className="text-sm text-muted-foreground max-w-2xl leading-relaxed">{ui.lead}</p>
        <div className="inline-flex items-center gap-1.5 rounded-lg border border-border/60 bg-muted/50 px-3 py-1.5 text-[11px] text-muted-foreground">
          <Monitor className="size-3.5" />
          <span>
            <RichText text={ui.platformNote} />
          </span>
        </div>
      </div>

      {/* Quick launch grid */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
          <Command className="size-5 text-emerald-700 dark:text-emerald-400" />
          {ui.quickLaunch.replaceAll("⌘", mod)}
        </h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {toolsRegistry
            .filter((tool) => tool.shortcut)
            .map((tool) => {
              const Icon = tool.icon;
              return (
                <div
                  key={tool.id}
                  className="group flex items-center gap-3 rounded-xl border border-border/70 bg-card/60 p-3.5 hover:border-emerald-500/30 hover:bg-emerald-500/5 transition-all"
                >
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-800 dark:text-emerald-400">
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-foreground/90">{dict.tools[tool.id].title}</p>
                    <div className="mt-1 flex items-center gap-1">
                      <Kbd>{modKey}</Kbd>
                      <Kbd>{(tool.shortcut || "").toUpperCase()}</Kbd>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </section>

      {/* Sections */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <section key={section.title} className="space-y-3 rounded-xl border border-border/70 bg-card/50 p-5">
              <h2 className="flex items-center gap-2 text-sm font-bold text-foreground">
                <Icon className="size-4 text-emerald-700 dark:text-emerald-400" />
                {section.title}
              </h2>
              <ul className="space-y-2.5">
                {section.shortcuts.map((sc) => (
                  <li key={sc.description} className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-foreground/80 leading-relaxed">{sc.description}</span>
                    <div className="flex shrink-0 items-center gap-1">
                      {sc.keys.map((k) => (
                        <Kbd key={k}>{k}</Kbd>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {/* Tips */}
      <section className="rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/5 via-card/80 to-background p-5 sm:p-6 space-y-3">
        <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
          <Globe2 className="size-4 text-emerald-700 dark:text-emerald-400" />
          {ui.tipsTitle}
        </h2>
        <ul className="space-y-2 text-xs text-muted-foreground leading-relaxed">
          {tips.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-start gap-2">
              <Icon className="mt-0.5 size-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
              <span>
                <RichText text={text} strongClassName="text-foreground" />
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Footer nav */}
      <div className="flex items-center justify-between border-t border-border/60 pt-6 text-xs text-muted-foreground">
        <Link href="/" className="text-emerald-700 dark:text-emerald-400 hover:underline font-medium">
          {ui.backToDashboard}
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/changelog" className="hover:text-foreground hover:underline transition-colors">
            {ui.changelog}
          </Link>
          <span>•</span>
          <Link href="/about" className="hover:text-foreground hover:underline transition-colors">
            {ui.about}
          </Link>
        </div>
      </div>

      <SiteFooter />
    </div>
  );
}
