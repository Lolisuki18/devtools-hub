import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { dictionaries } from "../i18n/translations";
import { TOOL_DOCUMENTATION_MAP } from "../tool-docs";
import { getRelatedTools } from "../tool-relations";
import { TOOL_IDS, toolsRegistry } from "../tools-registry";

const root = process.cwd();
const hasTodo = (value: unknown) => JSON.stringify(value).includes("TODO");

describe("every registered tool is complete", () => {
  it("TOOL_IDS and toolsRegistry list exactly the same tools", () => {
    expect([...TOOL_IDS].sort()).toEqual(toolsRegistry.map((t) => t.id).sort());
  });

  for (const tool of toolsRegistry) {
    describe(tool.id, () => {
      it("has a page at its href that renders its own documentation", () => {
        const page = join(root, "src/app", tool.href, "page.tsx");
        expect(existsSync(page), `missing ${tool.href}/page.tsx`).toBe(true);
        expect(readFileSync(page, "utf8")).toContain(`@/lib/tool-docs/${tool.id}`);
      });

      it("has a title and description in both languages", () => {
        for (const lang of ["vi", "en"] as const) {
          const entry = dictionaries[lang].tools[tool.id];
          expect(entry?.title?.trim(), `${lang} title`).toBeTruthy();
          expect(entry?.description?.trim(), `${lang} description`).toBeTruthy();
          expect(hasTodo(entry), `${lang} strings still contain TODO`).toBe(false);
        }
      });

      it("has complete documentation", () => {
        const doc = TOOL_DOCUMENTATION_MAP[tool.id];
        expect(doc, "missing documentation").toBeDefined();
        expect(String(doc.overview).length).toBeGreaterThan(80);
        expect(doc.features.length).toBeGreaterThanOrEqual(3);
        expect(doc.faqs.length).toBeGreaterThanOrEqual(2);
        expect(hasTodo(doc), "documentation still contains TODO").toBe(false);
      });

      it("links to at least one related tool", () => {
        expect(getRelatedTools(tool.id).length).toBeGreaterThan(0);
      });
    });
  }
});
