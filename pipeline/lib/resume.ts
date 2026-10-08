/**
 * Pure selectors that make every stage idempotent and resumable.
 *
 * Re-running a stage must skip work that's already done. Rather than bury that
 * logic in DB queries, the "what still needs doing" decisions live here as pure
 * functions over row arrays — so they are unit-testable without a database, and
 * the CLIs stay thin. QA sampling is deterministic (seeded by page id) so a
 * resumed run picks the same pages instead of re-sampling.
 */

import type { ChunkRow, PageRow } from "./types";

type OcrFields = Pick<PageRow, "status" | "ocr_text">;
type ProofreadFields = Pick<
  PageRow,
  "status" | "ocr_text" | "proofread_text" | "proofread_batch_id"
>;
type QaFields = Pick<PageRow, "id" | "proofread_text" | "qa_score">;
type EmbedFields = Pick<ChunkRow, "embedding">;

const BLOCKED = new Set(["paused_budget", "error"]);

/** Pages that still need OCR (no OCR text yet, not blocked). */
export function pagesPendingOcr<T extends OcrFields>(pages: T[]): T[] {
  return pages.filter((p) => !p.ocr_text && !BLOCKED.has(p.status));
}

/** Pages ready to be submitted for proofreading (OCR done, not yet proofread, not already in a batch). */
export function pagesPendingProofread<T extends ProofreadFields>(pages: T[]): T[] {
  return pages.filter(
    (p) => p.ocr_text && !p.proofread_text && p.status !== "proofreading" && !BLOCKED.has(p.status),
  );
}

/** Pages whose proofread batch is in flight and needs polling. */
export function pagesInFlightProofread<T extends ProofreadFields>(pages: T[]): T[] {
  return pages.filter((p) => p.status === "proofreading" && !!p.proofread_batch_id);
}

/** Chunks still missing an embedding. */
export function chunksPendingEmbed<T extends EmbedFields>(chunks: T[]): T[] {
  return chunks.filter((c) => !c.embedding);
}

/** Stable 32-bit hash of a string (FNV-1a) — deterministic across runs. */
function hash32(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/**
 * Deterministically choose ~`rate` of the proofread pages for QA. The same page
 * set is chosen on every run (seeded by id), so resuming QA is idempotent: the
 * caller just skips pages that already have a `qa_score`.
 */
export function selectQaSample<T extends QaFields>(pages: T[], rate: number, seed = 1): T[] {
  const eligible = pages.filter((p) => p.proofread_text);
  if (eligible.length === 0 || rate <= 0) return [];
  const target = Math.max(1, Math.round(eligible.length * rate));
  return [...eligible]
    .sort((a, b) => hash32(`${a.id}:${seed}`) - hash32(`${b.id}:${seed}`))
    .slice(0, target);
}
