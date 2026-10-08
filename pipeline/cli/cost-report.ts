/**
 * cost-report — cost projection + the daily spend summary.
 *
 *   bun run digitize:cost --estimate 1000     # project cost for N pages, per stage + per 1,000
 *   bun run digitize:cost [--days 30]         # actual spend from usage_log, by day and stage, + budget
 *
 * The projection is offline (no DB). The summary reads usage_log and the budget
 * cap, and shows pipeline progress at a glance.
 */

import { parseArgs } from "node:util";

import { runCli, intFlag } from "../lib/cli";
import { supabase } from "../lib/supabase";
import { estimatePipeline, formatEstimate } from "../lib/estimate";
import { remainingBudgetUsd, claudeSpendUsd } from "../lib/budget";
import { budgetUsd } from "../lib/config";
import { log } from "../lib/log";

const money = (n: number) => `$${n.toFixed(4)}`;

interface UsageRowLite {
  stage: string;
  provider: string;
  usd: number | string;
  input_tokens: number | string;
  output_tokens: number | string;
  pages: number | string;
  created_at: string;
}

async function summary(days: number) {
  const db = supabase();
  const cutoff = new Date(Date.now() - days * 86_400_000).toISOString();
  const { data, error } = await db
    .from("usage_log")
    .select("stage,provider,usd,input_tokens,output_tokens,pages,created_at")
    .gte("created_at", cutoff)
    .order("created_at");
  if (error) throw new Error(`Could not read usage_log: ${error.message}`);
  const rows = (data ?? []) as UsageRowLite[];

  // Daily × stage aggregation.
  const byDay = new Map<string, Map<string, { usd: number; tok: number; pages: number }>>();
  const byStage = new Map<string, { usd: number; tok: number; pages: number }>();
  let total = 0;
  for (const r of rows) {
    const day = r.created_at.slice(0, 10);
    const usd = Number(r.usd);
    const tok = Number(r.input_tokens) + Number(r.output_tokens);
    const pages = Number(r.pages);
    total += usd;
    if (!byDay.has(day)) byDay.set(day, new Map());
    const d = byDay.get(day)!;
    const cur = d.get(r.stage) ?? { usd: 0, tok: 0, pages: 0 };
    d.set(r.stage, { usd: cur.usd + usd, tok: cur.tok + tok, pages: cur.pages + pages });
    const s = byStage.get(r.stage) ?? { usd: 0, tok: 0, pages: 0 };
    byStage.set(r.stage, { usd: s.usd + usd, tok: s.tok + tok, pages: s.pages + pages });
  }

  console.log(`\nSpend over the last ${days} day(s):\n`);
  if (byDay.size === 0) {
    console.log("  (no usage recorded yet)");
  } else {
    for (const [day, stages] of [...byDay.entries()].sort()) {
      console.log(`  ${day}`);
      for (const [stage, v] of [...stages.entries()].sort()) {
        console.log(`    ${stage.padEnd(16)}${v.pages.toLocaleString().padStart(8)} pg${v.tok.toLocaleString().padStart(14)} tok${money(v.usd).padStart(12)}`);
      }
    }
  }

  console.log(`\n  By stage (total):`);
  for (const [stage, v] of [...byStage.entries()].sort()) {
    console.log(`    ${stage.padEnd(16)}${v.pages.toLocaleString().padStart(8)} pg${v.tok.toLocaleString().padStart(14)} tok${money(v.usd).padStart(12)}`);
  }
  console.log(`\n  Total (window):   ${money(total)}`);

  const claude = await claudeSpendUsd();
  const remaining = await remainingBudgetUsd();
  console.log(`  Claude spend (all-time): ${money(claude)} / $${budgetUsd.toFixed(2)} cap  →  $${remaining.toFixed(2)} remaining`);
}

async function progress() {
  const db = supabase();
  const { data: docs } = await db.from("documents").select("status");
  const { data: pages } = await db.from("pages").select("status,needs_review");
  const { count: chunkTotal } = await db.from("chunks").select("id", { count: "exact", head: true });
  const { count: chunkPending } = await db
    .from("chunks")
    .select("id", { count: "exact", head: true })
    .is("embedding", null);

  const tally = (rows: { status: string }[] | null) => {
    const m = new Map<string, number>();
    for (const r of rows ?? []) m.set(r.status, (m.get(r.status) ?? 0) + 1);
    return [...m.entries()].sort().map(([k, v]) => `${k}:${v}`).join("  ");
  };
  const review = (pages ?? []).filter((p) => (p as { needs_review: boolean }).needs_review).length;

  console.log(`\nPipeline progress:`);
  console.log(`  documents  ${tally(docs as { status: string }[]) || "(none)"}`);
  console.log(`  pages      ${tally(pages as { status: string }[]) || "(none)"}`);
  console.log(`  chunks     ${(chunkTotal ?? 0).toLocaleString()} total, ${(chunkPending ?? 0).toLocaleString()} unembedded`);
  console.log(`  review     ${review} page(s) flagged for native-speaker review`);
}

async function main() {
  const { values } = parseArgs({
    options: {
      estimate: { type: "string" },
      days: { type: "string" },
    },
  });

  if (values.estimate !== undefined) {
    const pages = intFlag(values.estimate) ?? 1000;
    console.log(formatEstimate(estimatePipeline(pages)));
    return;
  }

  await progress();
  await summary(intFlag(values.days) ?? 30);
  log.done("");
}

runCli(main);
