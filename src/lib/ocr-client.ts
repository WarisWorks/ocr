import type { OcrPage } from "@/lib/ocr-types";
import { cacheKey, getCachedPage, hashBlob, setCachedPage } from "@/lib/ocr-cache";
import { isPdfFile, openPdf, renderPdfPage } from "@/lib/pdf";
import {
  checkAborted,
  createBrowserOcr,
  renderOcrImage,
  type BrowserOcr,
  type ScannerProgress,
} from "@/lib/browser-ocr";

/** Browser OCR never sends the file to a provider. PDFs are rendered one page at a time. */
export const MAX_INPUT_BYTES = 200 * 1024 * 1024;
const RENDER_LONGEST_EDGE = 2200;
// Keep legacy Mistral results separate and invalidate on model/processing changes.
// v2: Markdown structure (headings, paragraphs, tables) and skipped-line recovery.
const CACHE_VERSION = "tesseract-7-v2";

export type PageStatus = "queued" | "processing" | "done" | "error" | "cached";
export type OcrFileOptions = {
  language: string;
  /** 1-based pages to read; empty or omitted means all. */
  pages?: number[];
  pageCount?: number;
  onPageStatus?: (page: number, status: PageStatus) => void;
  onPageResult?: (page: OcrPage) => void;
  onProgress?: (progress: ScannerProgress & { page: number }) => void;
  errorMessage?: (error: unknown) => string;
  signal?: AbortSignal;
};
export type OcrFileResult = { pages: OcrPage[]; errors: string[]; fromCache: number };

export async function ocrFile(file: File, options: OcrFileOptions): Promise<OcrFileResult> {
  checkAborted(options.signal);
  const hash = await hashBlob(file);
  const pdf = isPdfFile(file);
  const count = pdf ? (options.pageCount ?? (await openPdf(file)).numPages) : 1;
  const wanted =
    pdf && options.pages?.length
      ? [...new Set(options.pages)].sort((a, b) => a - b)
      : Array.from({ length: count }, (_, i) => i + 1);
  if (wanted.some((page) => !Number.isInteger(page) || page < 1 || page > count)) {
    throw new Error("Invalid PDF page selection");
  }

  const pages: OcrPage[] = [];
  const errors: string[] = [];
  let fromCache = 0;
  let scanner: BrowserOcr | undefined;
  let startupFailed = false;
  let currentPage = 1;
  const message =
    options.errorMessage ?? ((e: unknown) => (e instanceof Error ? e.message : String(e)));
  wanted.forEach((page) => options.onPageStatus?.(page, "queued"));
  try {
    // One WASM worker avoids multiplying language-model memory on mobile devices.
    for (const pageNumber of wanted) {
      checkAborted(options.signal);
      currentPage = pageNumber;
      const key = `${CACHE_VERSION}:${cacheKey(hash, pdf ? pageNumber : null, options.language)}`;
      const cached = await getCachedPage(key);
      if (cached) {
        pages.push(cached);
        fromCache++;
        options.onPageStatus?.(pageNumber, "cached");
        options.onPageResult?.(cached);
        continue;
      }
      if (startupFailed) {
        options.onPageStatus?.(pageNumber, "error");
        continue;
      }
      options.onPageStatus?.(pageNumber, "processing");
      let canvas: HTMLCanvasElement | undefined;
      try {
        // Decode before downloading models so an unsupported image fails promptly.
        canvas = pdf
          ? await renderPdfPage(file, pageNumber, RENDER_LONGEST_EDGE)
          : await renderOcrImage(file, RENDER_LONGEST_EDGE);
        checkAborted(options.signal);
        if (!scanner) {
          try {
            scanner = await createBrowserOcr(
              options.language,
              (progress) => options.onProgress?.({ ...progress, page: currentPage }),
              options.signal,
            );
          } catch (error) {
            startupFailed = true;
            throw error;
          }
        }
        options.onProgress?.({ stage: "recognizing", progress: 0, page: pageNumber });
        const markdown = await scanner.recognize(canvas);
        checkAborted(options.signal);
        const page: OcrPage = {
          page: pageNumber,
          markdown,
          images: [],
          dimensions: { width: canvas.width, height: canvas.height, dpi: 0 },
        };
        pages.push(page);
        await setCachedPage(key, page);
        options.onPageStatus?.(pageNumber, "done");
        options.onPageResult?.(page);
      } catch (error) {
        checkAborted(options.signal);
        errors.push(pdf && !startupFailed ? `p.${pageNumber}: ${message(error)}` : message(error));
        options.onPageStatus?.(pageNumber, "error");
      } finally {
        if (canvas) {
          canvas.width = 0;
          canvas.height = 0;
        }
      }
    }
  } finally {
    await scanner?.terminate();
  }
  return { pages, errors, fromCache };
}

/** Every figure across pages, by id, for rendering and export. */
export function imagesOf(pages: OcrPage[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const page of pages) {
    for (const image of page.images) if (image.dataUrl) map[image.id] = image.dataUrl;
  }
  return map;
}

/** Join page results into the document text shown in the editor. */
export function joinPages(pages: OcrPage[]): string {
  return pages
    .map((p) => p.markdown)
    .join("\n\n")
    .trim();
}
