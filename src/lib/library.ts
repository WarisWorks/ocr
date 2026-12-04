/**
 * Shared types and pure helpers for the searchable library (client + server).
 *
 * The library is the digitized books produced by `pipeline/` (or loaded with
 * `bun run library:seed`). Search runs in Postgres (`search_library`, see
 * pipeline/migrations/0003_library.sql): keyword search by default, hybrid
 * keyword + semantic when the browser sends a query embedding from the same
 * free multilingual-e5-small model the pipeline used for the chunks.
 */

export const EMBEDDING_DIM = 384;
export const MAX_QUERY_LENGTH = 300;
export const MAX_RESULTS = 30;
export const DEFAULT_RESULTS = 10;

export type LibraryHit = {
  id: string;
  document_id: string;
  chunk_index: number;
  title: string | null;
  author: string | null;
  year: number | null;
  page_start: number | null;
  page_end: number | null;
  /** The whole chunk, for grounding answers. */
  content: string;
  /** Matching passage with `<<` / `>>` around highlighted words. */
  snippet: string;
  keyword_rank: number | null;
  semantic_rank: number | null;
  similarity: number | null;
  score: number;
};

export type LibraryDocument = {
  id: string;
  title: string | null;
  author: string | null;
  year: number | null;
  language: string;
  page_count: number;
  chunks: number;
};

export type LibraryPage = {
  page_number: number;
  text: string | null;
  /** Where the text came from: native-speaker review, AI proofreading, or raw OCR. */
  text_source: "reviewed" | "proofread" | "ocr";
};

export type SearchFilter = { document_id?: string; language?: string };

export type SearchRequest = {
  query: string;
  embedding: number[] | null;
  limit: number;
  filter: SearchFilter;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LANGUAGE = /^[a-z]{2,3}$/;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}

/**
 * Validate a search request from a query string or JSON body. Returns an error
 * message instead of throwing so the route can answer 400 with it.
 */
export function parseSearchRequest(
  input: Record<string, unknown>,
): SearchRequest | { error: string } {
  const query = typeof input.q === "string" ? input.q.trim() : "";
  if (!query) return { error: "Missing search text (q)." };
  if (query.length > MAX_QUERY_LENGTH)
    return { error: `Search text is limited to ${MAX_QUERY_LENGTH} characters.` };

  let embedding: number[] | null = null;
  if (input.embedding != null) {
    const e = input.embedding;
    if (
      !Array.isArray(e) ||
      e.length !== EMBEDDING_DIM ||
      !e.every((x) => typeof x === "number" && Number.isFinite(x))
    ) {
      return { error: `embedding must be ${EMBEDDING_DIM} finite numbers.` };
    }
    embedding = e as number[];
  }

  const rawLimit = Number(input.limit ?? DEFAULT_RESULTS);
  const limit = Number.isFinite(rawLimit)
    ? Math.min(MAX_RESULTS, Math.max(1, Math.round(rawLimit)))
    : DEFAULT_RESULTS;

  const filter: SearchFilter = {};
  if (input.document_id != null && input.document_id !== "") {
    if (!isUuid(input.document_id)) return { error: "document_id must be a UUID." };
    filter.document_id = input.document_id;
  }
  if (input.language != null && input.language !== "") {
    if (typeof input.language !== "string" || !LANGUAGE.test(input.language))
      return { error: "Invalid language." };
    filter.language = input.language;
  }

  return { query, embedding, limit, filter };
}

export type SnippetPart = { text: string; match: boolean };

/**
 * Split a `ts_headline` snippet into plain and highlighted parts, so the UI
 * can render matches without ever treating text as HTML.
 */
export function snippetParts(snippet: string): SnippetPart[] {
  const parts: SnippetPart[] = [];
  const re = /<<(.*?)>>/gs;
  let last = 0;
  for (let m = re.exec(snippet); m; m = re.exec(snippet)) {
    if (m.index > last) parts.push({ text: snippet.slice(last, m.index), match: false });
    if (m[1]) parts.push({ text: m[1], match: true });
    last = m.index + m[0].length;
  }
  if (last < snippet.length) parts.push({ text: snippet.slice(last), match: false });
  return parts;
}

/** "p. 3" or "pp. 3–5" style range, or null when the chunk has no pages. */
export function pageRange(start: number | null, end: number | null): [number, number] | null {
  if (start == null) return null;
  return [start, end ?? start];
}
