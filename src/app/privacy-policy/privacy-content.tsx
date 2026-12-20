"use client";

import Link from "next/link";
import { ShieldCheck, Lock, Cookie, ExternalLink, Send, ServerOff, ArrowLeft } from "lucide-react";
import { TelegramLink, TelegramQrButton } from "@/components/shared/telegram-contact";

import { STRINGS } from "./privacy-content.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { RichText } from "@/components/shared/rich-text";
import { SiteFooter } from "@/components/layout/site-footer";

const STRONG = "text-foreground";

const AD_LINKS = [
  { href: "https://www.google.com/settings/ads", key: "s3Link1" },
  { href: "http://www.aboutads.info/choices/", key: "s3Link2" },
  { href: "http://www.networkadvertising.org/choices/", key: "s3Link3" },
] as const;

export function PrivacyContent() {
  const ui = useToolStrings(STRINGS);

  const cards = [
    { title: ui.s2Card1Title, body: ui.s2Card1 },
    { title: ui.s2Card2Title, body: ui.s2Card2 },
    { title: ui.s2Card3Title, body: ui.s2Card3 },
    { title: ui.s2Card4Title, body: ui.s2Card4 },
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

      {/* Header */}
      <div className="space-y-3 border-b border-border/60 pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          <ShieldCheck className="size-3.5" />
          <span>{ui.badge}</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">{ui.title}</h1>
        <p className="text-sm text-muted-foreground">{ui.updated}</p>
      </div>

      {/* Core Privacy Pillar Banner */}
      <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4 sm:p-5">
        <div className="flex items-start gap-3.5">
          <ServerOff className="size-6 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-base font-bold text-foreground">{ui.pillarTitle}</h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              <RichText text={ui.pillarBody} />
            </p>
          </div>
        </div>
      </div>

      {/* Main Legal Content */}
      <div className="flex flex-col gap-8 text-sm leading-relaxed text-foreground/90">
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <span>{ui.s1Title}</span>
          </h2>
          <p>{ui.s1Intro}</p>
          <ul className="list-disc pl-5 space-y-1.5 text-muted-foreground">
            {[
              [ui.s1Item1Label, ui.s1Item1],
              [ui.s1Item2Label, ui.s1Item2],
              [ui.s1Item3Label, ui.s1Item3],
            ].map(([label, body]) => (
              <li key={label}>
                <strong className="text-foreground">{label}</strong> {body}
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Cookie className="size-5 text-emerald-700 dark:text-emerald-400" />
            <span>{ui.s2Title}</span>
          </h2>
          <p>{ui.s2Intro}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {cards.map((card) => (
              <div key={card.title} className="rounded-lg border border-border/70 bg-card/60 p-3">
                <h3 className="font-semibold text-foreground text-xs mb-1">{card.title}</h3>
                <p className="text-xs text-muted-foreground">{card.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3 rounded-xl border border-border/80 bg-card/40 p-5">
          <div className="flex items-center gap-2">
            <Lock className="size-5 text-emerald-700 dark:text-emerald-400" />
            <h2 className="text-xl font-bold text-foreground">{ui.s3Title}</h2>
          </div>
          <p className="text-muted-foreground">
            <RichText text={ui.s3Intro} strongClassName={STRONG} />
          </p>
          <div className="space-y-2.5 text-xs sm:text-sm text-muted-foreground">
            {[ui.s3Item1, ui.s3Item2, ui.s3Item3].map((item) => (
              <p key={item}>
                <RichText text={item} strongClassName={STRONG} />
              </p>
            ))}
            <div className="flex flex-wrap gap-2 pt-1">
              {AD_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:border-emerald-500/50 hover:text-emerald-600 transition-colors"
                >
                  <span>{ui[link.key]}</span>
                  <ExternalLink className="size-3" />
                </a>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">{ui.s4Title}</h2>
          <p className="text-muted-foreground">{ui.s4Body}</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">{ui.s5Title}</h2>
          <p className="text-muted-foreground">{ui.s5Body}</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">{ui.s6Title}</h2>
          <p className="text-muted-foreground">{ui.s6Body}</p>
        </section>

        <section className="space-y-3 rounded-xl border border-border/80 bg-card/60 p-5">
          <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
            <Send className="size-4 text-emerald-700 dark:text-emerald-400" />
            <span>{ui.s7Title}</span>
          </h2>
          <p className="text-muted-foreground text-xs sm:text-sm">{ui.s7Body}</p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <TelegramLink className="font-mono text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-400" iconClassName="size-4" />
            <TelegramQrButton />
          </div>
        </section>
      </div>

      {/* Back to Home Link & SiteFooter */}
      <div className="pt-4 border-t border-border/60 flex justify-between items-center text-xs text-muted-foreground">
        <Link href="/" className="hover:text-foreground transition-colors hover:underline">
          {ui.backToDashboard}
        </Link>
        <Link href="/terms" className="hover:text-foreground transition-colors hover:underline">
          {ui.toTerms}
        </Link>
      </div>

      <SiteFooter />
    </div>
  );
}
