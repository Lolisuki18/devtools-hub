import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { TOOL_DOCUMENTATION_MAP } from "../tool-docs";
import { loadEnglishDoc, mergeEnglishDoc } from "../tool-docs-en";

const ids = Object.keys(TOOL_DOCUMENTATION_MAP);
const hasEnglish = (id: string) => existsSync(join(__dirname, "..", "tool-docs-en", `${id}.ts`));

// Vietnamese letters that exist in no English text: a leftover means a sentence was not translated.
const VIETNAMESE = /[ăâđêôơưĂÂĐÊÔƠƯàáạảãằắặẳẵầấậẩẫèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;

describe("English tool documentation", () => {
  it("exists for every tool", () => {
    expect(ids.filter((id) => !hasEnglish(id))).toEqual([]);
  });

  for (const id of ids) {
    if (!hasEnglish(id)) continue;
    it(`${id}: matches the Vietnamese structure and is fully translated`, async () => {
      const base = TOOL_DOCUMENTATION_MAP[id as keyof typeof TOOL_DOCUMENTATION_MAP];
      const en = await loadEnglishDoc(id);
      expect(en, "doc export").not.toBeNull();
      const merged = mergeEnglishDoc(base, en);

      // same number of features, FAQs, table rows and columns, so index-based merging lines up
      expect(en!.features?.length ?? base.features.length).toBe(base.features.length);
      expect(en!.faqs?.length ?? base.faqs.length).toBe(base.faqs.length);
      if (en!.cheatsheet?.rows) {
        expect(en!.cheatsheet.rows.length).toBe(base.cheatsheet.rows?.length);
        en!.cheatsheet.rows.forEach((row, i) => expect(row.length, `row ${i}`).toBe(base.cheatsheet.rows![i].length));
      }
      if (en!.cheatsheet?.headers) expect(en!.cheatsheet.headers.length).toBe(base.cheatsheet.headers?.length);

      const text = [
        merged.toolName,
        merged.category,
        typeof merged.overview === "string" ? merged.overview : "",
        ...merged.features.flatMap((f) => [f.title, f.description]),
        merged.cheatsheet.title,
        merged.cheatsheet.description ?? "",
        ...(merged.cheatsheet.headers ?? []),
        merged.cheatsheet.codeSnippet?.title ?? "",
        merged.cheatsheet.codeSnippet?.code ?? "",
        ...merged.faqs.flatMap((f) => [f.question, f.answer]),
      ].join("\n");
      // Vietnamese inside backticks is example data (a title to slugify, a string to convert), not prose. The letters đ and é are
      // allowed because the slug and entity docs name them as examples; any real Vietnamese sentence has other diacritics.
      const left = text.replace(/`[^`]*`/g, "").replace(/[đé]/g, "").split("\n").filter((line) => VIETNAMESE.test(line));
      expect(left, "Vietnamese text left in the English doc").toEqual([]);
    });
  }
});
