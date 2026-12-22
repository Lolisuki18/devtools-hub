"use client";

import { Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { useCopy } from "@/lib/use-copy";

interface RegexReplaceTabProps {
  replacement: string;
  setReplacement: (value: string) => void;
  /** The test string after applying the substitution. */
  result: string;
}

/** Substitution preview. */
export function RegexReplaceTab({ replacement, setReplacement, result }: RegexReplaceTabProps) {
  const { copy } = useCopy();
  const { dict, language } = useLanguage();
  const t = dict.regexTester;

  return (
    <div className="flex flex-col gap-3 h-full">
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          {t.substitution}
        </label>
        <input
          type="text"
          value={replacement}
          onChange={(e) => setReplacement(e.target.value)}
          placeholder={t.replacePlaceholder}
          className="h-9 w-full rounded-md border border-input bg-background/80 px-3 font-mono text-sm outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500"
          spellCheck={false}
        />
        <span className="text-[11px] text-muted-foreground">
          {language === "vi" ? "Dùng" : "Use"} <code className="font-mono text-foreground font-semibold">$&amp;</code> {language === "vi" ? "để chèn chuỗi khớp," : "to insert the match,"} <code className="font-mono text-foreground font-semibold">$1</code>, <code className="font-mono text-foreground font-semibold">$2</code> {language === "vi" ? "cho nhóm." : "for groups."}
        </span>
      </div>

      <div className="flex-1 flex flex-col gap-1.5 pt-2 border-t border-border/50">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-muted-foreground">
            {t.substitutedOutput}
          </label>
          <Button
            variant="ghost"
            size="xs"
            onClick={() => copy(result)}
            className="gap-1 text-xs"
          >
            <Copy className="size-3" />
            <span>{t.copyReplaced}</span>
          </Button>
        </div>
        <div className="flex-1 rounded-md border border-input bg-background/50 p-3 font-mono text-sm leading-relaxed overflow-y-auto whitespace-pre-wrap break-all text-foreground">
          {result}
        </div>
      </div>
    </div>
  );
}
