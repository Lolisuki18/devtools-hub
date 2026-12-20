"use client";

import { OpenInMenu } from "@/components/shared/open-in-menu";
import { useMemo, useState } from "react";
import { Copy, Eraser, Sparkles, type LucideIcon } from "lucide-react";

import { STRINGS } from "./text-stats.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import { ToolLayout } from "@/components/layout/tool-layout";
import { ShareButton } from "@/components/share-button";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";
import { analyzeText, formatDuration, LINE_OPERATIONS, topWords, transformLines } from "@/lib/text-stats-utils";

interface TextStatsProps {
  icon: LucideIcon;
}

export function TextStats({ icon }: TextStatsProps) {
  const { dict } = useLanguage();
  const ui = useToolStrings(STRINGS);
  const { copy } = useCopy();

  const [input, setInput] = useState("");
  const stats = useMemo(() => analyzeText(input), [input]);
  const frequent = useMemo(() => topWords(input, 8), [input]);

  const fmtNumber = (n: number) => n.toLocaleString("en-US");
  const cards: { key: string; label: string; value: string }[] = [
    { key: "characters", label: ui.characters, value: fmtNumber(stats.characters) },
    { key: "charactersNoSpaces", label: ui.charactersNoSpaces, value: fmtNumber(stats.charactersNoSpaces) },
    { key: "words", label: ui.words, value: fmtNumber(stats.words) },
    { key: "sentences", label: ui.sentences, value: fmtNumber(stats.sentences) },
    { key: "paragraphs", label: ui.paragraphs, value: fmtNumber(stats.paragraphs) },
    { key: "lines", label: ui.lines, value: fmtNumber(stats.lines) },
    { key: "bytes", label: ui.bytes, value: fmtNumber(stats.bytes) },
    { key: "reading", label: ui.reading, value: formatDuration(stats.readingMinutes) },
    { key: "speaking", label: ui.speaking, value: formatDuration(stats.speakingMinutes) },
  ];

  return (
    <ToolLayout
      title={ui.title}
      description={ui.description}
      icon={icon}
      actions={
        <>
          <OpenInMenu text={input} targets={["case-converter","slug-maker"]} />
          <ShareButton onHandoff={(text) => setInput(text)}
            persistKey="text-stats"
            value={input}
            apply={(s) => {
              if (typeof s === "string") setInput(s);
            }}
          />
          <Button variant="ghost" size="sm" disabled={!input} onClick={() => copy(input)} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Copy className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{ui.copy}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setInput("Verdbench chạy hoàn toàn trong trình duyệt. Dữ liệu của bạn không rời khỏi máy!\nBạn có thể dán văn bản dài để xem thống kê.\n\nĐoạn thứ hai nằm ở đây.")} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Sparkles className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.useSample}</span>
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setInput("")} className="gap-1.5 text-muted-foreground hover:text-foreground">
            <Eraser className="size-3.5" />
            <span className="sr-only sm:not-sr-only">{dict.common.clear}</span>
          </Button>
        </>
      }
    >
      <div className="grid h-full min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-2">
        <section className="flex min-h-[260px] flex-col gap-2">
          <label htmlFor="text-stats-input" className="text-xs font-semibold text-foreground">{ui.input}</label>
          <textarea
            id="text-stats-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={ui.placeholder}
            spellCheck={false}
            className="min-h-0 flex-1 resize-none rounded-lg border border-input bg-background p-3 text-sm outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
          />
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground">{ui.lineTools}</span>
            <div className="flex flex-wrap gap-1.5">
              {LINE_OPERATIONS.map((op) => (
                <Button key={op} variant="outline" size="xs" disabled={!input} onClick={() => setInput(transformLines(input, op))}>
                  {ui[op]}
                </Button>
              ))}
            </div>
            <p className="text-[11px] text-muted-foreground">{ui.lineToolsNote}</p>
          </div>
        </section>

        <section className="flex flex-col gap-4" aria-live="polite">
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {cards.map((c) => (
              <div key={c.key} className="rounded-lg border border-border/80 bg-muted/20 p-3">
                <dt className="text-[11px] text-muted-foreground">{c.label}</dt>
                <dd data-testid={`stat-${c.key}`} className="mt-1 font-mono text-lg font-bold text-foreground">{c.value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-[11px] text-muted-foreground">{ui.readingNote}</p>

          <div className="flex flex-col gap-1.5">
            <h3 className="text-xs font-semibold text-foreground">{ui.topWords}</h3>
            {frequent.length === 0 ? (
              <p className="text-xs text-muted-foreground">{ui.noWords}</p>
            ) : (
              <ul className="flex flex-wrap gap-1.5">
                {frequent.map(({ word, count }) => (
                  <li key={word} className="rounded-full border border-border/80 bg-background px-2.5 py-1 font-mono text-xs">
                    {word} <span className="text-muted-foreground">×{count}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </ToolLayout>
  );
}
