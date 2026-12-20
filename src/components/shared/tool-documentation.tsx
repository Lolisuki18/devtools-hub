"use client";

import { SITE_URL } from "@/lib/site";
import { toolPath } from "@/lib/seo";
import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/components/language-provider";
import { defineToolStrings, fmt, useToolStrings } from "@/lib/i18n/tool-strings";
import { loadEnglishDoc, mergeEnglishDoc, type ToolDocEnglish } from "@/lib/tool-docs-en";
import {
BookOpen,
ChevronDown,
HelpCircle,
Sparkles,
Table,
CheckCircle2,
AlertTriangle,
XCircle,
Info,ShieldCheck
} from "lucide-react";
import {
Accordion,
AccordionItem,
AccordionTrigger,
AccordionContent,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { RelatedTools } from "@/components/shared/related-tools";

export interface ToolDocFeature {
  title: string;
  description: string;
}

export interface ToolDocCheatsheet {
  title: string;
  description?: string;
  headers?: string[];
  rows?: string[][];
  codeSnippet?: {
    title?: string;
    language: string;
    code: string;
  };
}

export interface ToolDocFAQ {
  question: string;
  answer: string;
}

export interface ToolDocumentationProps {
  toolId: string;
  toolName: string;
  category: string;
  overview: string | React.ReactNode;
  features: ToolDocFeature[];
  cheatsheet: ToolDocCheatsheet;
  faqs: ToolDocFAQ[];
  canonicalUrl?: string;
}

function renderCellContent(cell: string) {
  if (cell.startsWith("[check]") || cell.startsWith("✅")) {
    const text = cell.replace(/^(\[check\]|✅)\s*/, "");
    return (
      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
        <CheckCircle2 className="size-3.5 shrink-0" />
        <span>{text}</span>
      </span>
    );
  }
  if (cell.startsWith("[warn]") || cell.startsWith("⚠️")) {
    const text = cell.replace(/^(\[warn\]|⚠️)\s*/, "");
    return (
      <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-medium">
        <AlertTriangle className="size-3.5 shrink-0" />
        <span>{text}</span>
      </span>
    );
  }
  if (cell.startsWith("[cross]") || cell.startsWith("❌")) {
    const text = cell.replace(/^(\[cross\]|❌)\s*/, "");
    return (
      <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-400 font-medium">
        <XCircle className="size-3.5 shrink-0" />
        <span>{text}</span>
      </span>
    );
  }
  if (cell.startsWith("[info]") || cell.startsWith("ℹ️")) {
    const text = cell.replace(/^(\[info\]|ℹ️)\s*/, "");
    return (
      <span className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-400 font-medium">
        <Info className="size-3.5 shrink-0" />
        <span>{text}</span>
      </span>
    );
  }
  return cell;
}

const DOC_STRINGS = defineToolStrings(
  {
    label: "Tài liệu & Hướng dẫn kỹ thuật cho {tool}",
    tag: "Tài liệu kỹ thuật & Đặc tả RFC",
    heading: "Tài liệu & Hướng dẫn chuyên sâu: {tool}",
    collapse: "Thu gọn tài liệu",
    expand: "Mở rộng tài liệu & FAQ",
    overview: "1. Tổng quan & Nguyên lý hoạt động",
    features: "2. Ưu thế kiến trúc & Tính năng nổi bật",
    faq: "4. Câu hỏi thường gặp (FAQ)",
    faqLead: "Giải đáp các thắc mắc phổ biến của lập trình viên khi sử dụng tiện ích {tool}.",
  },
  {
    label: "Documentation and technical guide for {tool}",
    tag: "Technical documentation & RFC reference",
    heading: "In-depth documentation & guide: {tool}",
    collapse: "Collapse documentation",
    expand: "Expand documentation & FAQ",
    overview: "1. Overview & how it works",
    features: "2. Key features & design strengths",
    faq: "4. Frequently asked questions (FAQ)",
    faqLead: "Answers to the questions developers most often ask about {tool}.",
  }
);

export function ToolDocumentation(props: ToolDocumentationProps) {
  const { toolId, canonicalUrl } = props;
  const { language } = useLanguage();
  const ui = useToolStrings(DOC_STRINGS);
  const [english, setEnglish] = useState<{ id: string; doc: ToolDocEnglish | null } | null>(null);
  const [isExpanded, setIsExpanded] = useState(true);

  // The English text is a separate chunk, fetched only when the language is English. Until it arrives (or when a tool has
  // no translation yet) the Vietnamese original is shown. Structured data for search engines always stays Vietnamese.
  useEffect(() => {
    if (language !== "en") return;
    let cancelled = false;
    loadEnglishDoc(toolId).then((doc) => {
      if (!cancelled) setEnglish({ id: toolId, doc });
    });
    return () => {
      cancelled = true;
    };
  }, [language, toolId]);

  const { toolName: seoName, overview: seoOverview, faqs: seoFaqs } = props;
  const view = useMemo(
    () => mergeEnglishDoc(props, language === "en" && english?.id === toolId ? english.doc : null),
    [props, language, english, toolId]
  );
  const { toolName, category, overview, features, cheatsheet, faqs } = view;

  // Generate Schema.org JSON-LD for SoftwareApplication and FAQPage
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "name": `Verdbench - ${seoName}`,
        "applicationCategory": "DeveloperApplication",
        "operatingSystem": "All (Web Browser)",
        "inLanguage": ["vi", "en"],
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD",
        },
        "description": typeof seoOverview === "string" ? seoOverview : `${seoName} trực tuyến 100% Client-Side.`,
        "url": canonicalUrl || `${SITE_URL}${toolPath(toolId)}`,
      },
      {
        "@type": "FAQPage",
        "mainEntity": seoFaqs.map((faq) => ({
          "@type": "Question",
          "name": faq.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <article
      id="documentation"
      className="mt-8 border-t border-border/60 bg-muted/20 px-4 py-8 sm:px-6 lg:px-8"
      aria-label={fmt(ui.label, { tool: toolName })}
    >
      {/* Inject JSON-LD for Google Rich Results */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-5xl space-y-6">
        {/* Section Header & Expand/Collapse Toggle */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border/50 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-emerald-800 dark:text-emerald-400">
              <BookOpen className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {category}
                </span>
                <span className="text-muted-foreground/50">•</span>
                <span className="text-[11px] text-muted-foreground">
                  {ui.tag}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                {fmt(ui.heading, { tool: toolName })}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg border border-border/80 bg-background/80 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors self-start sm:self-auto cursor-pointer"
            aria-expanded={isExpanded}
          >
            <span>{isExpanded ? ui.collapse : ui.expand}</span>
            <ChevronDown
              className={cn("size-3.5 transition-transform duration-200", isExpanded && "rotate-180")}
            />
          </button>
        </div>

        {/* Collapsible Body */}
        {isExpanded && (
          <div className="space-y-10 pt-2 animate-in fade-in-50 duration-200">
            {/* 1. Overview & Problem Definition */}
            <section className="space-y-3">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                <Sparkles className="size-4 text-emerald-700 dark:text-emerald-400" />
                <span>{ui.overview}</span>
              </h3>
              <div className="text-sm leading-relaxed text-foreground/90 space-y-3">
                {typeof overview === "string" ? <p>{overview}</p> : overview}
              </div>
            </section>

            {/* 2. Key Developer Features */}
            <section className="space-y-4">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                <ShieldCheck className="size-4 text-emerald-700 dark:text-emerald-400" />
                <span>{ui.features}</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {features.map((feat, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-border/70 bg-card/70 p-4 space-y-1.5 shadow-2xs"
                  >
                    <div className="flex items-center gap-2 font-semibold text-sm text-foreground">
                      <CheckCircle2 className="size-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      <span>{feat.title}</span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Cheatsheet / Reference Table / Code Snippet */}
            <section className="space-y-4">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                <Table className="size-4 text-emerald-700 dark:text-emerald-400" />
                <span>3. {cheatsheet.title}</span>
              </h3>
              {cheatsheet.description && (
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {cheatsheet.description}
                </p>
              )}

              {/* Table rendering if provided */}
              {cheatsheet.headers && cheatsheet.rows && (
                <div tabIndex={0} className="scroll-x-hint rounded-xl border border-border/70 bg-card/60">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="border-b border-border/60 bg-muted/60 text-foreground font-semibold">
                      <tr>
                        {cheatsheet.headers.map((h, i) => (
                          <th key={i} className="px-4 py-3 font-semibold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40 text-foreground/85">
                      {cheatsheet.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-muted/30 transition-colors">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-4 py-2.5 font-mono text-xs">
                              {renderCellContent(cell)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Code snippet rendering if provided */}
              {cheatsheet.codeSnippet && (
                <div className="rounded-xl border border-border/70 bg-card/90 p-4 font-mono text-xs">
                  {cheatsheet.codeSnippet.title && (
                    <div className="mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      {cheatsheet.codeSnippet.title}
                    </div>
                  )}
                  <pre tabIndex={0} className="overflow-x-auto text-foreground/90 whitespace-pre leading-relaxed">
                    <code>{cheatsheet.codeSnippet.code}</code>
                  </pre>
                </div>
              )}
            </section>

            {/* 4. Frequently Asked Questions (FAQ) */}
            <section className="space-y-4">
              <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                <HelpCircle className="size-4 text-emerald-700 dark:text-emerald-400" />
                <span>{ui.faq}</span>
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {fmt(ui.faqLead, { tool: toolName })}
              </p>

              <Accordion type="single" defaultValue="faq-0" className="pt-1">
                {faqs.map((faq, idx) => (
                  <AccordionItem key={idx} value={`faq-${idx}`}>
                    <AccordionTrigger className="text-sm font-semibold">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-2 text-xs sm:text-sm leading-relaxed text-foreground/80">
                        {faq.answer}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </section>

            {/* 5. Related tools */}
            <RelatedTools toolId={toolId} />
          </div>
        )}
      </div>
    </article>
  );
}
