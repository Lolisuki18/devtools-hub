"use client";

import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import { REGEX_PRESETS, type RegexPreset } from "@/lib/regex-presets";

interface RegexPresetsTabProps {
  onApply: (preset: RegexPreset) => void;
}

/** Ready-made patterns with sample text. */
export function RegexPresetsTab({ onApply }: RegexPresetsTabProps) {
  const { dict, language } = useLanguage();
  const t = dict.regexTester;

  return (
    <div className="space-y-2.5">
      <p className="text-xs text-muted-foreground mb-3">
        {language === "vi" ? "Chọn một mẫu có sẵn bên dưới để nạp biểu thức và văn bản mẫu:" : "Pick a preset below to load its expression and sample text:"}
      </p>

      <div className="grid grid-cols-1 gap-2.5">
        {REGEX_PRESETS.map((preset) => (
          <div
            key={preset.id}
            className="group flex flex-col justify-between gap-2 rounded-lg border border-border/70 bg-card/60 p-3 hover:border-emerald-500/50 hover:bg-card transition-all"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {language === "vi" ? preset.titleVi : preset.titleEn}
                </h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {language === "vi"
                    ? preset.descriptionVi
                    : preset.descriptionEn}
                </p>
              </div>
              <Button
                variant="outline"
                size="xs"
                onClick={() => onApply(preset)}
                className="shrink-0 text-xs gap-1 border-emerald-500/30 hover:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-medium"
              >
                <Sparkles className="size-3" />
                <span>{t.applyPreset}</span>
              </Button>
            </div>

            <div className="rounded bg-muted/40 px-2 py-1 font-mono text-xs text-muted-foreground truncate border border-border/40">
              /{preset.pattern}/{preset.flags}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
