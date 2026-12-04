/**
 * Browser calls to /api/library and the grounded "answer" AI action.
 */

import type { AiResponse } from "./ai-actions";
import type { LibraryDocument, LibraryHit, LibraryPage } from "./library";

export class LibraryError extends Error {
  constructor(
    message: string,
    readonly code?: string,
  ) {
    super(message);
  }
}

async function call<T>(input: string, init?: RequestInit): Promise<T> {
  const res = await fetch(input, init);
  const body = (await res.json().catch(() => ({}))) as T & { error?: string; code?: string };
  if (!res.ok) throw new LibraryError(body.error ?? `Request failed (${res.status}).`, body.code);
  return body;
}

export async function searchLibrary(params: {
  q: string;
  embedding?: number[] | null;
  documentId?: string;
  limit?: number;
}): Promise<{ results: LibraryHit[]; mode: "keyword" | "hybrid" }> {
  return call("/api/library", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      q: params.q,
      embedding: params.embedding ?? null,
      document_id: params.documentId,
      limit: params.limit,
    }),
  });
}

export async function listBooks(): Promise<LibraryDocument[]> {
  return (await call<{ documents: LibraryDocument[] }>("/api/library?documents=1")).documents;
}

export async function getBook(
  id: string,
): Promise<{ document: LibraryDocument; pages: LibraryPage[] }> {
  return call(`/api/library?document=${encodeURIComponent(id)}`);
}

/** Numbered passages for the answer prompt; the numbers are the citations. */
export function passagesForAnswer(hits: LibraryHit[], max = 6, maxChars = 24_000): string {
  const parts: string[] = [];
  let used = 0;
  for (const [i, hit] of hits.slice(0, max).entries()) {
    const where = [hit.title, hit.page_start != null ? `p. ${hit.page_start}` : null]
      .filter(Boolean)
      .join(", ");
    const block = `[${i + 1}] (${where})\n${hit.content}`;
    if (used + block.length > maxChars) break;
    parts.push(block);
    used += block.length;
  }
  return parts.join("\n\n");
}

export async function askLibrary(question: string, hits: LibraryHit[]): Promise<AiResponse> {
  return call("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "answer", question, text: passagesForAnswer(hits) }),
  });
}
