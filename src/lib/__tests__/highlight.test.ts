import { describe, expect, it } from "vitest";
import hljs from "../highlight";

// Every language a viewer passes to hljs.highlight must be registered, otherwise highlighting throws at runtime.
const USED = ["csharp", "dart", "http", "java", "javascript", "nginx", "python", "sql", "typescript", "xml", "yaml", "plaintext"];

describe("highlight.js subset", () => {
  for (const lang of USED) {
    it(`highlights ${lang}`, () => {
      expect(hljs.getLanguage(lang), lang).toBeDefined();
      expect(() => hljs.highlight("a = 1;", { language: lang })).not.toThrow();
    });
  }
});
