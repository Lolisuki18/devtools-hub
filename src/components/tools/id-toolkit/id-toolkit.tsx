"use client";

import { useMemo, useState } from "react";
import { Copy, Eraser, RefreshCw, Sparkles, type LucideIcon } from "lucide-react";

import { STRINGS } from "./id-toolkit.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { SegmentedControl } from "@/components/shared/segmented-control";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { localizeError } from "@/lib/error-i18n";
import { useCopy } from "@/lib/use-copy";
import {
  EXAMPLE_IDS,
  NANOID_DEFAULT_ALPHABET,
  estimateCollision,
  generateKsuid,
  generateNanoId,
  inspectId,
} from "@/lib/id-toolkit-utils";

interface IdToolkitProps {
  icon: LucideIcon;
}

type Mode = "inspect" | "generate";
type Kind = "nanoid" | "ksuid";
type AlphabetKey = "default" | "hex" | "numbers" | "safe" | "custom";

const ALPHABETS: Record<Exclude<AlphabetKey, "custom">, string> = {
  default: NANOID_DEFAULT_ALPHABET,
  hex: "0123456789abcdef",
  numbers: "0123456789",
  safe: "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz",
};

const inputClass =
  "w-full rounded-lg border border-input bg-background px-3 py-1.5 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20";

function formatRelative(ms: number): string {
  const abs = Math.abs(ms);
  const units: [number, string][] = [[31_536_000_000, "y"], [2_592_000_000, "mo"], [86_400_000, "d"], [3_600_000, "h"], [60_000, "min"], [1000, "s"]];
  for (const [size, label] of units) if (abs >= size) return `${Math.floor(abs / size)}${label}`;
  return "0s";
}

function formatLarge(n: number): string {
  if (!Number.isFinite(n)) return "∞";
  return n >= 1e6 ? n.toExponential(2).replace("e+", "e") : Math.round(n).toLocaleString("en-US");
}

export function IdToolkit({ icon }: IdToolkitProps) {
  const { dict, language } = useLanguage();
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();

  const [mode, setMode] = useState<Mode>("inspect");
  const [text, setText] = useState("");
  const [kind, setKind] = useState<Kind>("nanoid");
  const [size, setSize] = useState(21);
  const [count, setCount] = useState(5);
  const [alphabetKey, setAlphabetKey] = useState<AlphabetKey>("default");
  const [customAlphabet, setCustomAlphabet] = useState("");
  const [perHour, setPerHour] = useState(1_000_000);
  const [generated, setGenerated] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const inspected = useMemo(
    () => text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 100).map((id) => ({ id, result: inspectId(id) })),
    [text]
  );

  const alphabet = alphabetKey === "custom" ? customAlphabet : ALPHABETS[alphabetKey];
  const collision = useMemo(() => {
    const distinct = new Set(Array.from(alphabet)).size;
    return distinct >= 2 && size >= 1 ? estimateCollision(size, distinct, perHour) : null;
  }, [alphabet, size, perHour]);

  const generate = () => {
    try {
      const n = Math.min(Math.max(1, Math.floor(count) || 1), 100);
      setGenerated(Array.from({ length: n }, () => (kind === "ksuid" ? generateKsuid() : generateNanoId(size, alphabet))));
      setError(null);
    } catch (e) {
      setGenerated([]);
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const alphabetOptions: { value: AlphabetKey; label: string }[] = [
    { value: "default", label: ui.alphabetDefault },
    { value: "hex", label: ui.alphabetHex },
    { value: "numbers", label: ui.alphabetNumbers },
    { value: "safe", label: ui.alphabetSafe },
    { value: "custom", label: ui.alphabetCustom },
  ];

  const [now] = useState(() => Date.now());

  return (
    <ToolLayout
      title={ui.title}
      description={ui.description}
      icon={icon}
      actions={
        <>
          <ShareButton
            onHandoff={(t) => { setMode("inspect"); setText(t); }}
            persistKey="id-toolkit"
            value={{ mode, text, kind, size, count, alphabetKey, perHour }}
            apply={(s) => {
              if (s?.mode === "inspect" || s?.mode === "generate") setMode(s.mode);
              if (typeof s?.text === "string") setText(s.text);
              if (s?.kind === "nanoid" || s?.kind === "ksuid") setKind(s.kind);
              if (typeof s?.size === "number") setSize(s.size);
              if (typeof s?.count === "number") setCount(s.count);
              if (s?.alphabetKey === "default" || s?.alphabetKey === "hex" || s?.alphabetKey === "numbers" || s?.alphabetKey === "safe") setAlphabetKey(s.alphabetKey);
              if (typeof s?.perHour === "number") setPerHour(s.perHour);
            }}
          />
          <Button variant="ghost" size="sm" onClick={() => { setMode("inspect"); setText(EXAMPLE_IDS.join("\n")); }} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Sparkles className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.useSample}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => { setText(""); setGenerated([]); }} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
    >
      <div className="flex h-full min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        <div className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-muted-foreground">{ui.modeLabel}</span>
          <SegmentedControl
            value={mode}
            onChange={setMode}
            options={[{ value: "inspect", label: ui.modeInspect }, { value: "generate", label: ui.modeGenerate }]}
            label={ui.modeLabel}
          />
        </div>

        {mode === "inspect" ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <section className="flex min-h-[200px] flex-col gap-2">
              <label htmlFor="id-inspect-input" className="text-xs font-semibold text-foreground">{ui.inspectInput}</label>
              <textarea
                id="id-inspect-input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={ui.inspectPlaceholder}
                spellCheck={false}
                className={`${inputClass} min-h-0 flex-1 resize-none p-3`}
              />
            </section>
            <section className="flex flex-col gap-3" aria-live="polite">
              {inspected.map(({ id, result }, i) => (
                <article key={`${id}-${i}`} className="rounded-lg border border-border/80 bg-muted/20 p-3 text-xs">
                  <p className="break-all font-mono text-[11px] text-muted-foreground">{id}</p>
                  {result.kind === "unknown" ? (
                    <p className="mt-1 text-amber-700 dark:text-amber-400">{ui.unknown}</p>
                  ) : (
                    <>
                      <h3 className="mt-1 text-sm font-semibold text-foreground">{result.label}</h3>
                      <dl className="mt-2 grid grid-cols-[minmax(0,140px)_minmax(0,1fr)] gap-x-3 gap-y-1">
                        {result.timestamp && (
                          <>
                            <dt className="text-muted-foreground">{ui.createdAt}</dt>
                            <dd className="font-mono">
                              {result.timestamp.toISOString()}
                              <span className="ml-2 text-muted-foreground">
                                {result.timestamp.getTime() <= now
                                  ? fmt(ui.relative, { text: formatRelative(now - result.timestamp.getTime()) })
                                  : fmt(ui.futureRel, { text: formatRelative(result.timestamp.getTime() - now) })}
                              </span>
                            </dd>
                            <dt className="text-muted-foreground">{ui.localTime}</dt>
                            <dd className="font-mono">{result.timestamp.toLocaleString()}</dd>
                          </>
                        )}
                        {result.details.map((d) => (
                          <div key={d.key} className="contents">
                            <dt className="text-muted-foreground">{d.key}</dt>
                            <dd className="break-all font-mono">{d.value}</dd>
                          </div>
                        ))}
                        {result.alternatives?.map((alt) => (
                          <div key={alt.label} className="contents">
                            <dt className="text-muted-foreground">{ui.alsoReadAs}</dt>
                            <dd className="font-mono">{alt.label}: {alt.timestamp.toISOString()}</dd>
                          </div>
                        ))}
                      </dl>
                    </>
                  )}
                </article>
              ))}
            </section>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-medium text-muted-foreground">{ui.kindLabel}</span>
                <SegmentedControl
                  value={kind}
                  onChange={setKind}
                  options={[{ value: "nanoid", label: ui.kindNanoid }, { value: "ksuid", label: ui.kindKsuid }]}
                  label={ui.kindLabel}
                  role="radiogroup"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {kind === "nanoid" && (
                  <label className="flex flex-col gap-1 text-[11px] font-medium text-muted-foreground">
                    {ui.size}
                    <input type="number" min={1} max={256} value={size} onChange={(e) => setSize(Number(e.target.value))} className={inputClass} />
                  </label>
                )}
                <label className="flex flex-col gap-1 text-[11px] font-medium text-muted-foreground">
                  {ui.count}
                  <input type="number" min={1} max={100} value={count} onChange={(e) => setCount(Number(e.target.value))} className={inputClass} />
                </label>
              </div>
              {kind === "nanoid" && (
                <>
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium text-muted-foreground">{ui.alphabet}</span>
                    <SegmentedControl value={alphabetKey} onChange={setAlphabetKey} options={alphabetOptions} label={ui.alphabet} role="radiogroup" />
                  </div>
                  {alphabetKey === "custom" && (
                    <label className="flex flex-col gap-1 text-[11px] font-medium text-muted-foreground">
                      {ui.customAlphabet}
                      <input value={customAlphabet} onChange={(e) => setCustomAlphabet(e.target.value)} spellCheck={false} className={inputClass} />
                    </label>
                  )}
                </>
              )}
              <Button data-primary-action onClick={generate} className="w-fit gap-1.5 bg-emerald-700 text-white hover:bg-emerald-800">
                <RefreshCw className="size-3.5" />
                {ui.generate}
              </Button>
              <p className="text-[11px] text-muted-foreground">{ui.note}</p>
            </div>

            <div className="flex min-w-0 flex-col gap-3" aria-live="polite">
              {error && <p role="alert" className="text-xs text-red-500">{fmt(ui.error, { message: localizeError(error, language) })}</p>}
              {generated.length > 0 && (
                <section className="flex flex-col gap-2">
                  <div className="flex justify-end">
                    <Button variant="ghost" size="sm" onClick={() => copy(generated.join("\n"))} className="h-7 gap-1.5 px-2 text-xs">
                      <Copy className="size-3.5" />
                      {ui.copyAll}
                    </Button>
                  </div>
                  <ul className="divide-y divide-border/50 rounded-lg border border-border/80 bg-muted/20 font-mono text-xs">
                    {generated.map((id, i) => (
                      <li key={`${id}-${i}`} className="flex items-center justify-between gap-2 px-3 py-1.5">
                        <span className="break-all">{id}</span>
                        <Button variant="ghost" size="icon-sm" className="size-6 shrink-0" aria-label={`${dict.common.copy} ${id}`} onClick={() => copy(id)}>
                          <Copy className="size-3" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {kind === "nanoid" && collision && (
                <section className="flex flex-col gap-2 rounded-lg border border-border/70 p-3">
                  <h3 className="text-xs font-semibold text-foreground">{ui.collisionTitle}</h3>
                  <label className="flex flex-col gap-1 text-[11px] font-medium text-muted-foreground">
                    {ui.perHour}
                    <input type="number" min={0} value={perHour} onChange={(e) => setPerHour(Math.max(0, Number(e.target.value) || 0))} className={inputClass} />
                  </label>
                  <p className="text-xs text-muted-foreground">
                    {fmt(ui.collisionText, {
                      bits: collision.bits.toFixed(0),
                      ids: formatLarge(collision.idsForProbability),
                      years: Number.isFinite(collision.years) ? formatLarge(collision.years) : ui.never,
                    })}
                  </p>
                </section>
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
