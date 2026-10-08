/**
 * cost-report — cost projection + the daily spend summary.
 *
 *   bun run digitize:cost --estimate 1000     # project cost for N pages, per stage + per 1,000
 *   bun run digitize:cost [--days 30]         # actual spend from usage_log, by day and stage, + budget
 *
 * The projection is offline (no DB). The summary reads the aggregation views
 * (usage_daily / document_progress — see migration 0002) so it stays correct at
 * scale, plus the budget cap and pipeline progress.
 */

import { parseArgs } from "node:util";

import { runCli, intFlag } from "../lib/cli";
import { supabase } from "../lib/supabase";
import { estimatePipeline, formatEstimate } from "../lib/estimate";
import { remainingBudgetUsd, claudeSpendUsd } from "../lib/budget";
import { budgetUsd } from "../lib/config";
import { log } from "../lib/log";

const money = (n: number) => `$${n.toFixed(4)}`;

interface DailyRow {
  day: string;
  stage: string;
  provider: string;
  usd: number | string;
  tokens: number | string;
  pages: number | string;
}

async function summary(days: number) {
  const db = supabase();
  const cutoff = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);
  const { data, error } = await db
    .from("usage_daily")
    .select("day,stage,provider,usd,tokens,pages")
    .gte("day", cutoff)
    .order("day");
  if (error) throw new Error(`Could not read usage_daily: ${error.message}`);
  const rows = (data ?? []) as DailyRow[];

  const byDay = new Map<string, Map<string, { usd: number; tok: number; pages: number }>>();
  const byStage = new Map<string, { usd: number; tok: number; pages: number }>();
  let total = 0;
  for (const r of rows) {
    const usd = Number(r.usd);
    const tok = Number(r.tokens);
    const pages = Number(r.pages);
    total += usd;
    if (!byDay.has(r.day)) byDay.set(r.day, new Map());
    const d = byDay.get(r.day)!;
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
        console.log(
          `    ${stage.padEnd(16)}${v.pages.toLocaleString().padStart(8)} pg${v.tok.toLocaleString().padStart(14)} tok${money(v.usd).padStart(12)}`,
        );
      }
    }
    console.log(`\n  By stage (window):`);
    for (const [stage, v] of [...byStage.entries()].sort()) {
      console.log(
        `    ${stage.padEnd(16)}${v.pages.toLocaleString().padStart(8)} pg${v.tok.toLocaleString().padStart(14)} tok${money(v.usd).padStart(12)}`,
      );
    }
  }
  console.log(`\n  Total (window):   ${money(total)}`);

  const claude = await claudeSpendUsd();
  const remaining = await remainingBudgetUsd();
  console.log(
    `  Claude spend (all-time): ${money(claude)} / $${budgetUsd.toFixed(2)} cap  →  $${remaining.toFixed(2)} remaining`,
  );
}

interface ProgressRow {
  status: string;
  page_count: number | string;
  ocr_done: number | string;
  proofread_done: number | string;
  qa_done: number | string;
  needs_review: number | string;
  chunks: number | string;
  chunks_embedded: number | string;
}

async function progress() {
  const db = supabase();
  const { data, error } = await db
    .from("document_progress")
    .select(
      "status,page_count,ocr_done,proofread_done,qa_done,needs_review,chunks,chunks_embedded",
    );
  if (error) throw new Error(`Could not read document_progress: ${error.message}`);
  const rows = (data ?? []) as ProgressRow[];

  const byStatus = new Map<string, number>();
  const sum = { pages: 0, ocr: 0, proofread: 0, qa: 0, review: 0, chunks: 0, embedded: 0 };
  for (const r of rows) {
    byStatus.set(r.status, (byStatus.get(r.status) ?? 0) + 1);
    sum.pages += Number(r.page_count);
    sum.ocr += Number(r.ocr_done);
    sum.proofread += Number(r.proofread_done);
    sum.qa += Number(r.qa_done);
    sum.review += Number(r.needs_review);
    sum.chunks += Number(r.chunks);
    sum.embedded += Number(r.chunks_embedded);
  }
  const docTally =
    [...byStatus.entries()]
      .sort()
      .map(([k, v]) => `${k}:${v}`)
      .join("  ") || "(none)";

  console.log(`\nPipeline progress:`);
  console.log(`  documents  ${rows.length} total — ${docTally}`);
  console.log(
    `  pages      ${sum.pages.toLocaleString()} total · ${sum.ocr.toLocaleString()} OCR'd · ${sum.proofread.toLocaleString()} proofread · ${sum.qa.toLocaleString()} QA'd`,
  );
  console.log(
    `  chunks     ${sum.chunks.toLocaleString()} total, ${sum.embedded.toLocaleString()} embedded`,
  );
  console.log(
    `  review     ${sum.review.toLocaleString()} page(s) flagged for native-speaker review`,
  );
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
