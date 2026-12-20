"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, ShieldCheck, TriangleAlert } from "lucide-react";

import { STRINGS } from "./verify-privacy-content.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { SiteFooter } from "@/components/layout/site-footer";
import { Button } from "@/components/ui/button";
import { groupByOrigin, parseConnectSources, type OriginGroup } from "./verify-privacy-utils";

type CspState = { status: "loading" } | { status: "missing" } | { status: "ready"; sources: string[]; raw: string };
type BlockState = "idle" | "running" | "blocked" | "notBlocked";

export function VerifyPrivacyContent() {
  const ui = useToolStrings(STRINGS);

  const [csp, setCsp] = useState<CspState>({ status: "loading" });
  const [groups, setGroups] = useState<OriginGroup[]>([]);
  const [block, setBlock] = useState<BlockState>("idle");

  // Check 1: the CSP header of this very page (a same-origin request is allowed by connect-src 'self').
  useEffect(() => {
    let cancelled = false;
    fetch(window.location.href, { method: "HEAD", cache: "no-store" })
      .then((res) => {
        if (cancelled) return;
        const raw = res.headers.get("content-security-policy");
        setCsp(raw ? { status: "ready", sources: parseConnectSources(raw), raw } : { status: "missing" });
      })
      .catch(() => !cancelled && setCsp({ status: "missing" }));
    return () => {
      cancelled = true;
    };
  }, []);

  // Check 2: everything the browser fetched for this page, grouped by origin.
  useEffect(() => {
    const read = () => {
      const urls = performance.getEntriesByType("resource").map((e) => e.name);
      urls.unshift(window.location.href);
      setGroups(groupByOrigin(urls, window.location.origin));
    };
    read();
    const timer = window.setTimeout(read, 1500); // late resources (fonts, scripts) show up shortly after load
    return () => window.clearTimeout(timer);
  }, []);

  // Check 3: a request to a host the CSP does not allow must be stopped by the browser itself.
  const tryToSend = () => {
    setBlock("running");
    let violated = false;
    const onViolation = (e: SecurityPolicyViolationEvent) => {
      if (e.blockedURI.includes("verdbench-privacy-test.invalid")) violated = true;
    };
    document.addEventListener("securitypolicyviolation", onViolation);
    fetch("https://verdbench-privacy-test.invalid/", { mode: "no-cors", cache: "no-store" })
      .then(() => undefined, () => undefined)
      .finally(() => {
        // the violation event is queued as a task and can arrive just after the promise settles
        window.setTimeout(() => {
          document.removeEventListener("securitypolicyviolation", onViolation);
          setBlock(violated ? "blocked" : "notBlocked");
        }, 50);
      });
  };

  const onlyDeclared = groups.every((g) => g.sameOrigin);

  const steps = [
    { title: ui.step1Title, body: ui.step1 },
    { title: ui.step2Title, body: ui.step2 },
    { title: ui.step3Title, body: ui.step3 },
    { title: ui.step4Title, body: ui.step4 },
  ];

  return (
    <div className="relative mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 md:py-12">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-border/80 bg-background/80 px-3.5 py-1.5 text-xs font-semibold text-foreground shadow-xs transition-all hover:border-emerald-500/40 hover:bg-emerald-500/10"
        >
          <ArrowLeft className="size-3.5" />
          <span>{ui.backHome}</span>
        </Link>
      </div>

      <header className="space-y-3 border-b border-border/60 pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          <ShieldCheck className="size-3.5" />
          <span>{ui.badge}</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">{ui.title}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">{ui.intro}</p>
      </header>

      <section className="space-y-4" aria-labelledby="steps-title">
        <h2 id="steps-title" className="text-lg font-bold text-foreground">{ui.stepsTitle}</h2>
        <ol className="space-y-3">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-3 rounded-xl border border-border/70 bg-card/60 p-4">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-xs font-bold text-emerald-800 dark:text-emerald-300">{i + 1}</span>
              <div>
                <h3 className="text-sm font-semibold text-foreground">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <h3 className="text-sm font-semibold text-foreground">{ui.exceptionsTitle}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{ui.exceptions}</p>
        </div>
      </section>

      <section className="space-y-4" aria-labelledby="live-title">
        <h2 id="live-title" className="text-lg font-bold text-foreground">{ui.liveTitle}</h2>

        <article className="space-y-2 rounded-xl border border-border/70 bg-card/60 p-4" aria-live="polite">
          <h3 className="text-sm font-semibold text-foreground">{ui.check1Title}</h3>
          {csp.status === "loading" && <p className="text-xs text-muted-foreground">{ui.check1Loading}</p>}
          {csp.status === "missing" && <p className="text-xs text-amber-700 dark:text-amber-400">{ui.check1Missing}</p>}
          {csp.status === "ready" && (
            <>
              <p className="text-xs text-muted-foreground">{ui.check1Hosts}</p>
              <ul className="flex flex-wrap gap-1.5" data-testid="csp-sources">
                {(csp.sources.length ? csp.sources : [ui.check1OnlySelf]).map((s) => (
                  <li key={s} className="rounded-md border border-border/70 bg-muted/40 px-2 py-0.5 font-mono text-[11px] text-foreground">{s}</li>
                ))}
              </ul>
            </>
          )}
        </article>

        <article className="space-y-2 rounded-xl border border-border/70 bg-card/60 p-4">
          <h3 className="text-sm font-semibold text-foreground">{ui.check2Title}</h3>
          <p className="text-xs text-muted-foreground">{ui.check2Desc}</p>
          {groups.length === 0 ? (
            <p className="text-xs text-muted-foreground">{ui.check2Empty}</p>
          ) : (
            <ul className="divide-y divide-border/50 text-xs" data-testid="origin-list">
              {groups.map((g) => (
                <li key={g.origin} className="flex flex-wrap items-center justify-between gap-2 py-1.5">
                  <span className="break-all font-mono text-foreground">{g.origin}</span>
                  <span className="flex items-center gap-2 text-muted-foreground">
                    {fmt(ui.check2Count, { count: String(g.count) })}
                    <span className={g.sameOrigin ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"}>
                      {g.sameOrigin ? ui.check2Same : ui.check2Other}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {groups.length > 0 && (
            <p className={`flex items-start gap-1.5 pt-1 text-xs ${onlyDeclared ? "text-emerald-700 dark:text-emerald-400" : "text-amber-700 dark:text-amber-400"}`}>
              {onlyDeclared ? <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" /> : <TriangleAlert className="mt-0.5 size-3.5 shrink-0" />}
              {onlyDeclared ? ui.verdictOk : ui.verdictOther}
            </p>
          )}
        </article>

        <article className="space-y-2 rounded-xl border border-border/70 bg-card/60 p-4" aria-live="polite">
          <h3 className="text-sm font-semibold text-foreground">{ui.check3Title}</h3>
          <p className="text-xs text-muted-foreground">{ui.check3Desc}</p>
          <Button size="sm" variant="outline" onClick={tryToSend} disabled={block === "running"}>
            {block === "running" ? ui.check3Running : ui.check3Button}
          </Button>
          {block === "blocked" && (
            <p role="status" className="flex items-start gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
              {ui.check3Blocked}
            </p>
          )}
          {block === "notBlocked" && (
            <p role="status" className="flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-400">
              <TriangleAlert className="mt-0.5 size-3.5 shrink-0" />
              {ui.check3NotBlocked}
            </p>
          )}
        </article>
      </section>

      <p className="text-xs leading-relaxed text-muted-foreground">{ui.footnote}</p>
      <SiteFooter />
    </div>
  );
}
