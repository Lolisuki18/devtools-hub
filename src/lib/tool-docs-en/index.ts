import type { ToolDocumentationProps } from "@/components/shared/tool-documentation";
import type { ToolDocEnglish } from "./types";

export type { ToolDocEnglish } from "./types";

/** Loads the English documentation of a tool on demand (a separate chunk per tool). Resolves null when there is none yet. */
export async function loadEnglishDoc(toolId: string): Promise<ToolDocEnglish | null> {
  try {
    const mod = (await import(`./${toolId}`)) as { doc?: ToolDocEnglish };
    return mod.doc ?? null;
  } catch {
    return null;
  }
}

type DocProps = Omit<ToolDocumentationProps, "toolId" | "canonicalUrl">;

/** Lays the English text over the Vietnamese doc, keeping the Vietnamese value wherever English is missing. */
export function mergeEnglishDoc(base: DocProps, en: ToolDocEnglish | null): DocProps {
  if (!en) return base;
  const cheat = en.cheatsheet;
  return {
    toolName: en.toolName ?? base.toolName,
    category: en.category ?? base.category,
    overview: en.overview ?? base.overview,
    features: base.features.map((f, i) => ({ ...f, ...(en.features?.[i] ?? {}) })),
    cheatsheet: {
      ...base.cheatsheet,
      title: cheat?.title ?? base.cheatsheet.title,
      description: cheat?.description ?? base.cheatsheet.description,
      headers: cheat?.headers ?? base.cheatsheet.headers,
      rows: cheat?.rows ?? base.cheatsheet.rows,
      codeSnippet: base.cheatsheet.codeSnippet
        ? {
            ...base.cheatsheet.codeSnippet,
            ...(cheat?.codeSnippet?.title !== undefined ? { title: cheat.codeSnippet.title } : {}),
            ...(cheat?.codeSnippet?.code !== undefined ? { code: cheat.codeSnippet.code } : {}),
          }
        : undefined,
    },
    faqs: base.faqs.map((f, i) => ({ ...f, ...(en.faqs?.[i] ?? {}) })),
  };
}
