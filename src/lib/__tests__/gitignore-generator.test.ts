import { describe, expect, it } from "vitest";

import { EXAMPLE_SELECTION, GROUP_ORDER, TEMPLATES, countPatterns, findTemplates, generateGitignore } from "../gitignore-generator-utils";

describe("gitignore templates", () => {
  it("has unique ids, known groups and no empty templates", () => {
    expect(new Set(TEMPLATES.map((t) => t.id)).size).toBe(TEMPLATES.length);
    for (const t of TEMPLATES) {
      expect(GROUP_ORDER).toContain(t.group);
      expect(t.lines.length).toBeGreaterThan(0);
      for (const line of t.lines) expect(line).toBe(line.trimEnd()); // no accidental trailing spaces: git would treat them as part of the pattern
    }
  });

  it("finds templates by name or id", () => {
    expect(findTemplates("next").map((t) => t.id)).toContain("nextjs");
    expect(findTemplates("JETBRAINS").map((t) => t.id)).toEqual(["jetbrains"]);
    expect(findTemplates("")).toHaveLength(TEMPLATES.length);
  });
});

describe("generateGitignore", () => {
  it("writes one commented section per template in the given order", () => {
    const { text } = generateGitignore(["macos", "node"]);
    expect(text.startsWith("# macOS\n.DS_Store")).toBe(true);
    expect(text.indexOf("# Node.js")).toBeGreaterThan(text.indexOf("# macOS"));
    expect(text.endsWith("\n")).toBe(true);
  });

  it("drops a pattern already written by an earlier section and counts it", () => {
    const { text, duplicates } = generateGitignore(["node", "logs", "django"]);
    expect(text.match(/^\*\.log$/gm)).toHaveLength(1);
    expect(duplicates).toBeGreaterThan(0);
  });

  it("ignores repeated ids and reports unknown ones", () => {
    const r = generateGitignore(["node", "node", "nope"]);
    expect(r.text.match(/# Node\.js/g)).toHaveLength(1);
    expect(r.unknown).toEqual(["nope"]);
  });

  it("appends custom lines last, normalising line endings", () => {
    const { text } = generateGitignore(["node"], "\r\nsecret.txt\r\n!node_modules/keep\r\n");
    expect(text.trimEnd().endsWith("# Custom\nsecret.txt\n!node_modules/keep")).toBe(true);
  });

  it("returns an empty string when nothing is selected", () => {
    expect(generateGitignore([]).text).toBe("");
    expect(generateGitignore([], "   ").text).toBe("");
  });

  it("counts patterns but not comments or blank lines", () => {
    expect(countPatterns("# a\n\nfoo\nbar/\n")).toBe(2);
  });

  it("the example selection only uses real templates", () => {
    expect(generateGitignore(EXAMPLE_SELECTION).unknown).toEqual([]);
  });
});
