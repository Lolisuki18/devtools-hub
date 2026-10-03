"use client";

import { STRINGS } from "./related-tools.strings";
import { useToolStrings } from "@/lib/i18n/tool-strings";
import Link from "next/link";
import { ArrowRight, Link2 } from "lucide-react";

import { useLanguage } from "@/components/language-provider";
import { getRelatedTools } from "@/lib/tool-relations";

export function RelatedTools({ toolId }: { toolId: string }) {
  const ui = useToolStrings(STRINGS);
  const { dict } = useLanguage();
  const related = getRelatedTools(toolId);
  if (related.length === 0) return null;

  return (
    <section className="space-y-4" aria-labelledby="related-tools-heading">
      <h3 id="related-tools-heading" className="flex items-center gap-2 text-lg font-bold text-foreground">
        <Link2 className="size-4 text-emerald-700 dark:text-emerald-400" />
        <span>{ui.text5RelatedTools}</span>
      </h3>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((tool) => (
          <li key={tool.id}>
            <Link
              href={tool.href}
              className="group flex h-full items-start gap-3 rounded-xl border border-border/70 bg-card/40 p-3 transition-colors hover:border-emerald-500/50 hover:bg-emerald-500/5"
            >
              <tool.icon className="mt-0.5 size-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-foreground">{dict.tools[tool.id].title}</span>
                <span className="line-clamp-2 text-xs text-muted-foreground">{dict.tools[tool.id].description}</span>
              </span>
              <ArrowRight className="mt-1 size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
