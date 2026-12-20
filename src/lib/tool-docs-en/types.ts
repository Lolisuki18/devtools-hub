import type { ToolDocCheatsheet, ToolDocFAQ, ToolDocFeature } from "@/components/shared/tool-documentation";

/**
 * English version of a tool's documentation. Every field is optional: whatever is missing falls back to the
 * Vietnamese original, so code snippets and language-neutral tables need not be repeated.
 * The shape (number of features, FAQs, table rows and columns) must match the Vietnamese doc; a test checks this.
 */
export interface ToolDocEnglish {
  toolName?: string;
  category?: string;
  overview?: string;
  features?: ToolDocFeature[];
  cheatsheet?: Partial<Omit<ToolDocCheatsheet, "codeSnippet">> & { codeSnippet?: { title?: string; code?: string } };
  faqs?: ToolDocFAQ[];
}
