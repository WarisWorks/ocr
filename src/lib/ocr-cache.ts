import { createStore, get, set, del, entries } from "idb-keyval";
import type { OcrPage } from "@/lib/ocr-types";

/**
 * Local cache of OCR results, keyed by a hash of the file's bytes.
 *
 * Re-reading the same scan — a second pass with a different page selection,
 * the same file dropped again next week — costs an API call and a wait for a
 * result we already had. This keeps each recognised page in the browser's
 * IndexedDB, so a repeat is instant and free.
 *
 * Deliberately client-side: the server keeps nothing ("Nothing is kept on our
 * side" is a promise the app makes), so the only copy of a result is the
 * user's own.
 */

const store = createStore("UyghurAI-ocr-cache", "pages");
const MAX_ENTRIES = 400;

type Entry = { page: OcrPage; at: number };

/** SHA-256 of a blob's bytes, as hex. */
export async function hashBlob(blob: Blob): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export function cacheKey(hash: string, page: number | null, language: string): string {
  return `${hash}:${page ?? "all"}:${language}`;
}

export async function getCachedPage(key: string): Promise<OcrPage | null> {
  try {
    const entry = await get<Entry>(key, store);
    return entry?.page ?? null;
  } catch {
    return null;
  }
}

export async function setCachedPage(key: string, page: OcrPage): Promise<void> {
  try {
    await set(key, { page, at: Date.now() } satisfies Entry, store);
    void prune();
  } catch {
    // Quota or private mode: the cache is an optimisation, never a requirement.
  }
}

let pruning = false;

/** Drop the oldest entries beyond the cap. */
async function prune() {
  if (pruning) return;
  pruning = true;
  try {
    const all = await entries<string, Entry>(store);
    if (all.length <= MAX_ENTRIES) return;
    const oldest = all
      .sort((a, b) => (a[1]?.at ?? 0) - (b[1]?.at ?? 0))
      .slice(0, all.length - MAX_ENTRIES);
    await Promise.all(oldest.map(([key]) => del(key, store)));
  } finally {
    pruning = false;
  }
}
