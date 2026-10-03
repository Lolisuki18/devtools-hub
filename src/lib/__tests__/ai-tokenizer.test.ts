import { describe, expect, it } from "vitest";
import { AI_MODELS, loadEncoder, tokenizeText } from "../ai-tokenizer-utils";

describe("ai-tokenizer-utils (lazy vocabularies)", () => {
  it("loads an encoder on demand and reuses it", async () => {
    const a = await loadEncoder("cl100k_base");
    const b = await loadEncoder("cl100k_base");
    expect(a).toBe(b);
  });

  it("counts tokens once the encoder is loaded", async () => {
    const model = AI_MODELS.find((m) => m.encoding === "cl100k_base")!;
    const enc = await loadEncoder("cl100k_base");
    const result = tokenizeText("hello world", model, enc);
    expect(result.tokenCount).toBe(2);
    expect(result.visualTokens.map((t) => t.text).join("")).toBe("hello world");
  });

  it("returns an empty result until the encoder has loaded", () => {
    const model = AI_MODELS[0];
    expect(tokenizeText("hello world", model).tokenCount).toBe(0);
    expect(tokenizeText("", model).tokenCount).toBe(0);
  });
});
