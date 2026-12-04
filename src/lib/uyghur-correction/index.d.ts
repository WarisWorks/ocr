// Types for the vendored Uyghur correction engine (plain JS, synced from
// uyghur-ocr by scripts/sync-uyghur-correction.mjs). Only what this app uses.

export type Suggestion = { text: string; similarity: number; reason?: string; preferred?: boolean };

export type Issue = {
  type: "unknown-word" | "ambiguous-character";
  start: number;
  end: number;
  original: string;
  suggestions: Suggestion[];
  note?: string;
};

export type Normalization = { type: string; from: string; to: string; count: number; note: string };

export type Analysis = {
  text: string;
  normalized: string;
  normalizations: Normalization[];
  issues: Issue[];
  stats: { words: number; known: number; unknown: number };
};

export function normalize(text: string, options?: { collapseWhitespace?: boolean }): string;
export function describeNormalization(text: string): Normalization[];
export function analyze(text: string, options?: { maxIssues?: number }): Analysis;
export function applyCorrections(
  text: string,
  accepted: Array<{ start: number; end: number; replacement: string }>,
): string;
export function isArabicScript(text: string): boolean;
/** Fetch the 60k-word lexicon once (falls back to the seed list on failure). */
export function ensureFullLexicon(options?: { url?: string }): Promise<unknown | null>;
