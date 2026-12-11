/**
 * A second read for photos Tesseract's own thresholding wipes out.
 *
 * Tesseract binarises with one global threshold. On a photo of pale text on a
 * coloured page, with a dark or bright surround, that threshold puts the text
 * on the background's side and the page reads as nothing. When the first read
 * is that thin, the photo is binarised region by region (deciding in each
 * region whether the ink is darker or lighter than its ground) and read again;
 * the read with more confidently recognised letters is kept. Normal pages are
 * read once.
 */
import { binarizeSauvola } from "@/lib/ocr-preprocess/ops";

/** Fewer letters than this and the first read is treated as failed. */
export const MIN_LETTERS = 20;

export function letterCount(text: string | undefined | null): number {
  return (String(text ?? "").match(/\p{L}/gu) ?? []).length;
}

export function needsSecondRead(text: string | undefined | null): boolean {
  return letterCount(text) < MIN_LETTERS;
}

type Read = { text?: string; confidence?: number };

/** True when `second` has more confidently read letters than `first`. */
export function secondIsBetter(first: Read, second: Read): boolean {
  const score = (r: Read) => letterCount(r.text) * Math.max(0, Number(r.confidence) || 0);
  return score(second) > score(first);
}

/** The window the photo preset uses, scaled with the image as in uyghur-ocr. */
export function sauvolaWindow(height: number): number {
  return Math.max(15, Math.round(41 * Math.max(1, height / 1000)) | 1);
}

/** A copy of the canvas binarised with per-region polarity: black ink on white. */
export function polarityBinarizedCanvas(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const context = canvas.getContext("2d");
  if (!context) return canvas;
  const { width, height } = canvas;
  const image = context.getImageData(0, 0, width, height);
  const out = binarizeSauvola(
    { width, height, data: image.data },
    { window: sauvolaWindow(height), k: 0.25, polarity: "auto" },
  );
  const copy = document.createElement("canvas");
  copy.width = width;
  copy.height = height;
  copy.getContext("2d")?.putImageData(new ImageData(out.data, width, height), 0, 0);
  return copy;
}
