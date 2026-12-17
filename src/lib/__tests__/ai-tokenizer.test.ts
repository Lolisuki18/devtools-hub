import { describe, expect, it } from "vitest";
import { AI_MODELS, estimateUsageCost, loadEncoder, tokenizeText } from "../ai-tokenizer-utils";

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

describe("estimateUsageCost", () => {
  const model = { id: "m", name: "M", provider: "OpenAI", encoding: "o200k_base", contextWindow: 1000, inputCostPer1M: 2, outputCostPer1M: 10, cachedInputCostPer1M: 0.5, description: "" } as const;

  it("adds input and output cost and scales to a month of 30 days", () => {
    const e = estimateUsageCost(model, { inputTokens: 1_000_000, outputTokens: 100_000, requestsPerDay: 10, cachedShare: 0 });
    expect(e.perRequest).toBeCloseTo(2 + 1);
    expect(e.perDay).toBeCloseTo(30);
    expect(e.perMonth).toBeCloseTo(900);
  });

  it("bills the cached share of the input at the cached rate", () => {
    const e = estimateUsageCost(model, { inputTokens: 1_000_000, outputTokens: 0, requestsPerDay: 1, cachedShare: 0.5 });
    expect(e.perRequest).toBeCloseTo(0.5 * 2 + 0.5 * 0.5);
  });

  it("ignores the cache share for a model without a cached price", () => {
    const noCache = { ...model, cachedInputCostPer1M: undefined };
    const e = estimateUsageCost(noCache, { inputTokens: 1_000_000, outputTokens: 0, requestsPerDay: 1, cachedShare: 1 });
    expect(e.perRequest).toBeCloseTo(2);
  });

  it("treats negative, NaN and out-of-range values as safe numbers", () => {
    const e = estimateUsageCost(model, { inputTokens: -5, outputTokens: Number.NaN, requestsPerDay: 3, cachedShare: 7 });
    expect(e).toEqual({ perRequest: 0, perDay: 0, perMonth: 0 });
    const f = estimateUsageCost(model, { inputTokens: 1_000_000, outputTokens: 0, requestsPerDay: 1, cachedShare: 7 });
    expect(f.perRequest).toBeCloseTo(0.5); // clamped to 100% cached
  });
});

describe("AI_MODELS table", () => {
  it("has unique ids and sane prices", () => {
    const ids = AI_MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const m of AI_MODELS) {
      expect(m.inputCostPer1M, m.id).toBeGreaterThanOrEqual(0);
      expect(m.outputCostPer1M, m.id).toBeGreaterThanOrEqual(0);
      expect(m.contextWindow, m.id).toBeGreaterThanOrEqual(0);
      if (m.cachedInputCostPer1M !== undefined) expect(m.cachedInputCostPer1M, m.id).toBeLessThanOrEqual(m.inputCostPer1M);
    }
  });
});
