import { describe, expect, it } from "vitest";
import { TOOL_RELATIONS, getRelatedTools } from "../tool-relations";
import { toolsRegistry } from "../tools-registry";

describe("tool registry & relations", () => {
  const ids = new Set(toolsRegistry.map((t) => t.id));

  it("has unique ids, hrefs and shortcuts", () => {
    expect(ids.size).toBe(toolsRegistry.length);
    expect(new Set(toolsRegistry.map((t) => t.href)).size).toBe(toolsRegistry.length);
    const shortcuts = toolsRegistry.flatMap((t) => (t.shortcut ? [t.shortcut] : []));
    expect(new Set(shortcuts).size).toBe(shortcuts.length);
  });

  it("only relates tools that exist, never to themselves", () => {
    for (const [id, related] of Object.entries(TOOL_RELATIONS)) {
      expect(ids.has(id as never), `unknown source tool ${id}`).toBe(true);
      for (const r of related ?? []) {
        expect(ids.has(r), `${id} -> unknown ${r}`).toBe(true);
        expect(r).not.toBe(id);
      }
    }
  });

  it("every tool has at least one related tool", () => {
    for (const tool of toolsRegistry) {
      expect(getRelatedTools(tool.id).length, tool.id).toBeGreaterThan(0);
    }
  });
});
