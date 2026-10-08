/**
 * proofread — stage 3 of the pipeline (Claude via the Anthropic Batch API).
 *
 * Each pending page becomes one batch request: the cheap default model
 * (Haiku) by default, escalated to the stronger model (Sonnet) when the page's
 * heuristic OCR confidence is below PROOFREAD_CONFIDENCE_THRESHOLD. The system
 * prompt + Uyghur glossary are a cached prefix; output is constrained to
 * {text, uncertain_spans[], notes} via structured outputs.
 *
 * Cost safety: before submitting, the batch cost is estimated and checked
 * against CLAUDE_BUDGET_USD; if it would exceed the cap, nothing is submitted and
 * the pages are marked paused_budget.
 *
 * Resumable: submitting marks pages `proofreading` with their batch id. A later
 * run (or --wait) polls the batch and writes results back, keyed by page id.
 *
 * Usage:
 *   bun run digitize:proofread --batch [--document <id>] [--limit N] [--wait] [--poll-only] [--dry-run]
 */

import { parseArgs } from "node:util";
import type Anthropic from "@anthropic-ai/sdk";

import { runCli, intFlag } from "../lib/cli";
import { supabase } from "../lib/supabase";
import { anthropic, extractJson } from "../lib/anthropic";
import { models, thresholds } from "../lib/config";
import {
  proofreadSystemBlocks,
  proofreadSystemText,
  proofreadUser,
  PROOFREAD_SCHEMA,
} from "../lib/prompts";
import { estimateTokens } from "../lib/tokens";
import { claudeCost } from "../lib/pricing";
import { recordClaudeUsage } from "../lib/usage";
import { withinBudget, markPausedBudget } from "../lib/budget";
import { pagesPendingProofread } from "../lib/resume";
import { log, fail, preview } from "../lib/log";
import type { PageRow, UncertainSpan } from "../lib/types";

const MAX_OUTPUT_TOKENS = Number(process.env.PROOFREAD_MAX_TOKENS ?? 8000);
const CACHE_MIN: Record<string, number> = {
  "claude-haiku-4-5": 4096,
  "claude-sonnet-4-6": 2048,
};

interface ProofreadResult {
  text: string;
  uncertain_spans: UncertainSpan[];
  notes: string;
}

/** Choose the proofread model for a page from its OCR confidence. */
function modelFor(page: PageRow): string {
  if (page.ocr_confidence !== null && page.ocr_confidence < thresholds.proofreadConfidence) {
    return models.escalation;
  }
  return models.proofread;
}

/** Rough USD estimate for proofreading these pages as a batch (for the budget check). */
function estimateBatchUsd(pages: PageRow[]): number {
  const prefix = estimateTokens(proofreadSystemText());
  let usd = 0;
  for (const page of pages) {
    const model = modelFor(page);
    const pageTokens = estimateTokens(page.ocr_text ?? "");
    const cached = prefix >= (CACHE_MIN[model] ?? 4096);
    usd += claudeCost({
      model,
      inputTokens: pageTokens + (cached ? 0 : prefix),
      outputTokens: Math.round(pageTokens * 1.05),
      cacheWriteTokens: cached ? prefix : 0,
      batch: true,
    });
  }
  return usd;
}

function buildRequest(
  page: PageRow,
  language: string,
): Anthropic.Messages.Batches.BatchCreateParams.Request {
  const model = modelFor(page);
  return {
    custom_id: page.id,
    params: {
      model,
      max_tokens: MAX_OUTPUT_TOKENS,
      system: proofreadSystemBlocks(),
      messages: [{ role: "user", content: proofreadUser(page.ocr_text ?? "", language) }],
      // Structured outputs: force the {text, uncertain_spans, notes} shape.
      output_config: { format: { type: "json_schema", schema: PROOFREAD_SCHEMA } },
    } as Anthropic.Messages.MessageCreateParamsNonStreaming,
  };
}

/** Ingest a finished batch: write proofread text per page, record usage. */
async function ingestBatch(batchId: string): Promise<number> {
  const db = supabase();
  const client = anthropic();
  let written = 0;

  for await (const entry of await client.messages.batches.results(batchId)) {
    const pageId = entry.custom_id;
    if (entry.result.type !== "succeeded") {
      // expired/canceled are transient → revert to OCR so a later run retries.
      // errored is usually a request-level problem → mark error, don't loop.
      const retriable = entry.result.type === "expired" || entry.result.type === "canceled";
      await db
        .from("pages")
        .update({ status: retriable ? "ocr" : "error", proofread_batch_id: null })
        .eq("id", pageId);
      log.warn(`  page ${pageId}: ${entry.result.type}${retriable ? " (will retry)" : ""}`);
      continue;
    }

    const message = entry.result.message;
    const parsed = extractJson<ProofreadResult>(message.content);
    if (!parsed || typeof parsed.text !== "string") {
      await db.from("pages").update({ status: "ocr", proofread_batch_id: null }).eq("id", pageId);
      log.warn(`  page ${pageId}: unparseable result; will retry`);
      continue;
    }

    const uncertain = Array.isArray(parsed.uncertain_spans) ? parsed.uncertain_spans : [];
    await db
      .from("pages")
      .update({
        proofread_text: parsed.text,
        proofread_model: message.model,
        proofread_uncertain: uncertain,
        proofread_notes: parsed.notes ?? "",
        needs_review: uncertain.length > 0,
        review_status: uncertain.length > 0 ? "pending" : "none",
        status: "proofread",
      })
      .eq("id", pageId);

    await recordClaudeUsage({
      stage: "proofread",
      model: message.model,
      usage: message.usage,
      pageId,
      batchId,
      batch: true,
    });
    written += 1;
    log.info(
      `  page ${pageId}: ${preview(parsed.text)}${uncertain.length ? ` [${uncertain.length} uncertain]` : ""}`,
    );
  }

  // Advance any document that is now fully proofread.
  await advanceProofreadDocuments();
  return written;
}

async function advanceProofreadDocuments() {
  const db = supabase();
  const { data: docs } = await db
    .from("documents")
    .select("id,status")
    .in("status", ["ocr", "ingested"]);
  for (const doc of docs ?? []) {
    const { count: pending } = await db
      .from("pages")
      .select("id", { count: "exact", head: true })
      .eq("document_id", doc.id)
      .is("proofread_text", null)
      .not("status", "in", "(error,paused_budget)");
    if ((pending ?? 0) === 0) {
      await db.from("documents").update({ status: "proofread" }).eq("id", doc.id);
    }
  }
}

/** Poll in-flight batches; ingest any that have ended. Returns # still running. */
async function pollInFlight(onlyDoc?: string): Promise<number> {
  const db = supabase();
  const client = anthropic();
  let q = db
    .from("pages")
    .select("proofread_batch_id")
    .eq("status", "proofreading")
    .not("proofread_batch_id", "is", null);
  if (onlyDoc) q = q.eq("document_id", onlyDoc);
  const { data } = await q;
  const batchIds = [...new Set((data ?? []).map((r) => r.proofread_batch_id as string))];
  if (batchIds.length === 0) return 0;

  let running = 0;
  for (const id of batchIds) {
    const batch = await client.messages.batches.retrieve(id);
    if (batch.processing_status === "ended") {
      log.step(`Ingesting finished batch ${id}`);
      const n = await ingestBatch(id);
      log.done(`  wrote ${n} page(s) from ${id}`);
    } else {
      running += 1;
      log.info(`Batch ${id} status: ${batch.processing_status}`);
    }
  }
  return running;
}

async function waitForBatch(batchId: string) {
  const client = anthropic();
  const maxMs = Number(process.env.PROOFREAD_WAIT_MS ?? 20 * 60_000);
  const started = Date.now();
  let delay = 15_000;
  while (Date.now() - started < maxMs) {
    const batch = await client.messages.batches.retrieve(batchId);
    if (batch.processing_status === "ended") {
      await ingestBatch(batchId);
      return true;
    }
    log.info(
      `  batch ${batchId}: ${batch.processing_status} (${batch.request_counts.processing} processing)…`,
    );
    await new Promise((r) => setTimeout(r, delay));
    delay = Math.min(60_000, Math.round(delay * 1.5));
  }
  log.warn(
    `Batch ${batchId} not finished within the wait window; re-run digitize:proofread to collect it.`,
  );
  return false;
}

async function main() {
  const { values } = parseArgs({
    options: {
      batch: { type: "boolean" }, // accepted for symmetry with the task's `--batch`
      document: { type: "string" },
      limit: { type: "string" },
      wait: { type: "boolean" },
      "poll-only": { type: "boolean" },
      "dry-run": { type: "boolean" },
    },
  });

  // 1. Always collect any batches already in flight.
  const stillRunning = await pollInFlight(values.document);
  if (stillRunning > 0) {
    log.info(
      `${stillRunning} batch(es) still processing. Re-run later (or use --wait) to collect them.`,
    );
  }
  if (values["poll-only"]) {
    log.done("Poll-only: done.");
    return;
  }

  // 2. Select pages ready to proofread.
  const db = supabase();
  let pq = db.from("pages").select("*").order("document_id").order("page_number");
  if (values.document) pq = pq.eq("document_id", values.document);
  const { data: allPages, error } = await pq;
  if (error) fail(`Could not load pages: ${error.message}`);
  let pending = pagesPendingProofread((allPages ?? []) as PageRow[]);
  const limit = intFlag(values.limit);
  if (limit !== undefined) pending = pending.slice(0, limit);

  if (pending.length === 0) {
    log.done("No pages pending proofreading.");
    return;
  }

  // 3. Estimate + budget check (hard cap).
  const estUsd = estimateBatchUsd(pending);
  log.step(
    `Proofread: ${pending.length} page(s), estimated $${estUsd.toFixed(4)} (batch, before caching gains)`,
  );
  if (values["dry-run"]) {
    log.done("Dry run — no batch submitted.");
    return;
  }
  if (!(await withinBudget(estUsd))) {
    await markPausedBudget(pending.map((p) => p.id));
    log.warn(
      `Marked ${pending.length} page(s) paused_budget. Raise CLAUDE_BUDGET_USD and re-run to resume.`,
    );
    return;
  }

  // 4. Submit one batch for all pending pages (each request uses its doc's language).
  const docIds = [...new Set(pending.map((p) => p.document_id))];
  const { data: docs } = await db.from("documents").select("id,language").in("id", docIds);
  const langById = new Map(
    (docs ?? []).map((d) => [d.id as string, (d.language as string) ?? "ug"]),
  );
  const requests = pending.map((p) => buildRequest(p, langById.get(p.document_id) ?? "ug"));
  const client = anthropic();
  const batch = await client.messages.batches.create({ requests });
  log.done(`Submitted batch ${batch.id} with ${requests.length} request(s).`);

  await db
    .from("pages")
    .update({ status: "proofreading", proofread_batch_id: batch.id })
    .in(
      "id",
      pending.map((p) => p.id),
    );

  if (values.wait) {
    log.step(`Waiting for batch ${batch.id}…`);
    await waitForBatch(batch.id);
  } else {
    log.info(`Re-run 'digitize:proofread --poll-only' to collect results when the batch ends.`);
  }
}

runCli(main);
