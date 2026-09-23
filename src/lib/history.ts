import { createStore, get, set } from "idb-keyval";
import type { DetectedLanguage } from "@/lib/lang-detect";
import {
  clearThumbnails,
  deleteThumbnail,
  getThumbnail,
  pruneThumbnails,
  setThumbnail,
} from "@/lib/thumbnails";
import { parseHistoryImport, toExportJson, type SharedHistoryItem } from "@/lib/history-format";

/**
 * OCR history, kept in IndexedDB.
 *
 * It used to live in localStorage, which caps out at about 5 MB for the whole
 * origin — a few long PDFs and every later save failed silently. IndexedDB
 * holds far more, so the limit on entries goes up and each entry can keep its
 * per-page text. The old localStorage history is migrated on first load.
 *
 * All functions are async and return the full, newest-first list, so callers
 * can simply set it as state.
 */

export type HistoryPage = { page: number; markdown: string };

export type HistoryItem = {
  id: string;
  fileName: string;
  fileType: string;
  language: string;
  text: string;
  note: string;
  detectedLanguage: DetectedLanguage | null;
  createdAt: number;
  updatedAt: number;
  pages?: HistoryPage[];
};

const LEGACY_KEY = "UyghurAI-ocr-history";
const store = createStore("UyghurAI-ocr-history", "items");
const ITEMS_KEY = "items";
export const MAX_HISTORY_ITEMS = 1000;

let cache: HistoryItem[] | null = null;
let queue: Promise<unknown> = Promise.resolve();

/** Serialise writes so two quick edits cannot interleave. */
function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const next = queue.then(task, task);
  queue = next.catch(() => undefined);
  return next;
}

function toItem(raw: Partial<HistoryItem> & Record<string, unknown>): HistoryItem {
  const createdAt = typeof raw.createdAt === "number" ? raw.createdAt : Date.now();
  return {
    id: typeof raw.id === "string" ? raw.id : crypto.randomUUID(),
    fileName: raw.fileName ?? "untitled",
    fileType: raw.fileType ?? "",
    language: raw.language ?? "auto",
    text: raw.text ?? "",
    note: raw.note ?? "",
    detectedLanguage: raw.detectedLanguage ?? null,
    createdAt,
    updatedAt: typeof raw.updatedAt === "number" ? raw.updatedAt : createdAt,
    ...(Array.isArray(raw.pages) && raw.pages.length ? { pages: raw.pages as HistoryPage[] } : {}),
  };
}

async function persist(items: HistoryItem[]) {
  cache = items;
  try {
    await set(ITEMS_KEY, items, store);
  } catch {
    /* ignore: the in-memory copy still serves this session */
  }
}

export async function loadHistory(): Promise<HistoryItem[]> {
  if (cache) return cache;
  return enqueue(async () => {
    if (cache) return cache;
    let items: HistoryItem[] = [];
    try {
      items = ((await get<HistoryItem[]>(ITEMS_KEY, store)) ?? []).map((i) => toItem(i));
    } catch {
      items = [];
    }

    // One-time migration from localStorage.
    try {
      const legacy = localStorage.getItem(LEGACY_KEY);
      if (legacy) {
        const parsed = (JSON.parse(legacy) as Array<Record<string, unknown>>).map((i) => toItem(i));
        items = mergeItems(items, parsed).items;
        await persist(items);
        localStorage.removeItem(LEGACY_KEY);
      }
    } catch {
      /* unreadable legacy data is left in place rather than lost */
    }

    cache = items;
    // Drop orphaned thumbnails from previous sessions in the background.
    void pruneThumbnails(items.map((i) => i.id));
    return items;
  });
}

export async function addHistoryItem(
  entry: Omit<HistoryItem, "id" | "note" | "updatedAt"> & { id?: string },
): Promise<{ items: HistoryItem[]; item: HistoryItem }> {
  const current = await loadHistory();
  return enqueue(async () => {
    const item: HistoryItem = toItem({
      ...entry,
      id: entry.id ?? crypto.randomUUID(),
      note: "",
      updatedAt: entry.createdAt,
    });
    // Read the cache inside the queue: an earlier queued write may have changed it.
    const next = [item, ...(cache ?? current).filter((h) => h.id !== item.id)];
    const trimmed = next.slice(0, MAX_HISTORY_ITEMS);
    next.slice(trimmed.length).forEach((dropped) => void deleteThumbnail(dropped.id));
    await persist(trimmed);
    return { items: trimmed, item };
  });
}

export async function updateHistoryItem(
  id: string,
  changes: Partial<Pick<HistoryItem, "text" | "note">>,
): Promise<HistoryItem[]> {
  const current = await loadHistory();
  return enqueue(async () => {
    const next = (cache ?? current).map((h) =>
      h.id === id ? { ...h, ...changes, updatedAt: Date.now() } : h,
    );
    await persist(next);
    return next;
  });
}

export async function removeHistoryItem(id: string): Promise<HistoryItem[]> {
  const current = await loadHistory();
  return enqueue(async () => {
    const next = (cache ?? current).filter((h) => h.id !== id);
    await persist(next);
    void deleteThumbnail(id);
    return next;
  });
}

export async function clearHistoryItems(): Promise<HistoryItem[]> {
  return enqueue(async () => {
    await persist([]);
    void clearThumbnails();
    return [];
  });
}

/** History in the shared cross-app format, thumbnails included. */
export async function exportHistory(): Promise<string> {
  const items = await loadHistory();
  const shared = await Promise.all(
    items.map(async (item): Promise<SharedHistoryItem> => {
      const thumbnail = await getThumbnail(item.id).catch(() => undefined);
      const { pages, ...rest } = item;
      return {
        ...rest,
        ...(pages?.length
          ? { pages: pages.map((p) => ({ index: p.page, text: p.markdown })) }
          : {}),
        ...(thumbnail ? { thumbnail } : {}),
      };
    }),
  );
  return toExportJson(shared, { app: "text-weaver" });
}

/** Merge a history file into this browser's history. */
export async function importHistory(
  json: string,
): Promise<{ items: HistoryItem[]; added: number; total: number }> {
  const incoming = parseHistoryImport(json);
  const current = await loadHistory();
  return enqueue(async () => {
    const converted = incoming.map((shared) => {
      const item = toItem({
        ...(shared as Record<string, unknown>),
        pages: shared.pages?.map((p) => ({ page: p.index, markdown: p.text })),
      });
      return item;
    });
    const { items, added } = mergeItems(cache ?? current, converted);
    await persist(items);
    await Promise.all(
      incoming
        .filter((i) => typeof i.thumbnail === "string")
        .map((i) => setThumbnail(i.id, i.thumbnail as string).catch(() => undefined)),
    );
    return { items, added, total: incoming.length };
  });
}

export type HistoryMatch = { item: HistoryItem; snippet: string };

/**
 * Full-text search over file names, notes and text. Every word of the query
 * must appear somewhere; the snippet shows the first match in context.
 */
export function searchHistory(items: HistoryItem[], query: string, limit = 8): HistoryMatch[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const matches: HistoryMatch[] = [];
  for (const item of items) {
    const haystack = `${item.fileName}\n${item.note}\n${item.text}`.toLowerCase();
    if (!terms.every((t) => haystack.includes(t))) continue;
    matches.push({ item, snippet: snippetFor(item.text, terms[0]) });
    if (matches.length >= limit) break;
  }
  return matches;
}

function snippetFor(text: string, term: string): string {
  const flat = text.replace(/\s+/g, " ");
  const at = flat.toLowerCase().indexOf(term);
  if (at === -1) return flat.slice(0, 90);
  const start = Math.max(0, at - 35);
  return `${start > 0 ? "…" : ""}${flat.slice(start, at + term.length + 55)}${
    at + term.length + 55 < flat.length ? "…" : ""
  }`;
}

/**
 * Merge incoming entries: new ids are added, a newer copy of a known id wins,
 * and the result is newest first and bounded.
 */
function mergeItems(existing: HistoryItem[], incoming: HistoryItem[]) {
  const byId = new Map(existing.map((item) => [item.id, item]));
  let added = 0;
  for (const item of incoming) {
    const current = byId.get(item.id);
    if (!current) {
      byId.set(item.id, item);
      added++;
    } else if (item.updatedAt > current.updatedAt) {
      byId.set(item.id, { ...current, ...item });
    }
  }
  const items = [...byId.values()]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, MAX_HISTORY_ITEMS);
  return { items, added };
}
