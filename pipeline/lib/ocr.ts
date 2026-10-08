/**
 * Server-side OCR via the existing Mistral engine (same provider as /api/ocr),
 * callable from the CLI. Mistral OCR rasterizes PDFs internally, so the pipeline
 * sends the PDF (with a page selector) or a single image and gets Markdown back
 * — no browser canvas needed.
 *
 * Mistral OCR returns no per-token confidence, so we derive a heuristic
 * confidence for Uyghur/Arabic-script pages from the vendored local corrector
 * (ratio of in-lexicon words). That score drives the Sonnet escalation decision
 * in the proofread stage.
 */

import { requireMistral, models } from "./config";
// Vendored Uyghur corrector (plain JS + .d.ts) shared with the app.
import { analyze, isArabicScript } from "../../src/lib/uyghur-correction/index.js";

interface MistralOcrPage {
  index?: number;
  markdown?: string;
}

const OCR_URL = "https://api.mistral.ai/v1/ocr";

function toBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("base64");
}

async function callOcr(body: Record<string, unknown>, attempt = 0): Promise<MistralOcrPage[]> {
  const { apiKey } = requireMistral();
  const res = await fetch(OCR_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model: models.ocr, include_image_base64: false, ...body }),
  });
  if (!res.ok) {
    const transient = res.status === 429 || res.status >= 500;
    if (transient && attempt < 3) {
      await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
      return callOcr(body, attempt + 1);
    }
    const detail = (await res.text()).slice(0, 300);
    throw new Error(`Mistral OCR error (${res.status}): ${detail}`);
  }
  const data = (await res.json()) as { pages?: MistralOcrPage[] };
  return data.pages ?? [];
}

/**
 * OCR a set of pages from a PDF. `pageNumbers` are 1-based; returns a map of
 * page number → markdown. Mistral's `pages` selector is 0-based.
 */
export async function ocrPdfPages(
  pdf: Uint8Array,
  pageNumbers: number[],
): Promise<Map<number, string>> {
  const dataUrl = `data:application/pdf;base64,${toBase64(pdf)}`;
  const zeroBased = pageNumbers.map((n) => n - 1);
  const pages = await callOcr({
    document: { type: "document_url", document_url: dataUrl },
    pages: zeroBased,
  });
  const out = new Map<number, string>();
  pages.forEach((p, i) => {
    // Prefer Mistral's own 0-based index; fall back to request order.
    const zero = typeof p.index === "number" ? p.index : zeroBased[i];
    if (zero === undefined) return;
    out.set(zero + 1, (p.markdown ?? "").trim());
  });
  return out;
}

/** OCR a single page image; returns its markdown. */
export async function ocrImage(image: Uint8Array, contentType: string): Promise<string> {
  const dataUrl = `data:${contentType};base64,${toBase64(image)}`;
  const pages = await callOcr({ document: { type: "image_url", image_url: dataUrl } });
  return (pages[0]?.markdown ?? "").trim();
}

/**
 * Heuristic page confidence (0–1): the share of recognised words that the local
 * Uyghur lexicon knows. Null for non-Arabic-script text, where the heuristic
 * doesn't apply.
 */
export function heuristicConfidence(text: string, language: string): number | null {
  if (!text.trim()) return 0;
  if (language !== "ug" && !isArabicScript(text)) return null;
  try {
    const { stats } = analyze(text, { maxIssues: 0 });
    if (!stats.words) return null;
    return Math.max(0, Math.min(1, stats.known / stats.words));
  } catch {
    return null;
  }
}
