/**
 * Row shapes for the pipeline tables, shared by the CLIs and the admin route.
 * These mirror `pipeline/migrations/0001_init.sql` — keep them in sync.
 */

export type DocumentStatus =
  | "ingested"
  | "ocr"
  | "proofread"
  | "qa"
  | "embedded"
  | "done"
  | "paused_budget"
  | "error";

export type PageStatus =
  | "ingested"
  | "ocr"
  | "proofreading"
  | "proofread"
  | "qa"
  | "embedded"
  | "paused_budget"
  | "error";

export type ReviewStatus = "none" | "pending" | "approved" | "edited" | "rejected";

export type Stage = "ocr" | "proofread" | "qa" | "embed";

export interface DocumentRow {
  id: string;
  title: string | null;
  author: string | null;
  year: number | null;
  language: string;
  source_filename: string | null;
  storage_path: string | null;
  page_count: number;
  status: DocumentStatus;
  checksum: string;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface UncertainSpan {
  text: string;
  reason?: string;
}

export interface PageRow {
  id: string;
  document_id: string;
  page_number: number;
  storage_path: string | null;
  ocr_text: string | null;
  ocr_confidence: number | null;
  ocr_engine: string | null;
  proofread_text: string | null;
  proofread_model: string | null;
  proofread_batch_id: string | null;
  proofread_uncertain: UncertainSpan[] | null;
  proofread_notes: string | null;
  qa_model: string | null;
  qa_score: number | null;
  qa_diff: Record<string, unknown> | null;
  needs_review: boolean;
  review_status: ReviewStatus;
  reviewed_text: string | null;
  status: PageStatus;
  created_at: string;
  updated_at: string;
}

export interface ChunkRow {
  id: string;
  document_id: string;
  chunk_index: number;
  content: string;
  token_count: number | null;
  page_start: number | null;
  page_end: number | null;
  title: string | null;
  author: string | null;
  year: number | null;
  embedding: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface UsageRow {
  id: string;
  stage: Stage;
  provider: string;
  model: string | null;
  document_id: string | null;
  page_id: string | null;
  batch_id: string | null;
  input_tokens: number;
  output_tokens: number;
  cache_read_tokens: number;
  cache_write_tokens: number;
  pages: number;
  usd: number;
  created_at: string;
}

/** The best available text for a page: human edit > proofread > raw OCR. */
export function bestText(page: Pick<PageRow, "reviewed_text" | "proofread_text" | "ocr_text">): string {
  return page.reviewed_text ?? page.proofread_text ?? page.ocr_text ?? "";
}
