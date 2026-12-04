// Types for the vendored OCR layout modules (plain JS, synced from uyghur-ocr
// by scripts/sync-uyghur-correction.mjs). Only what this app uses.

export type Box = { x0: number; y0: number; x1: number; y1: number };

export type StructureBlock =
  | { type: "heading"; level: 1 | 2; text: string }
  | { type: "paragraph"; text: string }
  | { type: "table"; rows: string[][] };

export type LayoutLine = { bbox: Box; text?: string; words?: Array<{ text: string; bbox: Box }> };
