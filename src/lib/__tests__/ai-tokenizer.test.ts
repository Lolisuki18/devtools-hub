import { describe, expect, it } from "vitest";
import { AI_MODELS, DEFAULT_MODEL_ID, PRICES_CHECKED_AT, estimateUsageCost, loadEncoder, PRICE_STALE_AFTER_DAYS, priceAgeDays, ratesFor, tokenizeText } from "../ai-tokenizer-utils";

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

describe("announced price changes", () => {
  const flash = AI_MODELS.find((m) => m.id === "gemini-3-8-flash")!;

  it("uses the current price until the change starts and the new one from that day (UTC)", () => {
    expect(ratesFor(flash, 0, new Date("2026-12-31T23:59:59Z"))).toMatchObject({ inputCostPer1M: 0.75, outputCostPer1M: 3.75 });
    expect(ratesFor(flash, 0, new Date("2027-01-01T00:00:00Z"))).toMatchObject({ inputCostPer1M: 1.5, outputCostPer1M: 7.5, cachedInputCostPer1M: 0.15 });
    expect(ratesFor(flash, 0, new Date("2028-06-01T00:00:00Z")).inputCostPer1M).toBe(1.5);
  });

  it("applies the latest started change when there are several", () => {
    const m = { ...flash, priceSchedule: [
      { from: "2027-07-01", inputCostPer1M: 3, outputCostPer1M: 9 },
      { from: "2027-01-01", inputCostPer1M: 2, outputCostPer1M: 8 },
    ] };
    expect(ratesFor(m, 0, new Date("2027-03-01T00:00:00Z")).inputCostPer1M).toBe(2);
    expect(ratesFor(m, 0, new Date("2027-08-01T00:00:00Z")).inputCostPer1M).toBe(3);
  });

  it("keeps every scheduled price sane and in the future relative to the check date", () => {
    for (const m of AI_MODELS) {
      for (const c of m.priceSchedule ?? []) {
        expect(c.from, m.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(c.from > PRICES_CHECKED_AT, m.id).toBe(true);
        if (c.cachedInputCostPer1M !== undefined) expect(c.cachedInputCostPer1M, m.id).toBeLessThanOrEqual(c.inputCostPer1M);
      }
    }
  });
});

describe("default model", () => {
  it("is a current model with an exact tokenizer, not a legacy one", () => {
    const m = AI_MODELS.find((x) => x.id === DEFAULT_MODEL_ID)!;
    expect(m).toBeDefined();
    expect(m.legacy).toBeUndefined();
    expect(m.provider).toBe("OpenAI");
  });

  it("marks only models that are older than the current pricing pages as legacy", () => {
    const legacy = AI_MODELS.filter((m) => m.legacy).map((m) => m.id);
    expect(legacy).toContain("o1");
    expect(legacy).not.toContain("gpt-4o"); // still on OpenAI's pricing page
    expect(legacy).not.toContain("gpt-6-3-astra");
    expect(legacy).not.toContain(DEFAULT_MODEL_ID);
  });
});

describe("long-context pricing", () => {
  const astra = AI_MODELS.find((m) => m.id === "gpt-6-3-astra")!;

  it("uses the short rates up to the threshold and the long rates above it", () => {
    expect(ratesFor(astra, 272_000).inputCostPer1M).toBe(8);
    expect(ratesFor(astra, 272_001)).toMatchObject({ inputCostPer1M: 16, outputCostPer1M: 60, isLongContext: true });
  });

  it("bills a long prompt at the long rates", () => {
    const e = estimateUsageCost(astra, { inputTokens: 300_000, outputTokens: 1_000_000, requestsPerDay: 1, cachedShare: 0 });
    expect(e.perRequest).toBeCloseTo(0.3 * 16 + 60);
  });

  it("leaves models without a long tier unchanged", () => {
    const mini = AI_MODELS.find((m) => !m.longContext)!;
    expect(ratesFor(mini, 5_000_000).isLongContext).toBe(false);
  });

  it("keeps the long rates above the short ones", () => {
    for (const m of AI_MODELS.filter((x) => x.longContext)) {
      expect(m.longContext!.inputCostPer1M, m.id).toBeGreaterThan(m.inputCostPer1M);
      expect(m.longContext!.outputCostPer1M, m.id).toBeGreaterThan(m.outputCostPer1M);
    }
  });
});

describe("price freshness", () => {
  it(`was checked less than ${PRICE_STALE_AFTER_DAYS} days ago (refresh AI_MODELS and PRICES_CHECKED_AT when this fails)`, () => {
    expect(priceAgeDays()).toBeLessThan(PRICE_STALE_AFTER_DAYS);
  });
});

describe("cache write pricing", () => {
  const model = AI_MODELS.find((m) => m.id === "gemini-4-neon")!;
  const base = { inputTokens: 1_000_000, outputTokens: 0, requestsPerDay: 1, cachedShare: 0, cacheWriteShare: 1 };

  it("does not charge for cache writes before the announced day", () => {
    const before = estimateUsageCost(model, { ...base, now: new Date("2027-01-11T12:00:00Z") });
    const none = estimateUsageCost(model, { ...base, cacheWriteShare: 0, now: new Date("2027-01-11T12:00:00Z") });
    expect(before.perRequest).toBeCloseTo(none.perRequest, 10);
  });

  it("bills written input at 1.25 times the input rate from that day", () => {
    const now = new Date("2027-01-12T00:00:00Z");
    const written = estimateUsageCost(model, { ...base, now });
    const plain = estimateUsageCost(model, { ...base, cacheWriteShare: 0, now });
    expect(written.perRequest / plain.perRequest).toBeCloseTo(1.25, 10);
  });

  it("never lets cached and written shares exceed the whole input, and ignores models without a cache-write price", () => {
    const now = new Date("2027-02-01T00:00:00Z");
    const mixed = estimateUsageCost(model, { ...base, cachedShare: 0.8, cacheWriteShare: 0.9, now });
    const capped = estimateUsageCost(model, { ...base, cachedShare: 0.8, cacheWriteShare: 0.2, now });
    expect(mixed.perRequest).toBeCloseTo(capped.perRequest, 10);
    const other = AI_MODELS.find((m) => !m.cacheWrite)!;
    expect(estimateUsageCost(other, { ...base, now }).perRequest).toBeCloseTo(estimateUsageCost(other, { ...base, cacheWriteShare: 0, now }).perRequest, 10);
  });
});
