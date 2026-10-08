/**
 * Append-only usage/cost logging.
 *
 * Every paid call records one row in `usage_log` (tokens + USD, tagged by stage,
 * provider, model, document and page). This is what `cost-report` summarises and
 * what the budget cap is checked against. Logging failures are warned, not
 * fatal — a dropped usage row must not abort a long batch job.
 */

import { supabase } from "./supabase";
import { claudeCost } from "./pricing";
import { log } from "./log";
import type { Stage } from "./types";

export interface UsageInput {
  stage: Stage;
  provider: string;
  model?: string | null;
  documentId?: string | null;
  pageId?: string | null;
  batchId?: string | null;
  inputTokens?: number;
  outputTokens?: number;
  cacheReadTokens?: number;
  cacheWriteTokens?: number;
  pages?: number;
  usd: number;
}

export async function recordUsage(u: UsageInput): Promise<void> {
  const { error } = await supabase()
    .from("usage_log")
    .insert({
      stage: u.stage,
      provider: u.provider,
      model: u.model ?? null,
      document_id: u.documentId ?? null,
      page_id: u.pageId ?? null,
      batch_id: u.batchId ?? null,
      input_tokens: u.inputTokens ?? 0,
      output_tokens: u.outputTokens ?? 0,
      cache_read_tokens: u.cacheReadTokens ?? 0,
      cache_write_tokens: u.cacheWriteTokens ?? 0,
      pages: u.pages ?? 0,
      usd: u.usd,
    });
  if (error) log.warn(`usage_log insert failed (${u.stage}): ${error.message}`);
}

/** Claude's `usage` block uses these field names across Messages and Batches. */
export interface ClaudeUsageBlock {
  input_tokens?: number | null;
  output_tokens?: number | null;
  cache_read_input_tokens?: number | null;
  cache_creation_input_tokens?: number | null;
}

/** Record a Claude call and return the USD it cost (so callers can tally spend). */
export async function recordClaudeUsage(args: {
  stage: Stage;
  model: string;
  usage: ClaudeUsageBlock;
  documentId?: string | null;
  pageId?: string | null;
  batchId?: string | null;
  batch: boolean;
}): Promise<number> {
  const usd = claudeCost({
    model: args.model,
    inputTokens: args.usage.input_tokens ?? 0,
    outputTokens: args.usage.output_tokens ?? 0,
    cacheReadTokens: args.usage.cache_read_input_tokens ?? 0,
    cacheWriteTokens: args.usage.cache_creation_input_tokens ?? 0,
    batch: args.batch,
  });
  await recordUsage({
    stage: args.stage,
    provider: "anthropic",
    model: args.model,
    documentId: args.documentId,
    pageId: args.pageId,
    batchId: args.batchId,
    inputTokens: args.usage.input_tokens ?? 0,
    outputTokens: args.usage.output_tokens ?? 0,
    cacheReadTokens: args.usage.cache_read_input_tokens ?? 0,
    cacheWriteTokens: args.usage.cache_creation_input_tokens ?? 0,
    pages: 1,
    usd,
  });
  return usd;
}
