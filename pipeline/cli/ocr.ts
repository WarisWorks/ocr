/**
 * ocr — stage 2 of the pipeline.
 *
 * Runs Mistral OCR over pages that don't have text yet and stores the Markdown
 * plus a heuristic Uyghur confidence per page. Resumable: only pending pages are
 * processed, so re-running continues where it stopped.
 *
 * Usage:
 *   bun run digitize:ocr [--document <id>] [--limit N] [--dry-run]
 *
 *   --document   restrict to one document (default: every document with pending pages)
 *   --limit      stop after N pages this run (e.g. --limit 20 for the pilot)
 */

import { extname } from "node:path";
import { parseArgs } from "node:util";

import { runCli, intFlag } from "../lib/cli";
import { supabase } from "../lib/supabase";
import { downloadOriginal } from "../lib/storage";
import { ocrImage, ocrPdfPages, heuristicConfidence } from "../lib/ocr";
import { ocrCost } from "../lib/pricing";
import { recordUsage } from "../lib/usage";
import { pagesPendingOcr } from "../lib/resume";
import { estimatePipeline, formatEstimate } from "../lib/estimate";
import { models } from "../lib/config";
import { log, fail, preview } from "../lib/log";
import type { DocumentRow, PageRow } from "../lib/types";

const OCR_PAGE_BATCH = Number(process.env.OCR_PAGE_BATCH ?? 50);

function imageContentType(path: string): string {
  const ext = extname(path).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".tif" || ext === ".tiff") return "image/tiff";
  if (ext === ".bmp") return "image/bmp";
  if (ext === ".gif") return "image/gif";
  return "image/jpeg";
}

async function pendingDocumentIds(only?: string): Promise<string[]> {
  if (only) return [only];
  const { data, error } = await supabase()
    .from("pages")
    .select("document_id")
    .is("ocr_text", null)
    .neq("status", "error");
  if (error) fail(`Could not list pending pages: ${error.message}`);
  return [...new Set((data ?? []).map((r) => r.document_id as string))];
}

async function writePage(pageId: string, text: string, language: string) {
  const confidence = heuristicConfidence(text, language);
  const { error } = await supabase()
    .from("pages")
    .update({ ocr_text: text, ocr_confidence: confidence, ocr_engine: models.ocr, status: "ocr" })
    .eq("id", pageId);
  if (error) log.warn(`Could not update page ${pageId}: ${error.message}`);
}

async function processDocument(docId: string, remaining: () => number): Promise<number> {
  const db = supabase();
  const { data: doc } = await db
    .from("documents")
    .select("*")
    .eq("id", docId)
    .single<DocumentRow>();
  if (!doc) {
    log.warn(`Document ${docId} not found; skipping.`);
    return 0;
  }

  const { data: allPages } = await db
    .from("pages")
    .select("*")
    .eq("document_id", docId)
    .order("page_number");
  const pages = (allPages ?? []) as PageRow[];
  let pending = pagesPendingOcr(pages);
  if (remaining() < pending.length) pending = pending.slice(0, Math.max(0, remaining()));
  if (pending.length === 0) return 0;

  log.step(`OCR "${doc.title ?? doc.id}" — ${pending.length} page(s) pending`);
  let processed = 0;

  const isPdf = !!doc.storage_path && extname(doc.storage_path).toLowerCase() === ".pdf";

  if (isPdf) {
    const pdf = await downloadOriginal(doc.storage_path!);
    for (let i = 0; i < pending.length; i += OCR_PAGE_BATCH) {
      const batch = pending.slice(i, i + OCR_PAGE_BATCH);
      const numbers = batch.map((p) => p.page_number);
      const result = await ocrPdfPages(pdf, numbers);
      for (const page of batch) {
        const text = result.get(page.page_number) ?? "";
        await writePage(page.id, text, doc.language);
        log.info(`  p.${page.page_number}: ${preview(text)}`);
      }
      await recordUsage({
        stage: "ocr",
        provider: "mistral",
        model: models.ocr,
        documentId: docId,
        pages: batch.length,
        usd: ocrCost(batch.length),
      });
      processed += batch.length;
    }
  } else {
    for (const page of pending) {
      if (!page.storage_path) {
        log.warn(`  p.${page.page_number}: no stored image; skipping.`);
        continue;
      }
      const bytes = await downloadOriginal(page.storage_path);
      const text = await ocrImage(bytes, imageContentType(page.storage_path));
      await writePage(page.id, text, doc.language);
      await recordUsage({
        stage: "ocr",
        provider: "mistral",
        model: models.ocr,
        documentId: docId,
        pageId: page.id,
        pages: 1,
        usd: ocrCost(1),
      });
      log.info(`  p.${page.page_number}: ${preview(text)}`);
      processed += 1;
    }
  }

  // Advance document status once every page has OCR text.
  const stillPending = pagesPendingOcr(pages).length - processed;
  if (stillPending <= 0 && doc.status === "ingested") {
    await db.from("documents").update({ status: "ocr" }).eq("id", docId);
  }
  return processed;
}

async function main() {
  const { values } = parseArgs({
    options: {
      document: { type: "string" },
      limit: { type: "string" },
      "dry-run": { type: "boolean" },
    },
  });

  const docIds = await pendingDocumentIds(values.document);
  if (docIds.length === 0) {
    log.done("No pages pending OCR.");
    return;
  }

  // Count pending pages for the pre-run estimate.
  const { count } = await supabase()
    .from("pages")
    .select("id", { count: "exact", head: true })
    .is("ocr_text", null)
    .neq("status", "error")
    .in("document_id", docIds);
  const pendingCount = count ?? 0;
  log.info(`${pendingCount} page(s) pending OCR across ${docIds.length} document(s).`);
  console.log(formatEstimate(estimatePipeline(pendingCount)));

  if (values["dry-run"]) {
    log.done("Dry run — no OCR calls made.");
    return;
  }

  const limit = intFlag(values.limit);
  let done = 0;
  const remaining = () => (limit === undefined ? Number.MAX_SAFE_INTEGER : limit - done);

  for (const id of docIds) {
    if (remaining() <= 0) break;
    done += await processDocument(id, remaining);
  }
  log.done(`OCR complete for this run: ${done} page(s). Next: bun run digitize:proofread --batch`);
}

runCli(main);
