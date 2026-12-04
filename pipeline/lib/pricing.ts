/**
 * Pricing tables and cost math for every paid stage.
 *
 * Prices are USD per 1,000,000 tokens unless noted. They are the public list
 * prices at time of writing; override any of them via the matching env var so a
 * price change (or a negotiated rate) doesn't require a code edit. All the cost
 * helpers are pure, which keeps the estimator and `cost-report` testable.
 */

function num(name: string, fallback: number): number {
  const v = process.env[name];
  const n = v === undefined ? NaN : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export interface ModelPrice {
  /** USD per 1M input tokens. */
  input: number;
  /** USD per 1M output tokens. */
  output: number;
}

/** Claude list prices (per 1M tokens). */
export const CLAUDE_PRICING: Record<string, ModelPrice> = {
  "claude-haiku-4-5": { input: 1.0, output: 5.0 },
  "claude-sonnet-4-6": { input: 3.0, output: 15.0 },
  "claude-opus-4-8": { input: 5.0, output: 25.0 },
};

/** Embedding list prices (per 1M tokens). */
export const EMBEDDING_PRICING: Record<string, number> = {
  // Local open models run in-process: no per-use cost.
  "Xenova/multilingual-e5-small": 0,
  "Xenova/multilingual-e5-base": 0,
  "Xenova/multilingual-e5-large": 0,
  "text-embedding-3-large": 0.13,
  "text-embedding-3-small": 0.02,
  "embed-multilingual-v3.0": 0.1,
  "voyage-3": 0.06,
  "mistral-embed": 0.1,
};

/** Cache write costs 1.25x input (5-minute TTL); cache read costs 0.1x. */
export const CACHE_WRITE_MULTIPLIER = 1.25;
export const CACHE_READ_MULTIPLIER = 0.1;

/** The Batch API applies a flat 50% discount to all token usage. */
export const BATCH_MULTIPLIER = 0.5;

export interface ClaudeUsage {
  model: string;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens?: number;
  cacheWriteTokens?: number;
  batch?: boolean;
}

/** USD cost of one Claude request (or batch request) from its token usage. */
export function claudeCost(u: ClaudeUsage): number {
  const price = CLAUDE_PRICING[u.model];
  if (!price) {
    throw new Error(`No price for Claude model "${u.model}" — add it to CLAUDE_PRICING.`);
  }
  const perInput = price.input / 1e6;
  const perOutput = price.output / 1e6;
  let usd =
    u.inputTokens * perInput +
    u.outputTokens * perOutput +
    (u.cacheReadTokens ?? 0) * perInput * CACHE_READ_MULTIPLIER +
    (u.cacheWriteTokens ?? 0) * perInput * CACHE_WRITE_MULTIPLIER;
  if (u.batch) usd *= BATCH_MULTIPLIER;
  return usd;
}

/** USD cost of embedding `tokens` with `model` (falls back to the configured model's price). */
export function embeddingCost(model: string, tokens: number): number {
  const per1m = EMBEDDING_PRICING[model] ?? EMBEDDING_PRICING["text-embedding-3-large"]!;
  return (tokens / 1e6) * per1m;
}

/** Mistral OCR is billed per page, not per token (default ≈ $1 / 1000 pages). */
export function ocrUsdPerPage(): number {
  return num("MISTRAL_OCR_USD_PER_1000", 1.0) / 1000;
}

export function ocrCost(pages: number): number {
  return pages * ocrUsdPerPage();
}
