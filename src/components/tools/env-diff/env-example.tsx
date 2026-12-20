"use client";

import { useMemo } from "react";
import { Copy, Download } from "lucide-react";

import { fmt, type ToolStrings } from "@/lib/i18n/tool-strings";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/lib/use-copy";
import { downloadBlob } from "@/lib/download";
import { toEnvExample } from "@/lib/env-diff-utils";
import type { STRINGS } from "./env-diff.strings";

type Strings = Record<keyof (typeof STRINGS extends ToolStrings<infer T> ? T : never), string>;

export const SAMPLE_ENV_FOR_EXAMPLE =
  '# Database\nDATABASE_URL=postgres://app:s3cret@db.internal/app\n\n# Third parties\nSTRIPE_SECRET_KEY="sk_live_example"\nSENTRY_DSN=https://example.invalid/1 # error reports\nPRIVATE_KEY="-----BEGIN KEY-----\\nabc\\n-----END KEY-----"\nPORT=3000\n';

interface EnvExampleProps {
  t: Strings;
  value: string;
  onChange: (value: string) => void;
}

export function EnvExample({ t, value, onChange }: EnvExampleProps) {
  const { copy } = useCopy();
  const result = useMemo(() => toEnvExample(value), [value]);
  const hasOutput = value.trim() !== "";

  return (
    <>
      <p className="shrink-0 text-[11px] text-muted-foreground">{t.exampleHint}</p>
      <div className="grid shrink-0 grid-cols-1 gap-3 lg:grid-cols-2">
        <section className="flex flex-col gap-1.5">
          <label htmlFor="env-example-input" className="text-xs font-semibold text-foreground">
            {t.exampleInput}
          </label>
          <textarea
            id="env-example-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            spellCheck={false}
            placeholder={t.placeholder}
            className="h-64 resize-none break-all rounded-lg border border-input bg-background p-3 font-mono text-xs outline-none focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
          />
        </section>
        <section className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="env-example-output" className="text-xs font-semibold text-foreground">
              {t.exampleOutput}
            </label>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="xs" disabled={!hasOutput} onClick={() => copy(result.output)} className="h-7 gap-1.5 text-xs">
                <Copy className="size-3.5" />
                {t.exampleCopy}
              </Button>
              <Button variant="outline" size="xs" disabled={!hasOutput} onClick={() => downloadBlob(result.output, ".env.example")} className="h-7 gap-1.5 text-xs">
                <Download className="size-3.5" />
                {t.exampleDownload}
              </Button>
            </div>
          </div>
          <textarea
            id="env-example-output"
            readOnly
            value={result.output}
            spellCheck={false}
            className="h-64 resize-none break-all rounded-lg border border-input bg-muted/30 p-3 font-mono text-xs outline-none"
          />
          {hasOutput && <p className="text-[11px] text-muted-foreground">{fmt(t.exampleCount, { count: result.count })}</p>}
        </section>
      </div>
    </>
  );
}
