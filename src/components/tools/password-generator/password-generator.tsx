"use client";

import { useMemo, useState } from "react";
import {
  Copy,
  Eye,
  EyeOff,
  RefreshCw,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import { STRINGS } from "./password-generator.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useCopy } from "@/lib/use-copy";
import { useIsClient } from "@/lib/use-is-client";
import { cn } from "@/lib/utils";
import {
  DEFAULT_PASSPHRASE_OPTIONS,
  DEFAULT_PASSWORD_OPTIONS,
  MAX_LENGTH,
  MAX_WORDS,
  MIN_LENGTH,
  MIN_WORDS,
  activeGroups,
  crackTime,
  generatePassphrase,
  generatePassword,
  passphraseEntropyBits,
  passwordEntropyBits,
  strengthOf,
  type PassphraseOptions,
  type PasswordOptions,
  type Strength,
} from "@/lib/password-generator-utils";

interface PasswordGeneratorProps {
  icon: LucideIcon;
}

type Mode = "password" | "passphrase";

const STRENGTH_STYLE: Record<
  Strength,
  { bar: string; text: string; width: string }
> = {
  veryWeak: {
    bar: "bg-rose-500",
    text: "text-rose-700 dark:text-rose-400",
    width: "w-[12%]",
  },
  weak: {
    bar: "bg-orange-500",
    text: "text-orange-700 dark:text-orange-400",
    width: "w-[32%]",
  },
  fair: {
    bar: "bg-amber-500",
    text: "text-amber-700 dark:text-amber-400",
    width: "w-[55%]",
  },
  strong: {
    bar: "bg-emerald-500",
    text: "text-emerald-700 dark:text-emerald-400",
    width: "w-[80%]",
  },
  veryStrong: {
    bar: "bg-emerald-600",
    text: "text-emerald-700 dark:text-emerald-400",
    width: "w-full",
  },
};

const SEPARATORS = ["-", " ", ".", ""] as const;

export function PasswordGenerator({ icon }: PasswordGeneratorProps) {
  const t = useToolStrings(STRINGS);
  const { copy, copiedKey } = useCopy();
  const isClient = useIsClient();

  const [mode, setMode] = useState<Mode>("password");
  const [pw, setPw] = useState<PasswordOptions>(DEFAULT_PASSWORD_OPTIONS);
  const [pp, setPp] = useState<PassphraseOptions>(DEFAULT_PASSPHRASE_OPTIONS);
  const [count, setCount] = useState(1);
  const [nonce, setNonce] = useState(0);
  const [hidden, setHidden] = useState(false);

  // Secrets are random, so they are generated only in the browser (never in prerendered HTML) and never persisted.
  const results = useMemo(() => {
    if (!isClient) return [] as string[];
    void nonce; // a new value asks for fresh secrets
    return Array.from({ length: count }, () =>
      mode === "password" ? generatePassword(pw) : generatePassphrase(pp),
    );
  }, [isClient, mode, pw, pp, count, nonce]);

  const noGroups = mode === "password" && activeGroups(pw).length === 0;
  const bits =
    mode === "password" ? passwordEntropyBits(pw) : passphraseEntropyBits(pp);
  const strength = strengthOf(bits);
  const style = STRENGTH_STYLE[strength];
  const crack = crackTime(bits);
  const crackText =
    crack.unit === "instant"
      ? t.instant
      : fmt(t[crack.unit], {
          n: crack.value.toLocaleString("en-US", { maximumFractionDigits: 0 }),
        });

  const toggle = (
    key: "lower" | "upper" | "digits" | "symbols" | "excludeAmbiguous",
  ) => setPw((o) => ({ ...o, [key]: !o[key] }));
  const mask = (s: string) => (hidden ? "•".repeat(Math.min(s.length, 40)) : s);

  const groupToggles: {
    key: "lower" | "upper" | "digits" | "symbols";
    label: string;
  }[] = [
    { key: "lower", label: t.lowercase },
    { key: "upper", label: t.uppercase },
    { key: "digits", label: t.digits },
    { key: "symbols", label: t.symbols },
  ];

  return (
    <ToolLayout
      title={t.title}
      description={t.description}
      icon={icon}
      actions={
        <>
          <ShareButton
            persistKey="password-generator"
            // Only the settings travel in a link / are remembered - never a generated secret.
            value={{ mode, pw, pp, count }}
            apply={(s) => {
              if (s?.mode === "password" || s?.mode === "passphrase")
                setMode(s.mode);
              if (s?.pw)
                setPw({
                  ...DEFAULT_PASSWORD_OPTIONS,
                  ...s.pw,
                } as PasswordOptions);
              if (s?.pp)
                setPp({
                  ...DEFAULT_PASSPHRASE_OPTIONS,
                  ...s.pp,
                } as PassphraseOptions);
              if (typeof s?.count === "number") setCount(s.count);
            }}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => setNonce((n) => n + 1)}
            className="gap-1.5"
          >
            <RefreshCw className="size-3.5" />
            <span className="hidden sm:inline">{t.generate}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => copy(results.join("\n"), "all")}
            disabled={results.length === 0 || results.every((r) => !r)}
            className="gap-1.5"
          >
            <Copy className="size-3.5" />
            <span className="hidden sm:inline">{t.copyAll}</span>
          </Button>
        </>
      }
      statusBar={
        <>
          <span suppressHydrationWarning>
            {fmt(t.entropy, { bits: Math.round(bits) })}
          </span>
          <span className={style.text}>{t[strength]}</span>
          <span className="hidden sm:inline">
            <ShieldCheck className="mr-1 inline size-3" />
            {t.localNote}
          </span>
        </>
      }
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-[minmax(260px,340px)_1fr]">
        <section className="flex flex-col gap-4 rounded-xl border border-border bg-card/40 p-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground">
              {t.mode}
            </span>
            <SegmentedControl
              value={mode}
              onChange={setMode}
              label={t.mode}
              options={[
                { value: "password", label: t.modePassword },
                { value: "passphrase", label: t.modePassphrase },
              ]}
            />
          </div>

          {mode === "password" ? (
            <>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor="pwgen-length"
                    className="font-semibold text-foreground"
                  >
                    {t.length}
                  </label>
                  <output
                    htmlFor="pwgen-length"
                    className="font-mono text-muted-foreground"
                  >
                    {pw.length}
                  </output>
                </div>
                <input
                  id="pwgen-length"
                  type="range"
                  min={MIN_LENGTH}
                  max={MAX_LENGTH}
                  value={pw.length}
                  onChange={(e) =>
                    setPw((o) => ({ ...o, length: Number(e.target.value) }))
                  }
                  className="w-full accent-emerald-600"
                />
              </div>
              <div className="flex flex-col gap-2">
                {groupToggles.map(({ key, label }) => (
                  <label
                    key={key}
                    className="flex cursor-pointer items-center gap-2 text-xs"
                  >
                    <Checkbox
                      checked={pw[key]}
                      onCheckedChange={() => toggle(key)}
                    />
                    {label}
                  </label>
                ))}
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <Checkbox
                    checked={pw.excludeAmbiguous}
                    onCheckedChange={() => toggle("excludeAmbiguous")}
                  />
                  {t.ambiguous}
                </label>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor="pwgen-words"
                    className="font-semibold text-foreground"
                  >
                    {t.words}
                  </label>
                  <output
                    htmlFor="pwgen-words"
                    className="font-mono text-muted-foreground"
                  >
                    {pp.words}
                  </output>
                </div>
                <input
                  id="pwgen-words"
                  type="range"
                  min={MIN_WORDS}
                  max={MAX_WORDS}
                  value={pp.words}
                  onChange={(e) =>
                    setPp((o) => ({ ...o, words: Number(e.target.value) }))
                  }
                  className="w-full accent-emerald-600"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-foreground">
                  {t.separator}
                </span>
                <SegmentedControl
                  value={pp.separator}
                  onChange={(v) => setPp((o) => ({ ...o, separator: v }))}
                  label={t.separator}
                  role="radiogroup"
                  options={SEPARATORS.map((s) => ({
                    value: s,
                    label:
                      s === "-"
                        ? t.sepDash
                        : s === " "
                          ? t.sepSpace
                          : s === "."
                            ? t.sepDot
                            : t.sepNone,
                  }))}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <Checkbox
                    checked={pp.capitalize}
                    onCheckedChange={() =>
                      setPp((o) => ({ ...o, capitalize: !o.capitalize }))
                    }
                  />
                  {t.capitalize}
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs">
                  <Checkbox
                    checked={pp.includeNumber}
                    onCheckedChange={() =>
                      setPp((o) => ({ ...o, includeNumber: !o.includeNumber }))
                    }
                  />
                  {t.includeNumber}
                </label>
              </div>
            </>
          )}

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground">
              {t.count}
            </span>
            <SegmentedControl
              value={count}
              onChange={setCount}
              label={t.count}
              role="radiogroup"
              options={[1, 5, 10].map((n) => ({ value: n, label: String(n) }))}
            />
          </div>
        </section>

        <section
          className="flex min-h-[240px] flex-col gap-3"
          aria-live="polite"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-foreground">
              {t.results}
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setHidden((h) => !h)}
              aria-pressed={hidden}
              aria-label={t.reveal}
              className="h-7 gap-1.5 text-xs text-muted-foreground"
            >
              {hidden ? (
                <Eye className="size-3.5" />
              ) : (
                <EyeOff className="size-3.5" />
              )}
              {hidden ? t.show : t.hide}
            </Button>
          </div>

          {noGroups ? (
            <p className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-800 dark:text-amber-300">
              {t.nothingEnabled}
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {results.map((secret, i) => (
                <li
                  key={`${nonce}-${i}`}
                  className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2"
                >
                  <code
                    data-testid="generated-secret"
                    className="min-w-0 flex-1 break-all font-mono text-sm leading-relaxed text-foreground"
                  >
                    {mask(secret)}
                  </code>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => copy(secret, `row-${i}`)}
                    aria-label={t.copyOne}
                    title={t.copyOne}
                    className={cn(
                      "shrink-0",
                      copiedKey === `row-${i}` && "text-emerald-600",
                    )}
                  >
                    <Copy className="size-3.5" />
                  </Button>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-col gap-2 rounded-lg border border-border bg-card/40 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-foreground">
                {t.strengthLabel}
              </span>
              <span className={cn("font-semibold", style.text)}>
                {t[strength]}
              </span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-muted"
              role="presentation"
            >
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  style.bar,
                  style.width,
                )}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span suppressHydrationWarning>
                {fmt(t.entropy, { bits: Math.round(bits) })}
              </span>
              <span>
                {t.crack}:{" "}
                <span className="font-medium text-foreground">{crackText}</span>
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground">{t.crackNote}</p>
          </div>
        </section>
      </div>
    </ToolLayout>
  );
}
