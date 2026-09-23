/**
 * The history file format shared by both UyghurAI OCR apps — this one and the
 * on-device `uyghur-ocr` app — so history can be backed up, restored, or moved
 * between them. Mirrors `src/storage/historyFormat.js` in uyghur-ocr; keep the
 * two in step.
 *
 *   {
 *     "format": "uyghurai-ocr-history",
 *     "version": 1,
 *     "app": "text-weaver",
 *     "exportedAt": "…",
 *     "items": [{ "id", "fileName", "language", "text", "note",
 *                 "createdAt", "updatedAt", "pages"?: [{ "index", "text" }],
 *                 "thumbnail"?: "data:image/…" }]
 *   }
 *
 * Importers ignore unknown fields, so each app may carry extras (this one
 * keeps `detectedLanguage` and `fileType`).
 */

export const HISTORY_FORMAT = "uyghurai-ocr-history";
export const HISTORY_VERSION = 1;

export type SharedHistoryItem = {
  id: string;
  fileName: string;
  language: string;
  text: string;
  note: string;
  createdAt: number;
  updatedAt: number;
  pages?: Array<{ index: number; text: string }>;
  thumbnail?: string;
  [extra: string]: unknown;
};

export function toExportJson(
  items: SharedHistoryItem[],
  { app = "text-weaver", now = new Date() }: { app?: string; now?: Date } = {},
): string {
  return JSON.stringify(
    { format: HISTORY_FORMAT, version: HISTORY_VERSION, app, exportedAt: now.toISOString(), items },
    null,
    2,
  );
}

export function parseHistoryImport(input: string | unknown): SharedHistoryItem[] {
  let data: unknown = input;
  if (typeof input === "string") {
    try {
      data = JSON.parse(input);
    } catch {
      throw new Error("This file is not valid JSON.");
    }
  }

  let raw: unknown[];
  if (Array.isArray(data)) raw = data;
  else if (data && typeof data === "object" && Array.isArray((data as { items?: unknown }).items)) {
    const envelope = data as { format?: unknown; version?: unknown; items: unknown[] };
    if (envelope.format && envelope.format !== HISTORY_FORMAT) {
      throw new Error("This file is not an OCR history export.");
    }
    if (typeof envelope.version === "number" && envelope.version > HISTORY_VERSION) {
      throw new Error("This history file was made by a newer version of the app.");
    }
    raw = envelope.items;
  } else {
    throw new Error("This file is not an OCR history export.");
  }

  return raw.map(normalizeItem).filter((item): item is SharedHistoryItem => item !== null);
}

export function normalizeItem(entry: unknown): SharedHistoryItem | null {
  if (!entry || typeof entry !== "object") return null;
  const e = entry as Record<string, unknown>;
  const pages = Array.isArray(e.pages)
    ? (e.pages as Array<Record<string, unknown>>)
        .filter((p) => p && typeof (p.text ?? p.markdown) === "string")
        .map((p, i) => ({
          index: Number.isInteger(p.index ?? p.page) ? Number(p.index ?? p.page) : i + 1,
          text: String(p.text ?? p.markdown),
        }))
    : undefined;
  const text =
    typeof e.text === "string" && e.text ? e.text : (pages?.map((p) => p.text).join("\n\n") ?? "");
  if (!text.trim()) return null;

  const legacyTime = typeof e.date === "string" ? Date.parse(e.date) : NaN;
  const createdAt =
    toTime(e.createdAt) ??
    (Number.isFinite(legacyTime) ? legacyTime : null) ??
    (typeof e.id === "number" ? e.id : Date.now());

  const item: SharedHistoryItem = {
    ...e,
    id: e.id !== undefined && e.id !== null ? String(e.id) : crypto.randomUUID(),
    fileName: typeof e.fileName === "string" && e.fileName ? e.fileName : "untitled",
    language: typeof e.language === "string" ? e.language : "auto",
    text,
    note: typeof e.note === "string" ? e.note : "",
    createdAt,
    updatedAt: toTime(e.updatedAt) ?? createdAt,
  };
  if (pages?.length) item.pages = pages;
  else delete item.pages;
  if (!isImageDataUrl(e.thumbnail)) delete item.thumbnail;
  // A full image from the other app is not needed here and can be large.
  delete item.image;
  delete item.date;
  return item;
}

export function mergeHistory<T extends SharedHistoryItem>(
  existing: T[],
  incoming: T[],
  max = 1000,
): { items: T[]; added: number } {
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
  return {
    items: [...byId.values()].sort((a, b) => b.createdAt - a.createdAt).slice(0, max),
    added,
  };
}

function toTime(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function isImageDataUrl(value: unknown): value is string {
  return typeof value === "string" && /^data:image\/[a-z+.-]+;base64,/i.test(value);
}
