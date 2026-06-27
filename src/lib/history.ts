import type { DetectedLanguage } from "@/lib/lang-detect";
import { clearThumbnails, deleteThumbnail, pruneThumbnails } from "@/lib/thumbnails";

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
};

const HISTORY_KEY = "UyghurAI-ocr-history";
const MAX_HISTORY_ITEMS = 200;

export function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<HistoryItem>[];
    const items = parsed.map((item) => ({
      id: item.id ?? crypto.randomUUID(),
      fileName: item.fileName ?? "untitled",
      fileType: item.fileType ?? "",
      language: item.language ?? "auto",
      text: item.text ?? "",
      note: item.note ?? "",
      detectedLanguage: item.detectedLanguage ?? null,
      createdAt: item.createdAt ?? Date.now(),
      updatedAt: item.updatedAt ?? item.createdAt ?? Date.now(),
    }));
    // Drop orphaned thumbnails from previous sessions in the background.
    void pruneThumbnails(items.map((i) => i.id));
    return items;
  } catch {
    return [];
  }
}

function persist(items: HistoryItem[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
  } catch {
    /* ignore */
  }
}

export function addHistoryItem(
  items: HistoryItem[],
  entry: Omit<HistoryItem, "id" | "note" | "updatedAt">,
): { items: HistoryItem[]; item: HistoryItem } {
  const item: HistoryItem = {
    ...entry,
    id: crypto.randomUUID(),
    note: "",
    updatedAt: entry.createdAt,
  };
  const next = [item, ...items];
  const trimmed = next.slice(0, MAX_HISTORY_ITEMS);
  // Drop thumbnails for items that fell off the end.
  if (next.length > trimmed.length) {
    const kept = new Set(trimmed.map((i) => i.id));
    next.slice(trimmed.length).forEach((dropped) => {
      if (!kept.has(dropped.id)) void deleteThumbnail(dropped.id);
    });
  }
  persist(trimmed);
  return { items: trimmed, item };
}

export function updateHistoryItem(
  items: HistoryItem[],
  id: string,
  changes: Partial<Pick<HistoryItem, "text" | "note">>,
): HistoryItem[] {
  const next = items.map((h) => (h.id === id ? { ...h, ...changes, updatedAt: Date.now() } : h));
  persist(next);
  return next;
}

export function removeHistoryItem(items: HistoryItem[], id: string): HistoryItem[] {
  const next = items.filter((h) => h.id !== id);
  persist(next);
  void deleteThumbnail(id);
  return next;
}

export function clearHistoryItems(): HistoryItem[] {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    /* ignore */
  }
  void clearThumbnails();
  return [];
}
