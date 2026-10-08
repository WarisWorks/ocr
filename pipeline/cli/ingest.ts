/**
 * ingest — stage 1 of the pipeline.
 *
 * Uploads a PDF or a set of page images to Supabase Storage and creates the
 * `documents` + `pages` rows (one page row per page, status `ingested`).
 *
 * Idempotent: a document is keyed by the sha256 checksum of its source, so
 * re-ingesting the same file is a no-op that reports the existing document.
 *
 * Usage:
 *   bun run digitize:ingest <file.pdf | image... | dir> [--title T] [--author A] [--year Y] [--language ug] [--dry-run]
 *
 * Examples:
 *   bun run digitize:ingest book.pdf --title "Diwan" --author "Nawai" --year 1990
 *   bun run digitize:ingest scans/            # a directory of page images = one document
 */

import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { basename, extname, join } from "node:path";
import { parseArgs } from "node:util";
import { PDFDocument } from "pdf-lib";

import { runCli, intFlag } from "../lib/cli";
import { ensureBucket, uploadOriginal } from "../lib/storage";
import { supabase } from "../lib/supabase";
import { estimatePipeline, formatEstimate } from "../lib/estimate";
import { log, fail } from "../lib/log";
import type { DocumentRow } from "../lib/types";

const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".tif", ".tiff", ".bmp", ".gif"]);

function contentType(file: string): string {
  const ext = extname(file).toLowerCase();
  if (ext === ".pdf") return "application/pdf";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".tif" || ext === ".tiff") return "image/tiff";
  if (ext === ".bmp") return "image/bmp";
  if (ext === ".gif") return "image/gif";
  return "application/octet-stream";
}

function sha256(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

/** Expand a directory into its sorted image files; pass files through as-is. */
function collectInputs(paths: string[]): string[] {
  const files: string[] = [];
  for (const p of paths) {
    const st = statSync(p);
    if (st.isDirectory()) {
      const entries = readdirSync(p)
        .filter((f) => IMAGE_EXT.has(extname(f).toLowerCase()))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      for (const f of entries) files.push(join(p, f));
    } else {
      files.push(p);
    }
  }
  return files;
}

interface IngestPlan {
  kind: "pdf" | "images";
  /** Original files to upload (PDF: one; images: one per page). */
  files: string[];
  pageCount: number;
  checksum: string;
}

async function planIngest(inputs: string[]): Promise<IngestPlan> {
  const files = collectInputs(inputs);
  if (files.length === 0) fail("No input files found.");

  const pdfs = files.filter((f) => extname(f).toLowerCase() === ".pdf");
  if (pdfs.length === 1 && files.length === 1) {
    const bytes = new Uint8Array(readFileSync(pdfs[0]!));
    let pageCount: number;
    try {
      pageCount = (await PDFDocument.load(bytes, { updateMetadata: false })).getPageCount();
    } catch (e) {
      return fail(`Could not read PDF page count: ${e instanceof Error ? e.message : e}`);
    }
    return { kind: "pdf", files: pdfs, pageCount, checksum: sha256(bytes) };
  }
  if (pdfs.length > 0) {
    fail(
      "Mix of PDF and images, or multiple PDFs. Ingest one PDF, or a set of page images, at a time.",
    );
  }

  // Image set → one multi-page document. Checksum is stable across runs: the
  // hash of each file's own hash, in page order.
  const perFile = files.map((f) => sha256(new Uint8Array(readFileSync(f))));
  const checksum = sha256(new TextEncoder().encode(perFile.join(":")));
  return { kind: "images", files, pageCount: files.length, checksum };
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      title: { type: "string" },
      author: { type: "string" },
      year: { type: "string" },
      language: { type: "string" },
      "dry-run": { type: "boolean" },
    },
  });

  if (positionals.length === 0) {
    fail(
      "Usage: digitize:ingest <file.pdf | image... | dir> [--title] [--author] [--year] [--language] [--dry-run]",
    );
  }

  const plan = await planIngest(positionals);
  const language = values.language ?? "ug";
  const title = values.title ?? basename(plan.files[0]!).replace(/\.[^.]+$/, "");

  log.step(`Ingest: ${plan.kind}, ${plan.pageCount} page(s), "${title}"`);
  console.log(formatEstimate(estimatePipeline(plan.pageCount)));

  if (values["dry-run"]) {
    log.done("Dry run — nothing uploaded.");
    return;
  }

  const db = supabase();

  // Idempotency: skip if this exact source was already ingested.
  const existing = await db
    .from("documents")
    .select("id,status,page_count")
    .eq("checksum", plan.checksum)
    .maybeSingle();
  if (existing.data) {
    log.done(
      `Already ingested as ${existing.data.id} (status ${existing.data.status}, ${existing.data.page_count} pages). Skipping.`,
    );
    return;
  }

  await ensureBucket();

  const { data: doc, error: docErr } = await db
    .from("documents")
    .insert({
      title,
      author: values.author ?? null,
      year: intFlag(values.year) ?? null,
      language,
      source_filename: basename(plan.files[0]!),
      page_count: plan.pageCount,
      status: "ingested",
      checksum: plan.checksum,
    })
    .select()
    .single<DocumentRow>();
  if (docErr || !doc) fail(`Could not create document row: ${docErr?.message}`);

  log.info(`Created document ${doc.id}. Uploading originals…`);

  const pageRows: Array<{
    document_id: string;
    page_number: number;
    storage_path: string | null;
    status: string;
  }> = [];

  if (plan.kind === "pdf") {
    const path = `${doc.id}/original/${basename(plan.files[0]!)}`;
    await uploadOriginal(path, new Uint8Array(readFileSync(plan.files[0]!)), "application/pdf");
    await db.from("documents").update({ storage_path: path }).eq("id", doc.id);
    for (let i = 1; i <= plan.pageCount; i++) {
      pageRows.push({
        document_id: doc.id,
        page_number: i,
        storage_path: null,
        status: "ingested",
      });
    }
  } else {
    for (let i = 0; i < plan.files.length; i++) {
      const file = plan.files[i]!;
      const path = `${doc.id}/pages/${String(i + 1).padStart(4, "0")}-${basename(file)}`;
      await uploadOriginal(path, new Uint8Array(readFileSync(file)), contentType(file));
      pageRows.push({
        document_id: doc.id,
        page_number: i + 1,
        storage_path: path,
        status: "ingested",
      });
    }
  }

  // Insert page rows in batches (one row per page).
  for (let i = 0; i < pageRows.length; i += 500) {
    const { error } = await db.from("pages").insert(pageRows.slice(i, i + 500));
    if (error) fail(`Could not insert page rows: ${error.message}`);
  }

  log.done(
    `Ingested ${doc.id}: ${plan.pageCount} page(s). Next: bun run digitize:ocr --document ${doc.id}`,
  );
}

runCli(main);
