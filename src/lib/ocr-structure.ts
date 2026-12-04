import type { LayoutLine } from "@/lib/ocr-layout";
import { detectStructure, structureToMarkdown } from "@/lib/ocr-layout/structure";

/**
 * Tesseract page result → Markdown with headings, paragraphs and tables.
 *
 * Browser OCR used to return Tesseract's plain text. Its word boxes carry more
 * than that: which lines are headings, where paragraphs end, which rows form a
 * table. The shared layout module (vendored from uyghur-ocr) infers that, and
 * the result flows through the existing Markdown preview, editor and DOCX/PDF
 * exports unchanged.
 */

type TesseractBox = { x0: number; y0: number; x1: number; y1: number };
type TesseractWord = { text: string; bbox: TesseractBox };
type TesseractLine = { text: string; bbox: TesseractBox; words?: TesseractWord[] };
export type TesseractPage = {
  text: string;
  blocks?: Array<{ paragraphs?: Array<{ lines?: TesseractLine[] }> }> | null;
};

const RTL_LANGUAGES = new Set(["uig", "ara", "fas", "urd", "heb", "yid", "pus", "snd"]);

/** Right-to-left when any of the "+"-joined traineddata codes is RTL. */
export function directionFor(languages: string): "rtl" | "ltr" {
  return languages.split("+").some((code) => RTL_LANGUAGES.has(code)) ? "rtl" : "ltr";
}

/** Flatten blocks → paragraphs → lines, dropping empty layout regions. */
export function tesseractLines(page: TesseractPage): LayoutLine[] {
  return (page.blocks ?? [])
    .flatMap((block) => (block.paragraphs ?? []).flatMap((p) => p.lines ?? []))
    .map((line) => ({
      text: line.text.replace(/\n+$/, ""),
      bbox: line.bbox,
      words: (line.words ?? [])
        .filter((w) => w.text?.trim())
        .map((w) => ({ text: w.text, bbox: w.bbox })),
    }))
    .filter((line) => line.text.trim());
}

/** Markdown for one recognised page; Tesseract's own text when no geometry came back. */
export function pageMarkdown(page: TesseractPage, languages: string): string {
  const blocks = detectStructure(tesseractLines(page), { direction: directionFor(languages) });
  return blocks.length ? structureToMarkdown(blocks) : page.text.trim();
}
