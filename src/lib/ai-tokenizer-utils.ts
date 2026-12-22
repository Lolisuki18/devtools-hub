// AI Tokenizer & Cost Calculator Utilities
// Pure client-side tokenization with js-tiktoken

import { Tiktoken, type TiktokenBPE } from "js-tiktoken/lite";

export type SupportedEncoding = "o200k_base" | "cl100k_base" | "p50k_base" | "r50k_base";

export interface LongContextRates {
  /** The long rates apply when the prompt has MORE tokens than this. */
  thresholdTokens: number;
  inputCostPer1M: number;
  outputCostPer1M: number;
  cachedInputCostPer1M?: number;
}

export interface EffectiveRates {
  inputCostPer1M: number;
  outputCostPer1M: number;
  cachedInputCostPer1M?: number;
  isLongContext: boolean;
}

/** A price the provider has announced for a later day. It replaces the model's base rates from `from` (UTC) on. */
export interface PriceChange {
  /** First day the new rates apply, as YYYY-MM-DD in UTC. */
  from: string;
  inputCostPer1M: number;
  outputCostPer1M: number;
  cachedInputCostPer1M?: number;
  longContext?: LongContextRates;
}

/** The base rates, replaced by the latest announced change that has already started on `now`. */
function currentPrices(model: AIModelConfig, now: Date): Pick<AIModelConfig, "inputCostPer1M" | "outputCostPer1M" | "cachedInputCostPer1M" | "longContext"> {
  const today = now.toISOString().slice(0, 10);
  const started = (model.priceSchedule ?? []).filter((c) => c.from <= today).sort((a, b) => a.from.localeCompare(b.from));
  const change = started[started.length - 1];
  return change ?? model;
}

/** The rates that apply to a request whose prompt has `promptTokens` tokens. */
export function ratesFor(model: AIModelConfig, promptTokens: number, now: Date = new Date()): EffectiveRates {
  const prices = currentPrices(model, now);
  const long = prices.longContext;
  if (long && promptTokens > long.thresholdTokens) {
    return {
      inputCostPer1M: long.inputCostPer1M,
      outputCostPer1M: long.outputCostPer1M,
      cachedInputCostPer1M: long.cachedInputCostPer1M,
      isLongContext: true,
    };
  }
  return {
    inputCostPer1M: prices.inputCostPer1M,
    outputCostPer1M: prices.outputCostPer1M,
    cachedInputCostPer1M: prices.cachedInputCostPer1M,
    isLongContext: false,
  };
}

/** Day the prices below were last compared with the providers' own pricing pages. */
export const PRICES_CHECKED_AT = "2026-12-20";

/** Whole days since the prices were checked. A test fails once this passes the limit, as a reminder to refresh them. */
export function priceAgeDays(now: Date = new Date()): number {
  return Math.floor((now.getTime() - Date.parse(PRICES_CHECKED_AT)) / 86_400_000);
}

export const PRICE_STALE_AFTER_DAYS = 90;

export interface AIModelConfig {
  id: string;
  name: string;
  provider: "OpenAI" | "Anthropic" | "Google" | "DeepSeek";
  encoding: SupportedEncoding;
  contextWindow: number;
  inputCostPer1M: number;  // In USD ($)
  outputCostPer1M: number; // In USD ($)
  cachedInputCostPer1M?: number;
  /** Higher rates the provider applies to the whole request once the prompt passes a size threshold. */
  longContext?: LongContextRates;
  /** Price changes the provider has announced ahead of time; the table switches to them on its own on that day. */
  priceSchedule?: PriceChange[];
  /** From `from` (UTC, YYYY-MM-DD) the provider bills input written to its prompt cache at `multiplier` times the input rate. */
  cacheWrite?: { from: string; multiplier: number };
  /** The provider's current pricing page no longer lists this model, so its prices are for reference only. */
  legacy?: boolean;
  description: string;
  isPopular?: boolean;
}

/** The model the tool opens with: one that is current, so its price can be trusted. */
export const DEFAULT_MODEL_ID = "gpt-6-2-sol";

// Prices checked on 2026-12-20 against the providers' own pricing pages (standard tier, USD per 1M tokens).
// contextWindow 0 means the provider's pricing page does not state one, and the UI shows a dash instead of a guess.
export const AI_MODELS: AIModelConfig[] = [
  // OpenAI Models
  {
    id: "gpt-6-3-astra",
    name: "GPT-6.3 Astra",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 0,
    inputCostPer1M: 8,
    outputCostPer1M: 40,
    cachedInputCostPer1M: 0.4,
    longContext: { thresholdTokens: 272000, inputCostPer1M: 16, outputCostPer1M: 60, cachedInputCostPer1M: 0.8 },
    description: "Mô hình hàng đầu của dòng GPT-6; giá cao hơn khi prompt trên 272K token (đếm token bằng bộ mã o200k_base, chỉ là ước lượng)",
    isPopular: true,
  },
  {
    id: "gpt-6-astra",
    name: "GPT-6 Astra",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 0,
    inputCostPer1M: 10,
    outputCostPer1M: 50,
    cachedInputCostPer1M: 1,
    longContext: { thresholdTokens: 272000, inputCostPer1M: 20, outputCostPer1M: 75, cachedInputCostPer1M: 2 },
    description: "Mô hình cao cấp nhất của thế hệ GPT-6 đầu tiên; giá cao hơn khi prompt trên 272K token (đếm token bằng bộ mã o200k_base, chỉ là ước lượng)",
  },
  {
    id: "gpt-6-2-astra",
    name: "GPT-6.2 Astra",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 0,
    inputCostPer1M: 8,
    outputCostPer1M: 40,
    cachedInputCostPer1M: 0.4,
    longContext: { thresholdTokens: 272000, inputCostPer1M: 16, outputCostPer1M: 60, cachedInputCostPer1M: 0.8 },
    description: "Bản Astra thế hệ 6.2, cùng giá với GPT-6.3 Astra; giá cao hơn khi prompt trên 272K token (đếm token bằng bộ mã o200k_base, chỉ là ước lượng)",
  },
  {
    id: "gpt-6-sol",
    name: "GPT-6 Sol",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 0,
    inputCostPer1M: 2,
    outputCostPer1M: 10,
    cachedInputCostPer1M: 0.2,
    longContext: { thresholdTokens: 272000, inputCostPer1M: 4, outputCostPer1M: 15, cachedInputCostPer1M: 0.4 },
    description: "Bản Sol đầu tiên của dòng GPT-6, giá cache cao hơn bản 6.1 và 6.2; giá cao hơn khi prompt trên 272K token (đếm token bằng bộ mã o200k_base, chỉ là ước lượng)",
  },
  {
    id: "gpt-6-1-sol",
    name: "GPT-6.1 Sol",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 0,
    inputCostPer1M: 2,
    outputCostPer1M: 10,
    cachedInputCostPer1M: 0.1,
    longContext: { thresholdTokens: 272000, inputCostPer1M: 4, outputCostPer1M: 15, cachedInputCostPer1M: 0.2 },
    description: "Bản Sol thế hệ 6.1, cùng giá với GPT-6.2 Sol; giá cao hơn khi prompt trên 272K token (đếm token bằng bộ mã o200k_base, chỉ là ước lượng)",
  },
  {
    id: "gpt-6-2-sol",
    name: "GPT-6.2 Sol",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 0,
    inputCostPer1M: 2,
    outputCostPer1M: 10,
    cachedInputCostPer1M: 0.1,
    longContext: { thresholdTokens: 272000, inputCostPer1M: 4, outputCostPer1M: 15, cachedInputCostPer1M: 0.2 },
    description: "Mô hình cân bằng giá và chất lượng của dòng GPT-6; giá cao hơn khi prompt trên 272K token (đếm token bằng bộ mã o200k_base, chỉ là ước lượng)",
    isPopular: true,
  },
  {
    id: "gpt-6-1-terra",
    name: "GPT-6.1 Terra",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 0,
    inputCostPer1M: 1,
    outputCostPer1M: 5,
    cachedInputCostPer1M: 0.05,
    longContext: { thresholdTokens: 272000, inputCostPer1M: 2, outputCostPer1M: 7.5, cachedInputCostPer1M: 0.1 },
    description: "Mô hình tầm trung của dòng GPT-6; giá cao hơn khi prompt trên 272K token (đếm token bằng bộ mã o200k_base, chỉ là ước lượng)",
  },
  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 0,
    inputCostPer1M: 0.1,
    outputCostPer1M: 0.5,
    cachedInputCostPer1M: 0.01,
    longContext: { thresholdTokens: 272000, inputCostPer1M: 0.2, outputCostPer1M: 0.75, cachedInputCostPer1M: 0.02 },
    description: "Mô hình nhỏ, rẻ nhất của dòng GPT-6 (đếm token bằng bộ mã o200k_base, chỉ là ước lượng)",
  },
  {
    id: "gpt-5-6-sol",
    name: "GPT-5.6 Sol",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 0,
    inputCostPer1M: 5,
    outputCostPer1M: 30,
    cachedInputCostPer1M: 0.5,
    longContext: { thresholdTokens: 272000, inputCostPer1M: 10, outputCostPer1M: 45, cachedInputCostPer1M: 1 },
    description: "Mô hình GPT-5.6; giá cao hơn khi prompt trên 272K token (đếm token bằng bộ mã o200k_base, chỉ là ước lượng)",
  },
  {
    id: "gpt-5-6-terra",
    name: "GPT-5.6 Terra",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 0,
    inputCostPer1M: 2,
    outputCostPer1M: 12,
    cachedInputCostPer1M: 0.2,
    longContext: { thresholdTokens: 272000, inputCostPer1M: 4, outputCostPer1M: 18, cachedInputCostPer1M: 0.4 },
    description: "Mô hình GPT-5.6; giá cao hơn khi prompt trên 272K token (đếm token bằng bộ mã o200k_base, chỉ là ước lượng)",
  },
  {
    id: "gpt-5-6-luna",
    name: "GPT-5.6 Luna",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 0,
    inputCostPer1M: 0.2,
    outputCostPer1M: 1.2,
    cachedInputCostPer1M: 0.02,
    longContext: { thresholdTokens: 272000, inputCostPer1M: 0.4, outputCostPer1M: 1.8, cachedInputCostPer1M: 0.04 },
    description: "Mô hình GPT-5.6; giá cao hơn khi prompt trên 272K token (đếm token bằng bộ mã o200k_base, chỉ là ước lượng)",
  },
  {
    id: "gpt-5-5",
    name: "GPT-5.5",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 0,
    inputCostPer1M: 5,
    outputCostPer1M: 30,
    cachedInputCostPer1M: 0.5,
    longContext: { thresholdTokens: 272000, inputCostPer1M: 10, outputCostPer1M: 45, cachedInputCostPer1M: 1 },
    description: "Mô hình GPT-5.5; giá cao hơn khi prompt trên 272K token (đếm token bằng bộ mã o200k_base, chỉ là ước lượng)",
  },
  {
    id: "gpt-5-4",
    name: "GPT-5.4",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 0,
    inputCostPer1M: 2.5,
    outputCostPer1M: 15,
    cachedInputCostPer1M: 0.25,
    longContext: { thresholdTokens: 272000, inputCostPer1M: 5, outputCostPer1M: 22.5, cachedInputCostPer1M: 0.5 },
    description: "Mô hình GPT-5.4; giá cao hơn khi prompt trên 272K token (đếm token bằng bộ mã o200k_base, chỉ là ước lượng)",
  },
  {
    id: "gpt-5-4-mini",
    name: "GPT-5.4 mini",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 0,
    inputCostPer1M: 0.75,
    outputCostPer1M: 4.5,
    cachedInputCostPer1M: 0.075,
    description: "Bản nhỏ của GPT-5.4 (đếm token bằng bộ mã o200k_base, chỉ là ước lượng)",
  },
  {
    id: "gpt-5-4-nano",
    name: "GPT-5.4 nano",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 0,
    inputCostPer1M: 0.2,
    outputCostPer1M: 1.25,
    cachedInputCostPer1M: 0.02,
    description: "Bản nhỏ nhất của GPT-5.4, cho tác vụ khối lượng lớn (đếm token bằng bộ mã o200k_base, chỉ là ước lượng)",
  },
  {
    id: "gpt-4-1",
    name: "GPT-4.1",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 0,
    inputCostPer1M: 2,
    outputCostPer1M: 8,
    cachedInputCostPer1M: 0.5,
    description: "Mô hình không suy luận, mạnh về lập trình và làm theo chỉ dẫn (đếm token bằng bộ mã o200k_base, chỉ là ước lượng)",
  },
  {
    id: "gpt-4-1-mini",
    name: "GPT-4.1 mini",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 0,
    inputCostPer1M: 0.4,
    outputCostPer1M: 1.6,
    cachedInputCostPer1M: 0.1,
    description: "Bản nhỏ của GPT-4.1 (đếm token bằng bộ mã o200k_base, chỉ là ước lượng)",
  },
  {
    id: "gpt-4o",
    name: "GPT-4o",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 128000,
    inputCostPer1M: 2.5,
    outputCostPer1M: 10.0,
    cachedInputCostPer1M: 1.25,
    description: "Mô hình đa phương thức hàng đầu của OpenAI (o200k_base tokenizer)",
    isPopular: true,
  },
  {
    id: "gpt-4o-mini",
    name: "GPT-4o mini",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 128000,
    inputCostPer1M: 0.15,
    outputCostPer1M: 0.6,
    cachedInputCostPer1M: 0.075,
    description: "Mô hình nhỏ, chi phí siêu rẻ, tối ưu cho tác vụ nhanh",
    isPopular: true,
  },
  {
    id: "o1",
    legacy: true,
    name: "o1 (Reasoning)",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 200000,
    inputCostPer1M: 15.0,
    outputCostPer1M: 60.0,
    cachedInputCostPer1M: 7.5,
    description: "Mô hình suy luận sâu chuyên sâu về toán học và lập trình",
  },
  {
    id: "o3-mini",
    legacy: true,
    name: "o3-mini",
    provider: "OpenAI",
    encoding: "o200k_base",
    contextWindow: 200000,
    inputCostPer1M: 1.1,
    outputCostPer1M: 4.4,
    cachedInputCostPer1M: 0.55,
    description: "Mô hình suy luận tốc độ cao, giá rẻ hơn o1",
    isPopular: true,
  },
  {
    id: "gpt-4-turbo",
    legacy: true,
    name: "GPT-4 Turbo",
    provider: "OpenAI",
    encoding: "cl100k_base",
    contextWindow: 128000,
    inputCostPer1M: 10.0,
    outputCostPer1M: 30.0,
    description: "Mô hình GPT-4 chuẩn với bộ mã hóa cl100k_base",
  },
  {
    id: "gpt-3.5-turbo",
    legacy: true,
    name: "GPT-3.5 Turbo",
    provider: "OpenAI",
    encoding: "cl100k_base",
    contextWindow: 16385,
    inputCostPer1M: 0.5,
    outputCostPer1M: 1.5,
    description: "Mô hình legacy thế hệ GPT-3.5 với 16k context",
  },
  {
    id: "text-embedding-3-small",
    name: "Text Embedding 3 Small",
    provider: "OpenAI",
    encoding: "cl100k_base",
    contextWindow: 8191,
    inputCostPer1M: 0.02,
    outputCostPer1M: 0.0,
    description: "Mô hình tạo vector nhúng 1536 chiều cho tìm kiếm RAG",
  },
  {
    id: "text-embedding-3-large",
    name: "Text Embedding 3 Large",
    provider: "OpenAI",
    encoding: "cl100k_base",
    contextWindow: 8191,
    inputCostPer1M: 0.13,
    outputCostPer1M: 0.0,
    description: "Mô hình vector nhúng chất lượng cao 3072 chiều",
  },

  // Anthropic Claude (Uses BPE tokenizer, cl100k_base equivalent approximation)
  {
    id: "claude-fable-5-2",
    name: "Claude Fable 5.2",
    provider: "Anthropic",
    encoding: "cl100k_base",
    contextWindow: 1000000,
    inputCostPer1M: 8,
    outputCostPer1M: 40,
    cachedInputCostPer1M: 0.2,
    description: "Mô hình mạnh nhất của Anthropic (xấp xỉ bằng cl100k_base)",
    isPopular: true,
  },
  {
    id: "claude-opus-5-5",
    name: "Claude Opus 5.5",
    provider: "Anthropic",
    encoding: "cl100k_base",
    contextWindow: 1000000,
    inputCostPer1M: 4,
    outputCostPer1M: 20,
    cachedInputCostPer1M: 0.2,
    description: "Mô hình Opus mới nhất, suy luận và lập trình phức tạp (xấp xỉ bằng cl100k_base)",
    isPopular: true,
  },
  {
    id: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    provider: "Anthropic",
    encoding: "cl100k_base",
    contextWindow: 1000000,
    inputCostPer1M: 2,
    outputCostPer1M: 10,
    cachedInputCostPer1M: 0.1,
    description: "Mô hình cân bằng tốc độ và chất lượng (xấp xỉ bằng cl100k_base)",
    isPopular: true,
  },
  {
    id: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    provider: "Anthropic",
    encoding: "cl100k_base",
    contextWindow: 0,
    inputCostPer1M: 0.1,
    outputCostPer1M: 0.5,
    cachedInputCostPer1M: 0.01,
    longContext: { thresholdTokens: 100000, inputCostPer1M: 0.5, outputCostPer1M: 2.5, cachedInputCostPer1M: 0.05 },
    description: "Mô hình nhanh, rẻ nhất; giá 0,50 / 2,50 USD khi prompt trên 100K token (xấp xỉ bằng cl100k_base)",
  },
  {
    id: "claude-opus-5",
    name: "Claude Opus 5",
    provider: "Anthropic",
    encoding: "cl100k_base",
    contextWindow: 1000000,
    inputCostPer1M: 5,
    outputCostPer1M: 25,
    cachedInputCostPer1M: 0.5,
    description: "Thế hệ Opus 5 (xấp xỉ bằng cl100k_base)",
  },
  {
    id: "claude-sonnet-4-6",
    name: "Claude Sonnet 4.6",
    provider: "Anthropic",
    encoding: "cl100k_base",
    contextWindow: 1000000,
    inputCostPer1M: 3,
    outputCostPer1M: 15,
    cachedInputCostPer1M: 0.3,
    description: "Sonnet thế hệ 4.6 (xấp xỉ bằng cl100k_base)",
  },
  {
    id: "claude-haiku-4-5",
    name: "Claude Haiku 4.5",
    provider: "Anthropic",
    encoding: "cl100k_base",
    contextWindow: 0,
    inputCostPer1M: 1,
    outputCostPer1M: 5,
    cachedInputCostPer1M: 0.1,
    description: "Haiku thế hệ 4.5 (xấp xỉ bằng cl100k_base)",
  },
  {
    id: "claude-3-5-sonnet",
    legacy: true,
    name: "Claude 3.5 Sonnet",
    provider: "Anthropic",
    encoding: "cl100k_base",
    contextWindow: 200000,
    inputCostPer1M: 3.0,
    outputCostPer1M: 15.0,
    description: "Mô hình AI lập trình và phân tích logic hàng đầu của Anthropic",
    isPopular: true,
  },
  {
    id: "claude-3-5-haiku",
    legacy: true,
    name: "Claude 3.5 Haiku",
    provider: "Anthropic",
    encoding: "cl100k_base",
    contextWindow: 200000,
    inputCostPer1M: 0.8,
    outputCostPer1M: 4.0,
    description: "Mô hình phản hồi tức thì với chi phí tối ưu",
    isPopular: true,
  },
  {
    id: "claude-3-opus",
    legacy: true,
    name: "Claude 3 Opus",
    provider: "Anthropic",
    encoding: "cl100k_base",
    contextWindow: 200000,
    inputCostPer1M: 15.0,
    outputCostPer1M: 75.0,
    description: "Mô hình flagship mạnh mẽ xử lý các tác vụ phức tạp",
  },

  // Google Gemini (Uses SentencePiece, cl100k_base closest approximation)
  {
    id: "gemini-4-carbon",
    name: "Gemini 4 Carbon",
    provider: "Google",
    encoding: "cl100k_base",
    contextWindow: 0,
    inputCostPer1M: 4,
    outputCostPer1M: 20,
    cachedInputCostPer1M: 0.2,
    cacheWrite: { from: "2027-01-12", multiplier: 1.25 },
    description: "Mô hình Gemini 4 cao cấp nhất; giá cache chỉ áp dụng cache ngầm; từ 12/1/2027 việc ghi cache tính 1,25 lần giá đầu vào (xấp xỉ bằng cl100k_base)",
    isPopular: true,
  },
  {
    id: "gemini-4-neon",
    name: "Gemini 4 Neon",
    provider: "Google",
    encoding: "cl100k_base",
    contextWindow: 1000000,
    inputCostPer1M: 3,
    outputCostPer1M: 15,
    cachedInputCostPer1M: 0.15,
    cacheWrite: { from: "2027-01-12", multiplier: 1.25 },
    description: "Gemini 4 tầm trung với ngữ cảnh 1M token; từ 12/1/2027 việc ghi cache tính 1,25 lần giá đầu vào (xấp xỉ bằng cl100k_base)",
  },
  {
    id: "gemini-4-hydrogen",
    name: "Gemini 4 Hydrogen",
    provider: "Google",
    encoding: "cl100k_base",
    contextWindow: 1000000,
    inputCostPer1M: 1.5,
    outputCostPer1M: 7.5,
    cachedInputCostPer1M: 0.075,
    cacheWrite: { from: "2027-01-12", multiplier: 1.25 },
    description: "Gemini 4 giá thấp với ngữ cảnh 1M token; từ 12/1/2027 việc ghi cache tính 1,25 lần giá đầu vào (xấp xỉ bằng cl100k_base)",
  },
  {
    id: "gemini-1-5-pro",
    legacy: true,
    name: "Gemini 1.5 Pro",
    provider: "Google",
    encoding: "cl100k_base",
    contextWindow: 2000000,
    inputCostPer1M: 1.25,
    outputCostPer1M: 5.0,
    description: "Cửa sổ ngữ cảnh khổng lồ 2 triệu tokens",
    isPopular: true,
  },
  {
    id: "gemini-1-5-flash",
    legacy: true,
    name: "Gemini 1.5 Flash",
    provider: "Google",
    encoding: "cl100k_base",
    contextWindow: 1000000,
    inputCostPer1M: 0.075,
    outputCostPer1M: 0.3,
    description: "Tốc độ phản hồi cực nhanh với chi phí thấp nhất",
    isPopular: true,
  },

  // DeepSeek
  {
    id: "deepseek-v3",
    legacy: true,
    name: "DeepSeek V3",
    provider: "DeepSeek",
    encoding: "cl100k_base",
    contextWindow: 64000,
    inputCostPer1M: 0.14,
    outputCostPer1M: 0.28,
    cachedInputCostPer1M: 0.014,
    description: "Mô hình mã nguồn mở hiệu năng cao với chi phí đột phá",
    isPopular: true,
  },
  {
    id: "deepseek-r1",
    legacy: true,
    name: "DeepSeek R1",
    provider: "DeepSeek",
    encoding: "cl100k_base",
    contextWindow: 64000,
    inputCostPer1M: 0.55,
    outputCostPer1M: 2.19,
    cachedInputCostPer1M: 0.14,
    description: "Mô hình suy luận chuỗi tư duy (Chain-of-Thought) mã nguồn mở",
    isPopular: true,
  },
  {
    id: "gemini-3-8-flash",
    priceSchedule: [{ from: "2027-01-01", inputCostPer1M: 1.5, outputCostPer1M: 7.5, cachedInputCostPer1M: 0.15 }],
    name: "Gemini 3.8 Flash",
    provider: "Google",
    encoding: "cl100k_base",
    contextWindow: 0,
    inputCostPer1M: 0.75,
    outputCostPer1M: 3.75,
    cachedInputCostPer1M: 0.075,
    description: "Giá đến hết 31/12/2026; từ 1/1/2027 giá gấp đôi (1,50 / 7,50 USD) (xấp xỉ bằng cl100k_base)",
  },
  {
    id: "gemini-3-1-pro-preview",
    name: "Gemini 3.1 Pro Preview",
    provider: "Google",
    encoding: "cl100k_base",
    contextWindow: 0,
    inputCostPer1M: 2,
    outputCostPer1M: 12,
    cachedInputCostPer1M: 0.2,
    longContext: { thresholdTokens: 200000, inputCostPer1M: 4, outputCostPer1M: 18, cachedInputCostPer1M: 0.4 },
    description: "Giá cao hơn khi prompt trên 200K token (xấp xỉ bằng cl100k_base)",
  },
  {
    id: "gemini-3-6-flash",
    name: "Gemini 3.6 Flash",
    provider: "Google",
    encoding: "cl100k_base",
    contextWindow: 0,
    priceSchedule: [{ from: "2027-01-01", inputCostPer1M: 1.5, outputCostPer1M: 7.5, cachedInputCostPer1M: 0.15 }],
    inputCostPer1M: 0.75,
    outputCostPer1M: 3.75,
    cachedInputCostPer1M: 0.075,
    description: "Giá đến hết 31/12/2026; từ 1/1/2027 giá gấp đôi (1,50 / 7,50 USD) (xấp xỉ bằng cl100k_base)",
  },
  {
    id: "gemini-helium",
    name: "Gemini Helium",
    provider: "Google",
    encoding: "cl100k_base",
    contextWindow: 0,
    inputCostPer1M: 1.5,
    outputCostPer1M: 7.5,
    cachedInputCostPer1M: 0.075,
    description: "Giá cache chỉ áp dụng cache ngầm (xấp xỉ bằng cl100k_base)",
  },
  {
    id: "gemini-2-5-flash-lite",
    name: "Gemini 2.5 Flash-Lite",
    provider: "Google",
    encoding: "cl100k_base",
    contextWindow: 0,
    inputCostPer1M: 0.1,
    outputCostPer1M: 0.4,
    cachedInputCostPer1M: 0.01,
    description: "Bản nhỏ, rẻ của Gemini 2.5; giá đầu vào âm thanh là 0,30 USD (xấp xỉ bằng cl100k_base)",
  },
  {
    id: "gemini-3-5-flash-lite",
    name: "Gemini 3.5 Flash-Lite",
    provider: "Google",
    encoding: "cl100k_base",
    contextWindow: 0,
    inputCostPer1M: 0.3,
    outputCostPer1M: 2.5,
    cachedInputCostPer1M: 0.03,
    description: "Bản nhỏ, rẻ của Gemini 3.5 (xấp xỉ bằng cl100k_base)",
  },
  {
    id: "deepseek-v4-pro",
    name: "DeepSeek V4 Pro",
    provider: "DeepSeek",
    encoding: "cl100k_base",
    contextWindow: 1000000,
    inputCostPer1M: 1.32,
    outputCostPer1M: 3.96,
    cachedInputCostPer1M: 0.044,
    description: "Giá giờ cao điểm (01-04h và 06-10h UTC, thứ Hai đến thứ Sáu); ngoài giờ đó giảm một nửa (xấp xỉ bằng cl100k_base)",
    isPopular: true,
  },
  {
    id: "deepseek-flash",
    name: "DeepSeek V4.1 Flash",
    provider: "DeepSeek",
    encoding: "cl100k_base",
    contextWindow: 1000000,
    inputCostPer1M: 0.3,
    outputCostPer1M: 1.2,
    cachedInputCostPer1M: 0.006,
    description: "Giá giờ cao điểm (01-04h và 06-10h UTC, thứ Hai đến thứ Sáu); ngoài giờ đó giảm một nửa (xấp xỉ bằng cl100k_base)",
  },
];

export interface VisualToken {
  id: number;
  index: number;
  text: string;
  bytes: number[];
  hex: string;
}

export interface TokenizeResult {
  tokens: number[];
  visualTokens: VisualToken[];
  tokenCount: number;
  charCount: number;
  wordCount: number;
  charsPerToken: number;
  encoding: SupportedEncoding;
  model: AIModelConfig;
  inputCost: number;
  outputCost: number;
  costPer1kRequests: number;
}

export interface TokenizerPreset {
  id: string;
  nameVi: string;
  nameEn: string;
  descriptionVi: string;
  descriptionEn: string;
  text: string;
}

export const TOKENIZER_PRESETS: TokenizerPreset[] = [
  {
    id: "system-prompt",
    nameVi: "System Prompt (AI Agent)",
    nameEn: "System Prompt (AI Agent)",
    descriptionVi: "Chỉ thị hệ thống cho AI lập trình kèm quy tắc nghiêm ngặt",
    descriptionEn: "System instructions for an AI coding assistant",
    text: `You are an expert agentic AI coding assistant. Follow these strict guidelines:
1. Always maintain 100% type safety with strict TypeScript.
2. Never execute destructive operations without explicit confirmation.
3. Optimize for readability, performance, and WCAG accessibility standards.
4. Keep responses concise, structured in GitHub-flavored Markdown.`,
  },
  {
    id: "vietnamese-diacritics",
    nameVi: "Văn bản Tiếng Việt có dấu",
    nameEn: "Vietnamese with Diacritics",
    descriptionVi: "Kiểm tra cách bộ mã hóa xử lý ký tự đa byte và dấu thanh Tiếng Việt",
    descriptionEn: "Test how tokenizers segment Vietnamese multi-byte diacritics",
    text: `Trí tuệ nhân tạo (AI) đang làm thay đổi toàn diện cách thức các kỹ sư phần mềm thiết kế và xây dựng ứng dụng. Các mô hình ngôn ngữ lớn (LLM) như GPT-4o, Claude 3.5 Sonnet và Gemini 1.5 Pro có khả năng hiểu ngữ cảnh sâu sắc, hỗ trợ gỡ lỗi và tự động hóa các tác vụ phức tạp một cách chuẩn xác.`,
  },
  {
    id: "react-code",
    nameVi: "Mã nguồn React / TypeScript",
    nameEn: "React / TypeScript Code",
    descriptionVi: "Đoạn component React với hooks, generic types và JSX",
    descriptionEn: "React component snippet with hooks, generics, and JSX",
    text: `import React, { useState, useCallback, useMemo } from "react";

interface CounterProps<T = number> {
  initialValue: T;
  onIncrement?: (val: T) => void;
}

export const Counter: React.FC<CounterProps> = ({ initialValue, onIncrement }) => {
  const [count, setCount] = useState<number>(Number(initialValue));
  
  const handleAdd = useCallback(() => {
    setCount((prev) => {
      const next = prev + 1;
      onIncrement?.(next);
      return next;
    });
  }, [onIncrement]);

  return (
    <div className="flex items-center gap-3 p-4 rounded-xl border">
      <span className="font-mono text-lg font-bold">{count}</span>
      <button onClick={handleAdd} className="btn-primary">Increment</button>
    </div>
  );
};`,
  },
  {
    id: "json-payload",
    nameVi: "JSON API Request Payload",
    nameEn: "JSON API Request Payload",
    descriptionVi: "Cấu trúc dữ liệu JSON gửi tới OpenAI Chat Completions API",
    descriptionEn: "OpenAI Chat Completions JSON request payload",
    text: `{
  "model": "gpt-4o",
  "messages": [
    {
      "role": "system",
      "content": "You are a database optimization expert specializing in PostgreSQL indexing."
    },
    {
      "role": "user",
      "content": "How do B-tree indexes differ from GIN and BRIN indexes in PostgreSQL?"
    }
  ],
  "temperature": 0.2,
  "max_tokens": 2048,
  "response_format": { "type": "json_object" }
}`,
  },
];

// Each vocabulary is a large table (o200k_base is ~2.5 MB gzipped), so it is code-split and only fetched when
// a model that needs it is selected. The lite entry point avoids bundling every vocabulary up front.
const RANK_LOADERS: Record<SupportedEncoding, () => Promise<TiktokenBPE>> = {
  o200k_base: () => import("js-tiktoken/ranks/o200k_base").then((m) => m.default),
  cl100k_base: () => import("js-tiktoken/ranks/cl100k_base").then((m) => m.default),
  p50k_base: () => import("js-tiktoken/ranks/p50k_base").then((m) => m.default),
  r50k_base: () => import("js-tiktoken/ranks/r50k_base").then((m) => m.default),
};

// Cache tokenizer instances (as promises, so concurrent callers share one download) to prevent re-instantiation lag
const encoderCache = new Map<SupportedEncoding, Promise<Tiktoken>>();

export function loadEncoder(encoding: SupportedEncoding): Promise<Tiktoken> {
  let pending = encoderCache.get(encoding);
  if (!pending) {
    pending = RANK_LOADERS[encoding]().then((ranks) => new Tiktoken(ranks));
    // A failed download must be retryable, so do not keep the rejected promise cached.
    pending.catch(() => encoderCache.delete(encoding));
    encoderCache.set(encoding, pending);
  }
  return pending;
}

// Convert byte array to hexadecimal string
export function bytesToHex(bytes: number[]): string {
  return bytes.map((b) => b.toString(16).padStart(2, "0").toUpperCase()).join(" ");
}

// Format cost to readable USD string (e.g. $0.0025 or $0.000045)
export function formatCost(cost: number): string {
  if (cost === 0) return "$0.00";
  if (cost < 0.0001) {
    return `$${cost.toFixed(6)}`;
  }
  if (cost < 0.01) {
    return `$${cost.toFixed(5)}`;
  }
  return `$${cost.toFixed(4)}`;
}

// Core tokenization and visual mapping function. `enc` comes from loadEncoder(); until it has loaded the
// result is the same as for empty text.
export function tokenizeText(
  text: string,
  model: AIModelConfig = AI_MODELS[0],
  enc?: Tiktoken
): TokenizeResult {
  const charCount = text.length;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  if (!text || !enc) {
    return {
      tokens: [],
      visualTokens: [],
      tokenCount: 0,
      charCount: 0,
      wordCount: 0,
      charsPerToken: 0,
      encoding: model.encoding,
      model,
      inputCost: 0,
      outputCost: 0,
      costPer1kRequests: 0,
    };
  }

  // No special and no disallowed tokens: "<|endoftext|>" typed by the user is counted as ordinary text instead of throwing.
  const tokens = enc.encode(text, [], []);
  const tokenCount = tokens.length;
  const charsPerToken = tokenCount > 0 ? Math.round((charCount / tokenCount) * 10) / 10 : 0;

  // Build visual tokens with byte mapping
  const visualTokens: VisualToken[] = [];
  const tiktokenInternal = enc as unknown as { textMap?: Map<number, Uint8Array> };
  const textMap = tiktokenInternal.textMap;
  const decoder = new TextDecoder("utf-8", { fatal: false });

  // Stream decoding allows multi-byte characters to reconstruct properly
  for (let i = 0; i < tokens.length; i++) {
    const id = tokens[i];
    const rawBytes = textMap?.get(id);
    const bytes: number[] = rawBytes ? Array.from(rawBytes) : [];
    const hex = bytesToHex(bytes);

    let decodedPiece = "";
    if (rawBytes) {
      decodedPiece = decoder.decode(rawBytes, { stream: i < tokens.length - 1 });
    } else {
      try {
        decodedPiece = enc.decode([id]);
      } catch {
        decodedPiece = "";
      }
    }

    visualTokens.push({
      id,
      index: i + 1,
      text: decodedPiece,
      bytes,
      hex,
    });
  }

  // Cost calculations: (tokens / 1,000,000) * pricePer1M
  const rates = ratesFor(model, tokenCount);
  const inputCost = (tokenCount / 1_000_000) * rates.inputCostPer1M;
  const outputCost = (tokenCount / 1_000_000) * rates.outputCostPer1M;
  const costPer1kRequests = inputCost * 1_000;

  return {
    tokens,
    visualTokens,
    tokenCount,
    charCount,
    wordCount,
    charsPerToken,
    encoding: model.encoding,
    model,
    inputCost,
    outputCost,
    costPer1kRequests,
  };
}

// 6 Alternating pastel background & text color classes for visual tokens
export const TOKEN_COLOR_PALETTES = [
  {
    bg: "bg-sky-500/15 dark:bg-sky-500/25",
    text: "text-sky-900 dark:text-sky-200",
    border: "border-sky-500/30",
    name: "Sky",
  },
  {
    bg: "bg-purple-500/15 dark:bg-purple-500/25",
    text: "text-purple-900 dark:text-purple-200",
    border: "border-purple-500/30",
    name: "Purple",
  },
  {
    bg: "bg-emerald-500/15 dark:bg-emerald-500/25",
    text: "text-emerald-900 dark:text-emerald-200",
    border: "border-emerald-500/30",
    name: "Emerald",
  },
  {
    bg: "bg-amber-500/15 dark:bg-amber-500/25",
    text: "text-amber-900 dark:text-amber-200",
    border: "border-amber-500/30",
    name: "Amber",
  },
  {
    bg: "bg-rose-500/15 dark:bg-rose-500/25",
    text: "text-rose-900 dark:text-rose-200",
    border: "border-rose-500/30",
    name: "Rose",
  },
  {
    bg: "bg-indigo-500/15 dark:bg-indigo-500/25",
    text: "text-indigo-900 dark:text-indigo-200",
    border: "border-indigo-500/30",
    name: "Indigo",
  },
];

export interface UsageScenario {
  inputTokens: number;
  outputTokens: number;
  requestsPerDay: number;
  /** Share (0-1) of the input that is served from the provider's prompt cache. */
  cachedShare: number;
  /** Share (0-1) of the input that is written to the cache. Only models with a published cache-write price use it. */
  cacheWriteShare?: number;
  /** The day to price for; defaults to now. */
  now?: Date;
}

export interface MonthlyEstimate {
  perRequest: number;
  perDay: number;
  perMonth: number;
}

export const DAYS_PER_MONTH = 30;

/**
 * Cost of a usage pattern for one model. Cached input is billed at the cached rate when the model has one,
 * otherwise the cache share is ignored (it would only lower the estimate without a published price).
 */
export function estimateUsageCost(model: AIModelConfig, scenario: UsageScenario): MonthlyEstimate {
  const nonNegative = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);
  const input = nonNegative(scenario.inputTokens);
  const output = nonNegative(scenario.outputTokens);
  const requests = nonNegative(scenario.requestsPerDay);
  const now = scenario.now ?? new Date();
  const rates = ratesFor(model, input, now);
  const cachedShare = rates.cachedInputCostPer1M !== undefined ? Math.min(1, Math.max(0, scenario.cachedShare || 0)) : 0;

  const cachedRate = rates.cachedInputCostPer1M ?? rates.inputCostPer1M;
  const writing = model.cacheWrite && now.toISOString().slice(0, 10) >= model.cacheWrite.from;
  const writeShare = writing ? Math.min(1 - cachedShare, Math.max(0, scenario.cacheWriteShare || 0)) : 0;
  const writeRate = rates.inputCostPer1M * (model.cacheWrite?.multiplier ?? 1);
  const plainShare = 1 - cachedShare - writeShare;
  const inputCost = (input * plainShare * rates.inputCostPer1M + input * cachedShare * cachedRate + input * writeShare * writeRate) / 1_000_000;
  const outputCost = (output * rates.outputCostPer1M) / 1_000_000;
  const perRequest = inputCost + outputCost;
  return { perRequest, perDay: perRequest * requests, perMonth: perRequest * requests * DAYS_PER_MONTH };
}
