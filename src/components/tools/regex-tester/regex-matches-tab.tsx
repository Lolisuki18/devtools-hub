"use client";

import { useState } from "react";
import { AlertCircle, Check, Copy, Layers } from "lucide-react";

import { STRINGS } from "./regex-tester.strings";
import { fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import type { executeRegex, RegexMatchGroup } from "@/lib/regex-utils";

interface RegexMatchesTabProps {
  matches: ReturnType<typeof executeRegex>["matches"];
  flags: string;
  onEnableGlobal: () => void;
}

/** Every match with its position and capture groups. */
export function RegexMatchesTab({ matches, flags, onEnableGlobal }: RegexMatchesTabProps) {
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();
  const { dict } = useLanguage();
  const t = dict.regexTester;
  const [copiedGroupKey, setCopiedGroupKey] = useState<string | null>(null);

  const handleCopyText = async (text: string, key?: string) => {
    if (await copy(text)) {
      if (key) {
        setCopiedGroupKey(key);
        setTimeout(() => setCopiedGroupKey(null), 1500);
      }
    }
  };

  return (
    <div className="space-y-3.5">
      {matches.length > 0 && !flags.includes("g") && (
        <div className="flex items-center justify-between gap-2 rounded-lg bg-amber-500/10 border border-amber-500/25 p-2.5 text-xs text-amber-800 dark:text-amber-200">
          <div className="flex items-center gap-2 min-w-0">
            <AlertCircle className="size-4 shrink-0 text-amber-700 dark:text-amber-400" />
            <span className="truncate">
              {ui.globalFlagGIsOff2}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onEnableGlobal()}
            className="shrink-0 rounded bg-amber-500/20 px-2.5 py-1 font-semibold text-amber-900 dark:text-amber-100 hover:bg-amber-500/30 transition-colors cursor-pointer"
          >
            {ui.enableGFlag}
          </button>
        </div>
      )}

      {matches.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center py-16 text-center text-sm text-muted-foreground">
          <Layers className="size-8 opacity-40 mb-2" />
          <p>{t.noMatches}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {ui.checkRegex}
          </p>
        </div>
      ) : (
        matches.map((item, idx) => (
          <div
            key={idx}
            className="rounded-lg border border-border/80 bg-card/85 p-3.5 shadow-2xs hover:border-emerald-500/40 transition-colors"
          >
            {/* Match Header */}
            <div className="flex items-center justify-between text-xs text-muted-foreground pb-2 border-b border-border/40">
              <span className="font-semibold text-foreground flex items-center gap-1.5">
                <span className="flex size-4 items-center justify-center rounded-full bg-emerald-500/20 text-[10px] font-bold text-emerald-800 dark:text-emerald-300">
                  {idx + 1}
                </span>
                <span>{fmt(ui.matchN, { n: idx + 1 })}</span>
              </span>
              <span className="font-mono text-[11px]">
                {fmt(ui.position, { from: item.index, to: item.index + item.length, len: item.length })}
              </span>
            </div>

            {/* Full Match Value */}
            <div className="mt-2.5">
              <div className="flex items-center justify-between pb-1">
                <span className="text-[11px] font-medium text-muted-foreground">
                  {t.fullMatch}:
                </span>
                <button
                  onClick={() => handleCopyText(item.match, `match-${idx}`)}
                  className="flex items-center gap-1 text-[11px] pointer-coarse:px-1.5 pointer-coarse:py-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  {copiedGroupKey === `match-${idx}` ? (
                    <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
                  ) : (
                    <Copy className="size-3" />
                  )}
                  <span>{copiedGroupKey === `match-${idx}` ? ui.copiedShort : ui.copyShort}</span>
                </button>
              </div>
              <div className="font-mono text-sm break-all font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-500/5 dark:bg-emerald-500/10 p-2.5 rounded-md border border-emerald-500/20">
                {item.match}
              </div>
            </div>

            {/* Capture Groups Detailed Breakdown */}
            {item.groups.length > 0 && (
              <div className="mt-3 pt-2.5 border-t border-border/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-foreground flex items-center gap-1">
                    <span>{t.captureGroups}</span>
                    <Badge variant="outline" className="text-[9px] h-4 px-1">
                      {item.groups.length}
                    </Badge>
                  </span>
                </div>

                <div className="space-y-1.5">
                  {item.groups.map((grp: RegexMatchGroup) => {
                    const groupKey = `m${idx}-g${grp.number}`;
                    return (
                      <div
                        key={grp.number}
                        className="flex items-center justify-between gap-2 rounded-md border border-border/60 bg-muted/30 px-2.5 py-1.5 text-xs font-mono"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <Badge
                            variant="secondary"
                            className="shrink-0 font-mono text-[10px] h-4.5 px-1.5 bg-background border border-border/80"
                          >
                            {grp.name ? `$<${grp.name}>` : `$${grp.number}`}
                          </Badge>
                          <span className="truncate font-medium text-foreground">
                            {grp.value ? grp.value : <em className="text-muted-foreground">{ui.emptyValue}</em>}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {grp.start !== undefined && grp.end !== undefined && (
                            <span className="text-[10px] text-muted-foreground">
                              [{grp.start} – {grp.end}]
                            </span>
                          )}
                          <button
                            onClick={() => handleCopyText(grp.value, groupKey)}
                            title={t.copyGroup}
                            className="p-1 pointer-coarse:p-2 rounded text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
                          >
                            {copiedGroupKey === groupKey ? (
                              <Check className="size-3 text-emerald-700 dark:text-emerald-400" />
                            ) : (
                              <Copy className="size-3" />
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
