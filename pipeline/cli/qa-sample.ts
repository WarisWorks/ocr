/**
 * qa-sample — stage 4 of the pipeline.
 *
 * Routes a deterministic ~5% sample of proofread pages to the QA model (Sonnet)
 * for a second opinion, stores a score + issues, and flags low-scoring pages for
 * native-speaker review. The sample is seeded by page id, so a resumed run picks
 * the same pages and simply skips those already scored.
 *
 * Usage:
 *   bun run digitize:qa [--document <id>] [--rate 0.05] [--seed 1] [--limit N] [--dry-run]
 */

import { parseArgs } from "node:util";
import type Anthropic from "@anthropic-ai/sdk";

import { runCli, intFlag } from "../lib/cli";
import { supabase } from "../lib/supabase";
import { anthropic, extractJson } from "../lib/anthropic";
import { models, thresholds } from "../lib/config";
import { qaSystemBlocks, qaSystemText, qaUser, QA_SCHEMA } from "../lib/prompts";
import { estimateTokens } from "../lib/tokens";
import { claudeCost } from "../lib/pricing";
import { recordClaudeUsage } from "../lib/usage";
import { withinBudget } from "../lib/budget";
import { selectQaSample } from "../lib/resume";
import { log, fail, preview } from "../lib/log";
import type { PageRow } from "../lib/types";

interface QaResult {
  score: number;
  issues: string[];
  verdict: "accept" | "needs_review";
}

function estimatePageUsd(page: PageRow): number {
  const prefix = estimateTokens(qaSystemText());
  const input = estimateTokens(page.ocr_text ?? "") + estimateTokens(page.proofread_text ?? "");
  const cached = prefix >= 2048; // Sonnet cache minimum
  return claudeCost({
    model: models.qa,
    inputTokens: input + (cached ? 0 : prefix),
    outputTokens: 200,
    cacheWriteTokens: cached ? prefix : 0,
    batch: false,
  });
}

async function main() {
  const { values } = parseArgs({
    options: {
      document: { type: "string" },
      rate: { type: "string" },
      seed: { type: "string" },
      limit: { type: "string" },
      "dry-run": { type: "boolean" },
    },
  });

  const rate = values.rate ? Number(values.rate) : thresholds.qaSampleRate;
  const seed = intFlag(values.seed) ?? 1;
  const db = supabase();

  let q = db
    .from("pages")
    .select("*")
    .not("proofread_text", "is", null)
    .order("document_id")
    .order("page_number");
  if (values.document) q = q.eq("document_id", values.document);
  const { data, error } = await q;
  if (error) fail(`Could not load proofread pages: ${error.message}`);
  const proofread = (data ?? []) as PageRow[];

  const sample = selectQaSample(proofread, rate, seed);
  let todo = sample.filter((p) => p.qa_score === null);
  const limit = intFlag(values.limit);
  if (limit !== undefined) todo = todo.slice(0, limit);

  log.step(
    `QA sample: ${sample.length}/${proofread.length} page(s) at ${(rate * 100).toFixed(0)}% (${sample.length - todo.length} already scored, ${todo.length} to run)`,
  );
  if (todo.length === 0) {
    log.done("Nothing to QA.");
    return;
  }

  const estTotal = todo.reduce((a, p) => a + estimatePageUsd(p), 0);
  log.info(`Estimated QA cost: $${estTotal.toFixed(4)} (model ${models.qa}, synchronous)`);
  if (values["dry-run"]) {
    log.done("Dry run — no QA calls made.");
    return;
  }

  const client = anthropic();
  let scored = 0;
  let flagged = 0;

  for (const page of todo) {
    if (!(await withinBudget(estimatePageUsd(page)))) {
      log.warn(
        `Budget cap reached after ${scored} QA page(s); stopping. Raise CLAUDE_BUDGET_USD to continue.`,
      );
      break;
    }

    const message = await client.messages.create({
      model: models.qa,
      max_tokens: 1024,
      system: qaSystemBlocks(),
      messages: [{ role: "user", content: qaUser(page.ocr_text ?? "", page.proofread_text ?? "") }],
      output_config: { format: { type: "json_schema", schema: QA_SCHEMA } },
    } as Anthropic.Messages.MessageCreateParamsNonStreaming);

    await recordClaudeUsage({
      stage: "qa",
      model: models.qa,
      usage: message.usage,
      documentId: page.document_id,
      pageId: page.id,
      batch: false,
    });

    const parsed = extractJson<QaResult>(message.content);
    if (!parsed || typeof parsed.score !== "number") {
      log.warn(`  p.${page.page_number}: unparseable QA result; leaving unscored.`);
      continue;
    }

    const needsReview =
      parsed.verdict === "needs_review" || parsed.score < thresholds.qaReviewThreshold;
    await db
      .from("pages")
      .update({
        qa_model: models.qa,
        qa_score: parsed.score,
        qa_diff: { issues: parsed.issues ?? [], verdict: parsed.verdict },
        needs_review: needsReview || page.needs_review,
        review_status: needsReview ? "pending" : page.review_status,
        status: "qa",
      })
      .eq("id", page.id);

    scored += 1;
    if (needsReview) flagged += 1;
    log.info(
      `  p.${page.page_number}: score ${parsed.score.toFixed(2)} ${needsReview ? "→ REVIEW" : "ok"} ${preview(parsed.issues?.join("; ") ?? "")}`,
    );
  }

  // Advance fully-proofread documents to the qa stage.
  const docIds = [...new Set(todo.map((p) => p.document_id))];
  for (const id of docIds) {
    const { count } = await db
      .from("pages")
      .select("id", { count: "exact", head: true })
      .eq("document_id", id)
      .is("proofread_text", null)
      .not("status", "in", "(error,paused_budget)");
    if ((count ?? 0) === 0) {
      await db.from("documents").update({ status: "qa" }).eq("id", id).eq("status", "proofread");
    }
  }

  log.done(
    `QA complete: scored ${scored} page(s), flagged ${flagged} for review. Next: bun run digitize:embed`,
  );
}

runCli(main);
