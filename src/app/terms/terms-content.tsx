"use client";

import Link from "next/link";
import { FileText, AlertCircle, ShieldCheck, Scale, Code2, Send, CheckCircle2, ArrowLeft } from "lucide-react";
import { TelegramLink, TelegramQrButton } from "@/components/shared/telegram-contact";

import { STRINGS } from "./terms-content.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { RichText } from "@/components/shared/rich-text";
import { SiteFooter } from "@/components/layout/site-footer";

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc pl-5 space-y-1.5 text-muted-foreground">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function TermsContent() {
  const ui = useToolStrings(STRINGS);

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

      {/* Header */}
      <div className="space-y-3 border-b border-border/60 pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          <FileText className="size-3.5" />
          <span>{ui.badge}</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">{ui.title}</h1>
        <p className="text-sm text-muted-foreground">{ui.effective}</p>
      </div>

      {/* Summary Highlight Box */}
      <div className="rounded-xl border border-border/70 bg-card/70 p-4 sm:p-5 shadow-xs">
        <div className="flex items-start gap-3.5">
          <Scale className="size-6 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-base font-bold text-foreground">{ui.summaryTitle}</h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">{ui.summaryBody}</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col gap-8 text-sm leading-relaxed text-foreground/90">
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">{ui.s1Title}</h2>
          <p>
            <RichText text={ui.s1Body} />
          </p>
          <p className="text-muted-foreground">{ui.s1Body2}</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">{ui.s2Title}</h2>
          <p>{ui.s2Body}</p>
          <div className="rounded-lg border border-border/60 bg-muted/40 p-4 space-y-2">
            <h3 className="font-semibold text-foreground text-xs uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-emerald-700 dark:text-emerald-400" />
              <span>{ui.s2BoxTitle}</span>
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground">{ui.s2BoxBody}</p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <AlertCircle className="size-5 text-amber-700 dark:text-amber-400" />
            <span>{ui.s3Title}</span>
          </h2>
          <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-xs sm:text-sm space-y-2 text-foreground/90">
            <p className="font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">{ui.s3Warn}</p>
            <p className="text-muted-foreground">
              <RichText text={ui.s3Body} />
            </p>
            <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
              {[ui.s3Item1, ui.s3Item2, ui.s3Item3].map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">{ui.s4Title}</h2>
          <p>{ui.s4Body}</p>
          <BulletList items={[ui.s4Item1, ui.s4Item2, ui.s4Item3]} />
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <ShieldCheck className="size-5 text-emerald-700 dark:text-emerald-400" />
            <span>{ui.s5Title}</span>
          </h2>
          <p>{ui.s5Intro}</p>
          <BulletList items={[ui.s5Item1, ui.s5Item2, ui.s5Item3]} />
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Code2 className="size-5 text-emerald-700 dark:text-emerald-400" />
            <span>{ui.s6Title}</span>
          </h2>
          <p>{ui.s6Body}</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">{ui.s7Title}</h2>
          <p>{ui.s7Body}</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">{ui.s8Title}</h2>
          <p>{ui.s8Body}</p>
        </section>

        <section className="space-y-3 rounded-xl border border-border/70 bg-card/60 p-5 mt-4">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Send className="size-5 text-emerald-700 dark:text-emerald-400" />
            <span>{ui.s9Title}</span>
          </h2>
          <p className="text-muted-foreground text-xs sm:text-sm">{ui.s9Body}</p>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <TelegramLink
              className="gap-2 rounded-lg border border-border/80 bg-background px-4 py-2 text-sm font-semibold text-foreground hover:border-emerald-500 hover:text-emerald-600 transition-colors"
              iconClassName="size-4 text-emerald-700 dark:text-emerald-400"
            />
            <TelegramQrButton />
          </div>
        </section>
      </div>

      {/* Footer Navigation Back Link & SiteFooter */}
      <div className="flex items-center justify-between border-t border-border/60 pt-6 text-xs text-muted-foreground">
        <Link href="/" className="text-emerald-700 dark:text-emerald-400 hover:underline font-medium">
          {ui.backToDashboard}
        </Link>
        <Link href="/privacy-policy" className="text-muted-foreground hover:text-foreground hover:underline">
          {ui.toPrivacy}
        </Link>
      </div>

      <SiteFooter />
    </div>
  );
}
