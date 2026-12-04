/**
 * Server-side access to the library database. Never imported by the browser.
 *
 * Two interchangeable backends, chosen by environment:
 *   - LIBRARY_DATABASE_URL: any Postgres with the pipeline migrations applied
 *     (a local database, Neon, self-hosted…), queried directly.
 *   - SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY: the pipeline's Supabase
 *     project, through PostgREST (the same keys the admin console uses).
 * Both read through the same SQL objects: search_library(), library_documents
 * and library_pages.
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isUuid, parseSearchRequest } from "./library";
import type { LibraryDocument, LibraryHit, LibraryPage, SearchRequest } from "./library";
import { clientKey, json, rateLimit, tooManyRequests } from "./rate-limit.server";

export interface LibraryStore {
  search(request: SearchRequest): Promise<LibraryHit[]>;
  documents(): Promise<LibraryDocument[]>;
  /** null when the document is not in the library. */
  document(id: string): Promise<{ document: LibraryDocument; pages: LibraryPage[] } | null>;
}

const vectorLiteral = (v: number[]) => `[${v.join(",")}]`;

const HIT_COLUMNS =
  "id, document_id, chunk_index, title, author, year, page_start, page_end, content, snippet, keyword_rank, semantic_rank, similarity, score";
const DOC_COLUMNS = "id, title, author, year, language, page_count, chunks";

function toHit(row: Record<string, unknown>): LibraryHit {
  return {
    id: String(row.id),
    document_id: String(row.document_id),
    chunk_index: Number(row.chunk_index),
    title: (row.title as string) ?? null,
    author: (row.author as string) ?? null,
    year: row.year == null ? null : Number(row.year),
    page_start: row.page_start == null ? null : Number(row.page_start),
    page_end: row.page_end == null ? null : Number(row.page_end),
    content: String(row.content ?? ""),
    snippet: String(row.snippet ?? ""),
    keyword_rank: row.keyword_rank == null ? null : Number(row.keyword_rank),
    semantic_rank: row.semantic_rank == null ? null : Number(row.semantic_rank),
    similarity: row.similarity == null ? null : Number(row.similarity),
    score: Number(row.score),
  };
}

function toDocument(row: Record<string, unknown>): LibraryDocument {
  return {
    id: String(row.id),
    title: (row.title as string) ?? null,
    author: (row.author as string) ?? null,
    year: row.year == null ? null : Number(row.year),
    language: String(row.language ?? "ug"),
    page_count: Number(row.page_count ?? 0),
    chunks: Number(row.chunks ?? 0),
  };
}

function toPage(row: Record<string, unknown>): LibraryPage {
  return {
    page_number: Number(row.page_number),
    text: (row.text as string) ?? null,
    text_source: (row.text_source as LibraryPage["text_source"]) ?? "ocr",
  };
}

// ── Direct Postgres ──────────────────────────────────────────────────────────

type Sql = import("postgres").Sql;

function postgresStore(url: string): LibraryStore {
  let sqlPromise: Promise<Sql> | null = null;
  const sql = () =>
    (sqlPromise ??= import("postgres").then(({ default: postgres }) =>
      postgres(url, { max: 3, idle_timeout: 20, prepare: false }),
    ));

  return {
    async search({ query, embedding, limit, filter }) {
      const db = await sql();
      const rows = await db.unsafe(
        `select ${HIT_COLUMNS} from search_library($1, $2::vector, $3, $4::text::jsonb)`,
        [query, embedding ? vectorLiteral(embedding) : null, limit, JSON.stringify(filter)],
      );
      return rows.map(toHit);
    },
    async documents() {
      const db = await sql();
      const rows = await db.unsafe(
        `select ${DOC_COLUMNS} from library_documents order by title, id limit 500`,
      );
      return rows.map(toDocument);
    },
    async document(id) {
      const db = await sql();
      const [doc] = await db.unsafe(`select ${DOC_COLUMNS} from library_documents where id = $1`, [
        id,
      ]);
      if (!doc) return null;
      const pages = await db.unsafe(
        "select page_number, text, text_source from library_pages where document_id = $1 order by page_number",
        [id],
      );
      return { document: toDocument(doc), pages: pages.map(toPage) };
    },
  };
}

// ── Supabase (PostgREST) ─────────────────────────────────────────────────────

function supabaseStore(sb: SupabaseClient): LibraryStore {
  const check = <T>({ data, error }: { data: T | null; error: { message: string } | null }): T => {
    if (error) throw new Error(error.message);
    return data as T;
  };
  return {
    async search({ query, embedding, limit, filter }) {
      const rows = check(
        await sb.rpc("search_library", {
          query_text: query,
          query_embedding: embedding ? vectorLiteral(embedding) : null,
          match_count: limit,
          filter,
        }),
      ) as Record<string, unknown>[];
      return (rows ?? []).map(toHit);
    },
    async documents() {
      const rows = check(
        await sb
          .from("library_documents")
          .select(DOC_COLUMNS)
          .order("title")
          .order("id")
          .limit(500),
      ) as Record<string, unknown>[];
      return (rows ?? []).map(toDocument);
    },
    async document(id) {
      const doc = check(
        await sb.from("library_documents").select(DOC_COLUMNS).eq("id", id).maybeSingle(),
      ) as Record<string, unknown> | null;
      if (!doc) return null;
      const pages = check(
        await sb
          .from("library_pages")
          .select("page_number, text, text_source")
          .eq("document_id", id)
          .order("page_number")
          .limit(5000),
      ) as Record<string, unknown>[];
      return { document: toDocument(doc), pages: (pages ?? []).map(toPage) };
    },
  };
}

let store: LibraryStore | null | undefined;

/** The configured store, or null when no database is configured. */
export function libraryStore(): LibraryStore | null {
  if (store !== undefined) return store;
  const url = process.env.LIBRARY_DATABASE_URL;
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  store = url
    ? postgresStore(url)
    : supabaseUrl && supabaseKey
      ? supabaseStore(createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } }))
      : null;
  return store;
}

// ── HTTP handler (kept here, not in the route file, so it is unit-testable) ──

/**
 * GET  ?q=…[&limit][&document_id][&language] → keyword search
 * POST {q, embedding?, limit?, document_id?, language?} → hybrid search
 * GET  ?documents=1                            → list of books
 * GET  ?document=<uuid>                        → one book with its page texts
 */
export async function handleLibraryRequest(
  request: Request,
  getStore: () => LibraryStore | null = libraryStore,
): Promise<Response> {
  const limit = rateLimit(clientKey(request, "library"), { max: 60 });
  if (!limit.allowed) return tooManyRequests(limit);

  const store = getStore();
  if (!store) {
    return json(
      { error: "The library is not connected to a database yet.", code: "not_configured" },
      503,
    );
  }

  try {
    if (request.method === "POST") {
      let body: Record<string, unknown>;
      try {
        body = (await request.json()) as Record<string, unknown>;
      } catch {
        return json({ error: "Invalid JSON body." }, 400);
      }
      if (!body || typeof body !== "object" || Array.isArray(body))
        return json({ error: "Invalid JSON body." }, 400);
      const parsed = parseSearchRequest(body);
      if ("error" in parsed) return json(parsed, 400);
      return json({
        results: await store.search(parsed),
        mode: parsed.embedding ? "hybrid" : "keyword",
      });
    }

    const params = new URL(request.url).searchParams;
    if (params.has("documents")) return json({ documents: await store.documents() });

    const documentId = params.get("document");
    if (documentId !== null) {
      if (!isUuid(documentId)) return json({ error: "document must be a UUID." }, 400);
      const found = await store.document(documentId);
      return found ? json(found) : json({ error: "Book not found." }, 404);
    }

    // GET is keyword-only: vectors are too long for a URL, so ignore any sent.
    const fields: Record<string, unknown> = Object.fromEntries(params);
    delete fields.embedding;
    const parsed = parseSearchRequest(fields);
    if ("error" in parsed) return json(parsed, 400);
    return json({ results: await store.search(parsed), mode: "keyword" });
  } catch (error) {
    console.error("[library]", error);
    return json({ error: "The library database could not be reached." }, 502);
  }
}
