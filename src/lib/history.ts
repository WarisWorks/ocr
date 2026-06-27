import type { DetectedLanguage } from "@/lib/lang-detect";

export type HistoryItem = {
  id: string;
  fileName: string;
  fileType: string;
  language: string;
  text: string;
  note: string;
  detectedLanguage: DetectedLanguage | null;
  selectedPages: number[];
  createdAt: number;
  updatedAt: number;
};

const HISTORY_KEY = "lumen-ocr-history";
const MAX_HISTORY_ITEMS = 200;

export function loadHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<HistoryItem>[];
    return parsed.map((item) => ({
      id: item.id ?? crypto.randomUUID(),
      fileName: item.fileName ?? "untitled",
      fileType: item.fileType ?? "",
      language: item.language ?? "auto",
      text: item.text ?? "",
      note: item.note ?? "",
      detectedLanguage: item.detectedLanguage ?? null,
      selectedPages: Array.isArray(item.selectedPages) ? item.selectedPages : [],
      createdAt: item.createdAt ?? Date.now(),
      updatedAt: item.updatedAt ?? item.createdAt ?? Date.now(),
    }));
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
): HistoryItem[] {
  const item: HistoryItem = {
    ...entry,
    id: crypto.randomUUID(),
    note: "",
    updatedAt: entry.createdAt,
  };
  const next = [item, ...items].slice(0, MAX_HISTORY_ITEMS);
  persist(next);
  return next;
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
  return next;
}

export function clearHistoryItems(): HistoryItem[] {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    /* ignore */
  }
  return [];
}

export function downloadHistoryAsJson(items: HistoryItem[]) {
  const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ocr-history-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
