"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, Eraser, Sparkles, Eye, EyeOff, type LucideIcon } from "lucide-react";

import { STRINGS } from "./totp-generator.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import {
  base32Decode,
  counterAt,
  DEFAULT_TOTP_OPTIONS,
  formatCode,
  hotp,
  isOtpauth,
  MIN_SECRET_BYTES,
  parseOtpauth,
  secondsRemaining,
  TOTP_ALGORITHMS,
  TotpInputError,
  type TotpAlgorithm,
  type TotpOptions,
} from "@/lib/totp-generator-utils";

interface TotpGeneratorProps {
  icon: LucideIcon;
}

type Parsed =
  | { status: "empty" }
  | { status: "error"; error: "invalidSecret" | "invalidUri" | "notTotp" | "missingSecret" | "badAlgorithm" | "badDigits" | "badPeriod" }
  | { status: "ok"; secret: Uint8Array; options: TotpOptions; account: string; issuer: string; fromLink: boolean };

function parseInput(input: string, manual: TotpOptions): Parsed {
  if (!input.trim()) return { status: "empty" };
  try {
    if (isOtpauth(input)) {
      const info = parseOtpauth(input);
      return { status: "ok", secret: base32Decode(info.secret), options: info.options, account: info.account, issuer: info.issuer, fromLink: true };
    }
    return { status: "ok", secret: base32Decode(input), options: manual, account: "", issuer: "", fromLink: false };
  } catch (e) {
    const code = e instanceof TotpInputError ? e.message : "invalidSecret";
    return { status: "error", error: code as Extract<Parsed, { status: "error" }>["error"] };
  }
}

const inputClass =
  "w-full rounded-lg border border-input bg-background p-2.5 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20";

export function TotpGenerator({ icon }: TotpGeneratorProps) {
  const { dict } = useLanguage();
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();

  const [input, setInput] = useState("");
  const [show, setShow] = useState(false);
  const [manual, setManual] = useState<TotpOptions>(DEFAULT_TOTP_OPTIONS);
  // Unix time in seconds; null until the first client tick so nothing time-dependent is rendered on the server.
  const [now, setNow] = useState<number | null>(null);
  const [codes, setCodes] = useState<{ key: string; previous: string; current: string; next: string } | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now() / 1000);
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 250);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  const parsed = useMemo(() => parseInput(input, manual), [input, manual]);
  const ok = parsed.status === "ok" ? parsed : null;
  const counter = ok && now !== null ? counterAt(now, ok.options.period) : null;
  const key = ok && counter !== null ? `${input}|${ok.options.algorithm}|${ok.options.digits}|${ok.options.period}|${counter}` : null;

  useEffect(() => {
    if (!ok || counter === null || key === null) return;
    let cancelled = false;
    const { digits, algorithm } = ok.options;
    Promise.all([hotp(ok.secret, counter - 1, digits, algorithm), hotp(ok.secret, counter, digits, algorithm), hotp(ok.secret, counter + 1, digits, algorithm)])
      .then(([previous, current, next]) => !cancelled && setCodes({ key, previous, current, next }))
      .catch(() => !cancelled && setCodes(null));
    return () => {
      cancelled = true;
    };
    // `ok` is derived from `input`/`manual` and already part of `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const visible = key !== null && codes?.key === key ? codes : null;
  const remaining = ok && now !== null ? secondsRemaining(now, ok.options.period) : null;
  const options = ok?.options ?? manual;

  const digitOptions = [6, 7, 8].map((d) => ({ value: d, label: String(d) }));
  const periodOptions = [15, 30, 60].map((p) => ({ value: p, label: `${p}s` }));
  const algoOptions = TOTP_ALGORITHMS.map((a) => ({ value: a as TotpAlgorithm, label: a }));
  const locked = !!ok?.fromLink;

  return (
    <ToolLayout
      title={ui.title}
      description={ui.description}
      icon={icon}
      actions={
        <>
        <Button variant="ghost" size="sm" onClick={() => setInput("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ")} className="gap-1.5 text-muted-foreground hover:text-foreground">
          <Sparkles className="size-3.5" />
          <span className="sr-only sm:not-sr-only">{dict.common.useSample}</span>
        </Button>
        <Button variant="ghost" size="sm" onClick={() => { setInput(""); setCodes(null); }} className="gap-1.5 text-muted-foreground hover:text-foreground">
          <Eraser className="size-3.5" />
          <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
        </Button>
        </>
      }
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-2">
        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="totp-secret" className="text-xs font-semibold text-foreground">{ui.secret}</label>
            <div className="flex items-center gap-1.5">
              <input
                id="totp-secret"
                type={show ? "text" : "password"}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={ui.secretPlaceholder}
                spellCheck={false}
                autoComplete="off"
                className={inputClass}
              />
              <Button variant="ghost" size="icon-sm" aria-label={show ? ui.hide : ui.show} onClick={() => setShow((v) => !v)}>
                {show ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              </Button>
            </div>
            <p className="text-[11px] text-muted-foreground">{ui.secretNote}</p>
          </div>

        </section>

        <section className="flex flex-col gap-3" aria-live="off">
          {parsed.status === "empty" && <p className="text-xs text-muted-foreground">{ui.empty}</p>}
          {parsed.status === "error" && <p role="alert" className="text-xs text-red-500">{ui[parsed.error]}</p>}
          {ok && (
            <div className="flex flex-col gap-3 rounded-lg border border-border/80 bg-muted/20 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-foreground">{ui.current}</h3>
                {remaining !== null && <span className="font-mono text-xs text-muted-foreground">{fmt(ui.expiresIn, { seconds: Math.ceil(remaining) })}</span>}
              </div>
              <div className="flex items-center justify-between gap-2">
                <output className="font-mono text-4xl font-bold tracking-widest text-foreground" aria-label={ui.current}>
                  {visible ? formatCode(visible.current) : "••• •••"}
                </output>
                <Button variant="outline" size="sm" disabled={!visible} onClick={() => visible && copy(visible.current)} className="gap-1.5">
                  <Copy className="size-3.5" />
                  {ui.copy}
                </Button>
              </div>
              {remaining !== null && (
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted" role="presentation">
                  <div className="h-full rounded-full bg-emerald-500 transition-[width] duration-300" style={{ width: `${(remaining / ok.options.period) * 100}%` }} />
                </div>
              )}
              <div className="grid grid-cols-2 gap-3 border-t border-border/60 pt-3 text-xs">
                <div>
                  <div className="text-[11px] text-muted-foreground">{ui.previous}</div>
                  <div className="font-mono text-sm">{visible ? formatCode(visible.previous) : "-"}</div>
                </div>
                <div>
                  <div className="text-[11px] text-muted-foreground">{ui.next}</div>
                  <div className="font-mono text-sm">{visible ? formatCode(visible.next) : "-"}</div>
                </div>
              </div>
              {now !== null && <p className="text-[11px] text-muted-foreground">{fmt(ui.timeAt, { time: new Date(now * 1000).toISOString().replace("T", " ").slice(0, 19) })}</p>}
            </div>
          )}
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-foreground">{ui.digits}</span>
              <SegmentedControl value={options.digits} onChange={(digits) => setManual((m) => ({ ...m, digits }))} options={digitOptions} label={ui.digits} role="radiogroup" mono />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-foreground">{ui.period}</span>
              <SegmentedControl value={options.period} onChange={(period) => setManual((m) => ({ ...m, period }))} options={periodOptions} label={ui.period} role="radiogroup" mono />
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-foreground">{ui.algorithm}</span>
              <SegmentedControl value={options.algorithm} onChange={(algorithm) => setManual((m) => ({ ...m, algorithm }))} options={algoOptions} label={ui.algorithm} role="radiogroup" mono />
            </div>
          </div>
          {locked && <p role="note" className="text-[11px] text-muted-foreground">{ui.optionsFromLink}</p>}
          {ok && (ok.account || ok.issuer) && (
            <dl className="grid grid-cols-[100px_minmax(0,1fr)] gap-x-3 gap-y-1 text-xs">
              {ok.issuer && (<><dt className="text-muted-foreground">{ui.issuer}</dt><dd className="break-all font-mono">{ok.issuer}</dd></>)}
              {ok.account && (<><dt className="text-muted-foreground">{ui.account}</dt><dd className="break-all font-mono">{ok.account}</dd></>)}
            </dl>
          )}
          {ok && ok.secret.length < MIN_SECRET_BYTES && <p role="note" className="text-[11px] text-amber-700 dark:text-amber-400">{ui.shortSecret}</p>}
          <p className="text-[11px] text-muted-foreground">{ui.clockNote}</p>
        </section>
      </div>
    </ToolLayout>
  );
}
