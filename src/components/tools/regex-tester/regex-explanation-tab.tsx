"use client";

import { HelpCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/components/language-provider";
import { cn } from "@/lib/utils";
import type { explainRegexPattern } from "@/lib/regex-explainer";

interface RegexExplanationTabProps {
  items: ReturnType<typeof explainRegexPattern>;
  pattern: string;
  flags: string;
}

/** Token-by-token explanation of the pattern. */
export function RegexExplanationTab({ items, pattern, flags }: RegexExplanationTabProps) {
  const { dict, language } = useLanguage();
  const t = dict.regexTester;

  return (
    <div className="space-y-3">
      <div className="border-b border-border/40 pb-2">
        <p className="text-xs text-muted-foreground">
          {language === "vi" ? "Phân tích chi tiết từng token, lượng từ và nhóm của biểu thức" : "Every token, quantifier and group of the expression"}{" "}
          <code className="font-mono text-foreground font-semibold">
            /{pattern}/{flags}
          </code>
          :
        </p>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center text-sm text-muted-foreground">
          <HelpCircle className="size-8 opacity-40 mb-2" />
          <p>{t.noExplanation}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item, idx) => {
            const categoryColors: Record<string, string> = {
              anchor: "border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-300",
              class: "border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold",
              quantifier: "border-purple-500/40 bg-purple-500/15 text-purple-800 dark:text-purple-300 font-semibold",
              group: "border-blue-500/40 bg-blue-500/15 text-blue-800 dark:text-blue-300",
              operator: "border-orange-500/40 bg-orange-500/15 text-orange-800 dark:text-orange-300",
              literal: "border-border/80 bg-muted/60 text-muted-foreground",
              flag: "border-teal-500/40 bg-teal-500/15 text-teal-800 dark:text-teal-300",
            };

            const categoryLabels: Record<string, { vi: string; en: string }> = {
              anchor: { vi: "Neo ranh giới", en: "Anchor" },
              class: { vi: "Tập ký tự", en: "Character Class" },
              quantifier: { vi: "Lượng từ", en: "Quantifier" },
              group: { vi: "Nhóm bẫy", en: "Capture Group" },
              operator: { vi: "Toán tử", en: "Operator" },
              literal: { vi: "Ký tự gốc", en: "Literal" },
              flag: { vi: "Cờ bổ trợ", en: "Flag" },
            };

            return (
              <div
                key={idx}
                className="rounded-lg border border-border/70 bg-card/75 p-3 hover:border-emerald-500/30 transition-colors space-y-1.5 shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Badge
                      variant="outline"
                      className={cn(
                        "font-mono text-xs px-2.5 py-0.5 shadow-2xs shrink-0",
                        categoryColors[item.category]
                      )}
                    >
                      {item.raw}
                    </Badge>
                    <span className="font-semibold text-xs text-foreground truncate">
                      {language === "vi" ? item.titleVi : item.titleEn}
                    </span>
                  </div>
                  <span className="text-[10px] font-medium text-muted-foreground shrink-0 bg-muted/40 px-2 py-0.5 rounded-full border border-border/40">
                    {language === "vi" ? categoryLabels[item.category]?.vi : categoryLabels[item.category]?.en}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed pl-0.5">
                  {language === "vi" ? item.descVi : item.descEn}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
