/**
 * Pre-run cost estimator.
 *
 * A hard requirement: before any paid stage runs, it must print the estimated
 * token usage and USD per stage. This module is pure — it projects cost from a
 * page count and a handful of documented assumptions (all env-overridable), so
 * it works offline and is unit-testable.
 *
 * The assumptions are deliberately conservative (they lean toward over- rather
 * than under-estimating spend); tighten them against the 20-page pilot numbers.
 */

import { budgetUsd, embedding, models, thresholds, chunking } from "./config";
import { claudeCost, embeddingCost, ocrCost } from "./pricing";
import { proofreadSystemText, qaSystemText } from "./prompts";
import { estimateTokens } from "./tokens";

/** Minimum prefix size (tokens) for prompt caching to engage, per model. */
const CACHE_MIN: Record<string, number> = {
  "claude-haiku-4-5": 4096,
  "claude-sonnet-4-6": 2048,
  "claude-opus-4-8": 4096,
};

function num(name: string, fallback: number): number {
  const v = process.env[name];
  const n = v === undefined ? NaN : Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export interface EstimateAssumptions {
  /** Average OCR text tokens per page. */
  avgPageTokens: number;
  /** Proofread output tokens as a multiple of input page tokens. */
  proofreadOutputRatio: number;
  /** Fraction of pages escalated from the cheap to the strong proofread model. */
  escalationRate: number;
  /** Fraction of proofread pages routed to QA verification. */
  qaSampleRate: number;
  /** Extra tokens embedded due to chunk overlap, as a fraction of page tokens. */
  overlapRatio: number;
}

export function defaultAssumptions(): EstimateAssumptions {
  return {
    avgPageTokens: num("ESTIMATE_AVG_PAGE_TOKENS", 1200),
    proofreadOutputRatio: num("ESTIMATE_PROOFREAD_OUTPUT_RATIO", 1.05),
    escalationRate: num("ESTIMATE_ESCALATION_RATE", 0.15),
    qaSampleRate: thresholds.qaSampleRate,
    overlapRatio: Math.min(0.5, chunking.overlapTokens / Math.max(1, chunking.targetTokens)),
  };
}

export interface StageEstimate {
  stage: string;
  model: string;
  pages: number;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
  usd: number;
}

export interface PipelineEstimate {
  pages: number;
  assumptions: EstimateAssumptions;
  stages: StageEstimate[];
  totalUsd: number;
  claudeUsd: number;
  usdPer1000: number;
  budgetUsd: number;
}

/** Cost of proofreading `pages` with one model, accounting for the cached prefix. */
function proofreadStage(
  stage: string,
  model: string,
  pages: number,
  a: EstimateAssumptions,
  prefixTokens: number,
  batch: boolean,
): StageEstimate {
  const input = Math.round(pages * a.avgPageTokens);
  const output = Math.round(pages * a.avgPageTokens * a.proofreadOutputRatio);
  let cacheRead = 0;
  let cacheWrite = 0;
  let extraInput = 0;
  if (pages > 0) {
    if (prefixTokens >= (CACHE_MIN[model] ?? 4096)) {
      cacheWrite = prefixTokens; // written once
      cacheRead = prefixTokens * (pages - 1); // re-read for the rest
    } else {
      extraInput = prefixTokens * pages; // too small to cache; paid every page
    }
  }
  const usd = claudeCost({
    model,
    inputTokens: input + extraInput,
    outputTokens: output,
    cacheReadTokens: cacheRead,
    cacheWriteTokens: cacheWrite,
    batch,
  });
  return {
    stage,
    model,
    pages,
    inputTokens: input + extraInput,
    outputTokens: output,
    cacheReadTokens: cacheRead,
    cacheWriteTokens: cacheWrite,
    usd,
  };
}

export function estimatePipeline(
  pages: number,
  overrides: Partial<EstimateAssumptions> = {},
): PipelineEstimate {
  const a = { ...defaultAssumptions(), ...overrides };
  const proofreadPrefix = estimateTokens(proofreadSystemText());
  const qaPrefix = estimateTokens(qaSystemText());

  const haikuPages = Math.round(pages * (1 - a.escalationRate));
  const sonnetPages = pages - haikuPages;
  const qaPages = Math.round(pages * a.qaSampleRate);

  const stages: StageEstimate[] = [];

  // OCR — billed per page, not per token.
  stages.push({
    stage: "ocr",
    model: models.ocr,
    pages,
    inputTokens: 0,
    outputTokens: 0,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
    usd: ocrCost(pages),
  });

  // Proofread — Batch API (50% off), default model + escalation split.
  stages.push(proofreadStage("proofread", models.proofread, haikuPages, a, proofreadPrefix, true));
  if (sonnetPages > 0) {
    stages.push(
      proofreadStage(
        "proofread (escalated)",
        models.escalation,
        sonnetPages,
        a,
        proofreadPrefix,
        true,
      ),
    );
  }

  // QA — synchronous (not batched); input includes both OCR and proofread text.
  if (qaPages > 0) {
    const input = Math.round(qaPages * a.avgPageTokens * 2);
    const output = Math.round(qaPages * 150);
    const cacheWrite = qaPrefix >= (CACHE_MIN[models.qa] ?? 2048) ? qaPrefix : 0;
    const cacheRead = cacheWrite ? qaPrefix * (qaPages - 1) : 0;
    const extraInput = cacheWrite ? 0 : qaPrefix * qaPages;
    stages.push({
      stage: "qa",
      model: models.qa,
      pages: qaPages,
      inputTokens: input + extraInput,
      outputTokens: output,
      cacheReadTokens: cacheRead,
      cacheWriteTokens: cacheWrite,
      usd: claudeCost({
        model: models.qa,
        inputTokens: input + extraInput,
        outputTokens: output,
        cacheReadTokens: cacheRead,
        cacheWriteTokens: cacheWrite,
        batch: false,
      }),
    });
  }

  // Embedding — roughly the page text once, plus chunk-overlap duplication.
  const embedTokens = Math.round(pages * a.avgPageTokens * (1 + a.overlapRatio));
  stages.push({
    stage: "embed",
    model: embedding.model,
    pages,
    inputTokens: embedTokens,
    outputTokens: 0,
    cacheReadTokens: 0,
    cacheWriteTokens: 0,
    usd: embeddingCost(embedding.model, embedTokens),
  });

  const totalUsd = stages.reduce((a2, s) => a2 + s.usd, 0);
  const claudeUsd = stages
    .filter((s) => s.model.startsWith("claude-"))
    .reduce((a2, s) => a2 + s.usd, 0);

  return {
    pages,
    assumptions: a,
    stages,
    totalUsd,
    claudeUsd,
    usdPer1000: pages > 0 ? (totalUsd / pages) * 1000 : 0,
    budgetUsd,
  };
}

/** Render an estimate as a readable table for the terminal. */
export function formatEstimate(e: PipelineEstimate): string {
  const money = (n: number) => `$${n.toFixed(4)}`;
  const lines: string[] = [];
  lines.push(`Cost estimate for ${e.pages.toLocaleString()} page(s):`);
  lines.push("");
  lines.push(
    `  ${"stage".padEnd(22)}${"model".padEnd(20)}${"in".padStart(10)}${"out".padStart(9)}${"cacheR".padStart(10)}${"USD".padStart(12)}`,
  );
  for (const s of e.stages) {
    lines.push(
      `  ${s.stage.padEnd(22)}${s.model.padEnd(20)}${s.inputTokens.toLocaleString().padStart(10)}${s.outputTokens.toLocaleString().padStart(9)}${s.cacheReadTokens.toLocaleString().padStart(10)}${money(s.usd).padStart(12)}`,
    );
  }
  lines.push("");
  lines.push(`  Total:            ${money(e.totalUsd)}   (Claude: ${money(e.claudeUsd)})`);
  lines.push(`  Per 1,000 pages:  ${money(e.usdPer1000)}`);
  lines.push(`  Budget cap:       $${e.budgetUsd.toFixed(2)} (CLAUDE_BUDGET_USD)`);
  lines.push("");
  lines.push(
    `  Assumptions: ${e.assumptions.avgPageTokens} tokens/page, ${(e.assumptions.escalationRate * 100).toFixed(0)}% escalated to ${models.escalation}, ${(e.assumptions.qaSampleRate * 100).toFixed(0)}% QA-sampled. Override via ESTIMATE_* env vars.`,
  );
  return lines.join("\n");
}
