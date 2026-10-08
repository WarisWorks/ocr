import { test, expect, describe } from "bun:test";
import {
  claudeCost,
  embeddingCost,
  ocrCost,
  CACHE_READ_MULTIPLIER,
  BATCH_MULTIPLIER,
} from "../lib/pricing";
import { estimatePipeline } from "../lib/estimate";

describe("claudeCost", () => {
  test("prices input and output per million tokens", () => {
    // Haiku 4.5: $1/M input, $5/M output.
    expect(
      claudeCost({ model: "claude-haiku-4-5", inputTokens: 1_000_000, outputTokens: 0 }),
    ).toBeCloseTo(1.0, 6);
    expect(
      claudeCost({ model: "claude-haiku-4-5", inputTokens: 0, outputTokens: 1_000_000 }),
    ).toBeCloseTo(5.0, 6);
  });

  test("batch applies a 50% discount", () => {
    const full = claudeCost({
      model: "claude-sonnet-4-6",
      inputTokens: 1_000_000,
      outputTokens: 0,
    });
    const batch = claudeCost({
      model: "claude-sonnet-4-6",
      inputTokens: 1_000_000,
      outputTokens: 0,
      batch: true,
    });
    expect(batch).toBeCloseTo(full * BATCH_MULTIPLIER, 6);
  });

  test("cache reads are a fraction of input price", () => {
    const cost = claudeCost({
      model: "claude-haiku-4-5",
      inputTokens: 0,
      outputTokens: 0,
      cacheReadTokens: 1_000_000,
    });
    expect(cost).toBeCloseTo(1.0 * CACHE_READ_MULTIPLIER, 6);
  });

  test("throws for an unknown model (no silent zero cost)", () => {
    expect(() => claudeCost({ model: "nope", inputTokens: 1, outputTokens: 1 })).toThrow();
  });
});

describe("embeddingCost / ocrCost", () => {
  test("embedding priced per million tokens", () => {
    expect(embeddingCost("text-embedding-3-large", 1_000_000)).toBeCloseTo(0.13, 6);
  });
  test("OCR priced per page (default $1 / 1000)", () => {
    expect(ocrCost(1000)).toBeCloseTo(1.0, 6);
    expect(ocrCost(20)).toBeCloseTo(0.02, 6);
  });
});

describe("estimatePipeline", () => {
  test("produces a positive total and a stable per-1000 figure", () => {
    const e = estimatePipeline(1000);
    expect(e.totalUsd).toBeGreaterThan(0);
    expect(e.claudeUsd).toBeGreaterThan(0);
    expect(e.claudeUsd).toBeLessThan(e.totalUsd); // OCR + embeddings are non-Claude
    // pages === 1000, so per-1000 equals the total.
    expect(e.usdPer1000).toBeCloseTo(e.totalUsd, 6);
  });

  test("scales linearly with page count", () => {
    const one = estimatePipeline(1000).usdPer1000;
    const ten = estimatePipeline(10_000).usdPer1000;
    expect(ten).toBeCloseTo(one, 2); // per-1000 cost is page-count independent
  });

  test("covers all stages", () => {
    const stages = estimatePipeline(1000).stages.map((s) => s.stage);
    expect(stages).toContain("ocr");
    expect(stages.some((s) => s.startsWith("proofread"))).toBe(true);
    expect(stages).toContain("qa");
    expect(stages).toContain("embed");
  });

  test("zero pages costs nothing", () => {
    const e = estimatePipeline(0);
    expect(e.totalUsd).toBe(0);
    expect(e.usdPer1000).toBe(0);
  });
});
