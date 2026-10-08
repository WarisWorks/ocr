/**
 * embed — stages 5 & 6 of the pipeline (chunk + embed + index).
 *
 * For each fully-proofread document that hasn't been chunked, splits the best
 * available page text (reviewed > proofread > OCR) into ~500–800 token chunks
 * with overlap (never mid-sentence), carrying document metadata and the page
 * range. Then embeds every chunk that lacks a vector and writes it to the
 * pgvector column feeding match_chunks().
 *
 * Idempotent: documents already chunked are skipped (unless --rechunk); chunks
 * that already have an embedding are skipped.
 *
 * Usage:
 *   bun run digitize:embed [--document <id>] [--rechunk] [--dry-run]
 */

import { parseArgs } from "node:util";

import { runCli } from "../lib/cli";
import { supabase } from "../lib/supabase";
import { chunkPages, type PageText } from "../lib/chunk";
import { embedBatch, toVectorLiteral } from "../lib/embed";
import { embedding } from "../lib/config";
import { embeddingCost } from "../lib/pricing";
import { recordUsage } from "../lib/usage";
import { chunksPendingEmbed } from "../lib/resume";
import { bestText, type DocumentRow, type PageRow, type ChunkRow } from "../lib/types";
import { log, fail } from "../lib/log";

const EMBED_BATCH = Number(process.env.EMBED_BATCH ?? 96);

/** Chunk any proofread document that has no chunks yet. */
async function chunkDocuments(onlyDoc: string | undefined, rechunk: boolean): Promise<number> {
  const db = supabase();
  let q = db.from("documents").select("*").in("status", ["proofread", "qa", "embedded", "done"]);
  if (onlyDoc) q = q.eq("id", onlyDoc);
  const { data: docs, error } = await q;
  if (error) fail(`Could not load documents: ${error.message}`);

  let created = 0;
  for (const doc of (docs ?? []) as DocumentRow[]) {
    const { count } = await db
      .from("chunks")
      .select("id", { count: "exact", head: true })
      .eq("document_id", doc.id);
    if ((count ?? 0) > 0) {
      if (!rechunk) continue;
      await db.from("chunks").delete().eq("document_id", doc.id);
    }

    const { data: pages } = await db
      .from("pages")
      .select("*")
      .eq("document_id", doc.id)
      .order("page_number");
    const pageTexts: PageText[] = ((pages ?? []) as PageRow[])
      .map((p) => ({ page_number: p.page_number, text: bestText(p) }))
      .filter((p) => p.text.trim().length > 0);

    const chunks = chunkPages(pageTexts);
    if (chunks.length === 0) continue;

    const rows = chunks.map((c) => ({
      document_id: doc.id,
      chunk_index: c.chunk_index,
      content: c.content,
      token_count: c.token_count,
      page_start: c.page_start,
      page_end: c.page_end,
      title: doc.title,
      author: doc.author,
      year: doc.year,
      metadata: { language: doc.language },
    }));
    for (let i = 0; i < rows.length; i += 500) {
      const { error: insErr } = await db.from("chunks").insert(rows.slice(i, i + 500));
      if (insErr) fail(`Could not insert chunks for ${doc.id}: ${insErr.message}`);
    }
    created += rows.length;
    log.info(`  chunked "${doc.title ?? doc.id}" → ${rows.length} chunk(s)`);
  }
  return created;
}

/** Embed chunks that don't have a vector yet. */
async function embedChunks(onlyDoc: string | undefined): Promise<number> {
  const db = supabase();
  let q = db
    .from("chunks")
    .select("id,content,embedding,document_id")
    .is("embedding", null)
    .order("document_id")
    .order("chunk_index");
  if (onlyDoc) q = q.eq("document_id", onlyDoc);
  const { data, error } = await q;
  if (error) fail(`Could not load chunks: ${error.message}`);

  const pending = chunksPendingEmbed(
    (data ?? []) as Pick<ChunkRow, "id" | "content" | "embedding" | "document_id">[],
  );
  if (pending.length === 0) return 0;

  log.step(
    `Embedding ${pending.length} chunk(s) via ${embedding.provider}/${embedding.model} (dim ${embedding.dim})`,
  );
  let embedded = 0;

  for (let i = 0; i < pending.length; i += EMBED_BATCH) {
    const batch = pending.slice(i, i + EMBED_BATCH);
    const { vectors, tokens } = await embedBatch(batch.map((c) => c.content));
    if (vectors.length !== batch.length) {
      fail(`Provider returned ${vectors.length} vectors for ${batch.length} inputs.`);
    }
    if (vectors[0] && vectors[0].length !== embedding.dim) {
      log.warn(
        `Embedding dim ${vectors[0].length} != EMBEDDING_DIM ${embedding.dim}. The chunks.embedding column must match — check the migration.`,
      );
    }
    for (let j = 0; j < batch.length; j++) {
      const { error: upErr } = await db
        .from("chunks")
        .update({ embedding: toVectorLiteral(vectors[j]!) })
        .eq("id", batch[j]!.id);
      if (upErr) log.warn(`  chunk ${batch[j]!.id}: ${upErr.message}`);
    }
    await recordUsage({
      stage: "embed",
      provider: embedding.provider,
      model: embedding.model,
      inputTokens: tokens,
      usd: embeddingCost(embedding.model, tokens),
    });
    embedded += batch.length;
    log.info(`  embedded ${Math.min(i + batch.length, pending.length)}/${pending.length}`);
  }
  return embedded;
}

/** Mark documents whose chunks are all embedded as done. */
async function advanceDocuments() {
  const db = supabase();
  const { data: docs } = await db
    .from("documents")
    .select("id,status")
    .in("status", ["proofread", "qa", "embedded"]);
  for (const doc of docs ?? []) {
    const { count: total } = await db
      .from("chunks")
      .select("id", { count: "exact", head: true })
      .eq("document_id", doc.id);
    const { count: pending } = await db
      .from("chunks")
      .select("id", { count: "exact", head: true })
      .eq("document_id", doc.id)
      .is("embedding", null);
    if ((total ?? 0) > 0 && (pending ?? 0) === 0) {
      await db.from("documents").update({ status: "done" }).eq("id", doc.id);
    }
  }
}

async function main() {
  const { values } = parseArgs({
    options: {
      document: { type: "string" },
      rechunk: { type: "boolean" },
      "dry-run": { type: "boolean" },
    },
  });

  if (values["dry-run"]) {
    // Chunk in memory to report counts without writing or embedding.
    const db = supabase();
    let q = db.from("documents").select("*").in("status", ["proofread", "qa"]);
    if (values.document) q = q.eq("id", values.document);
    const { data: docs } = await q;
    let totalChunks = 0;
    for (const doc of (docs ?? []) as DocumentRow[]) {
      const { data: pages } = await db
        .from("pages")
        .select("*")
        .eq("document_id", doc.id)
        .order("page_number");
      const pageTexts = ((pages ?? []) as PageRow[])
        .map((p) => ({ page_number: p.page_number, text: bestText(p) }))
        .filter((p) => p.text.trim().length > 0);
      const n = chunkPages(pageTexts).length;
      totalChunks += n;
      log.info(`  "${doc.title ?? doc.id}" → ~${n} chunk(s)`);
    }
    log.done(
      `Dry run: ~${totalChunks} chunk(s) would be embedded (~$${embeddingCost(embedding.model, totalChunks * 650).toFixed(4)}).`,
    );
    return;
  }

  log.step("Chunking proofread documents…");
  const created = await chunkDocuments(values.document, !!values.rechunk);
  log.info(created > 0 ? `Created ${created} chunk(s).` : "No new chunks to create.");

  const embedded = await embedChunks(values.document);
  await advanceDocuments();
  log.done(`Embed complete: ${embedded} chunk(s) embedded. Index is ready for match_chunks().`);
}

runCli(main);
