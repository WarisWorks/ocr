/**
 * Budget enforcement for Claude spend.
 *
 * `CLAUDE_BUDGET_USD` is a hard ceiling. Before a stage submits a batch (or a
 * synchronous call) it checks projected spend against the remaining budget; when
 * the ceiling is reached the stage stops and marks the affected rows
 * `paused_budget` instead of spending past it. Re-running after raising the cap
 * resumes those rows.
 */

import { budgetUsd } from "./config";
import { supabase } from "./supabase";
import { log } from "./log";

/** Total Claude (anthropic) spend recorded so far, in USD. */
export async function claudeSpendUsd(): Promise<number> {
  const { data, error } = await supabase().rpc("pipeline_claude_spend");
  if (error) throw new Error(`Could not read Claude spend: ${error.message}`);
  return Number(data ?? 0);
}

export async function remainingBudgetUsd(): Promise<number> {
  return budgetUsd - (await claudeSpendUsd());
}

/**
 * True if spending `addUsd` more would stay within budget. Logs the decision so
 * a paused run is explained in the job output.
 */
export async function withinBudget(addUsd: number): Promise<boolean> {
  const spent = await claudeSpendUsd();
  const ok = spent + addUsd <= budgetUsd;
  if (!ok) {
    log.warn(
      `Budget cap reached: spent $${spent.toFixed(2)} + estimated $${addUsd.toFixed(2)} would exceed CLAUDE_BUDGET_USD=$${budgetUsd.toFixed(2)}.`,
    );
  }
  return ok;
}

/** Mark pages (and their document) as paused due to the budget cap. */
export async function markPausedBudget(pageIds: string[], documentId?: string): Promise<void> {
  if (pageIds.length > 0) {
    await supabase().from("pages").update({ status: "paused_budget" }).in("id", pageIds);
  }
  if (documentId) {
    await supabase().from("documents").update({ status: "paused_budget" }).eq("id", documentId);
  }
}
