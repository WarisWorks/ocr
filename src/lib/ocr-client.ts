import type { OcrErrorResponse, OcrPage, OcrResponse } from "@/lib/ocr-types";
import { cacheKey, getCachedPage, hashBlob, setCachedPage } from "@/lib/ocr-cache";
import { canvasToBlob, isPdfFile, openPdf, renderPdfPage } from "@/lib/pdf";

/**
 * Client side of OCR: turns one file into per-page results.
 *
 *   Images          one request (downscaled first if over the upload limit)
 *   Small PDFs      one request per page, sending the PDF itself — the text
 *                   layer of a digital PDF reads better than a render of it
 *   Large PDFs      each page is rendered in the browser and sent as a JPEG.
 *                   The upload is then a few hundred KB per page instead of the
 *                   whole file every time, and a 150 MB scan works at all.
 *
 * Every page is cached locally by file hash (see `ocr-cache.ts`), retried
 * on transient failures, and reported through `onPageStatus` as it
 * goes so the UI can show live progress.
 */

export const UPLOAD_LIMIT = 20 * 1024 * 1024;
/** PDFs above this are rendered page by page in the browser. */
export const DIRECT_PDF_LIMIT = 4 * 1024 * 1024;
/** Largest file accepted at all, since big PDFs never travel whole. */
export const MAX_INPUT_BYTES = 200 * 1024 * 1024;
export const PAGE_CONCURRENCY = 3;

const RENDER_LONGEST_EDGE = 2200;

export type PageStatus = "queued" | "processing" | "done" | "error" | "cached";

export type OcrFileOptions = {
  language: string;
  /** 1-based pages to read; empty or omitted means all. */
  pages?: number[];
  /** Page count, when the caller already knows it (PDF thumbnails loaded). */
  pageCount?: number;
  onPageStatus?: (page: number, status: PageStatus) => void;
  onPageResult?: (page: OcrPage) => void;
  signal?: AbortSignal;
};

export type OcrFileResult = {
  pages: OcrPage[];
  errors: string[];
  fromCache: number;
};

export async function ocrFile(file: File, options: OcrFileOptions): Promise<OcrFileResult> {
  const hash = await hashBlob(file);

  if (!isPdfFile(file)) {
    const key = cacheKey(hash, null, options.language);
    const cached = await getCachedPage(key);
    if (cached) {
      options.onPageStatus?.(1, "cached");
      options.onPageResult?.(cached);
      return { pages: [cached], errors: [], fromCache: 1 };
    }
    options.onPageStatus?.(1, "processing");
    const upload = file.size > UPLOAD_LIMIT ? await shrinkImage(file) : file;
    const response = await request(upload, { language: options.language, signal: options.signal });
    const page = namespaceImages(
      response.pages[0] ?? { page: 1, markdown: response.text, images: [], dimensions: null },
    );
    await setCachedPage(key, page);
    options.onPageStatus?.(1, "done");
    options.onPageResult?.(page);
    return { pages: [page], errors: [], fromCache: 0 };
  }

  const count = options.pageCount ?? (await openPdf(file)).numPages;
  const wanted =
    options.pages && options.pages.length > 0
      ? options.pages
      : Array.from({ length: count }, (_, i) => i + 1);
  const renderPages = file.size > DIRECT_PDF_LIMIT;

  const results = new Map<number, OcrPage>();
  const errors: string[] = [];
  // Account limits apply to every page. Keep reading cached results, but stop
  // issuing requests once a worker learns the provider cannot accept any.
  let providerFailure: OcrRequestError | undefined;
  let fromCache = 0;
  wanted.forEach((p) => options.onPageStatus?.(p, "queued"));

  let cursor = 0;
  const worker = async () => {
    while (cursor < wanted.length) {
      if (options.signal?.aborted) return;
      const pageNumber = wanted[cursor++];
      const key = cacheKey(hash, pageNumber, options.language);
      try {
        const cached = await getCachedPage(key);
        if (cached) {
          results.set(pageNumber, cached);
          fromCache++;
          options.onPageStatus?.(pageNumber, "cached");
          options.onPageResult?.(cached);
          continue;
        }

        if (providerFailure) throw providerFailure;
        options.onPageStatus?.(pageNumber, "processing");
        let response: OcrResponse;
        if (renderPages) {
          const canvas = await renderPdfPage(file, pageNumber, RENDER_LONGEST_EDGE);
          const jpeg = await canvasToBlob(canvas, "image/jpeg", 0.85);
          const image = new File([jpeg], `${file.name}-p${pageNumber}.jpg`, { type: "image/jpeg" });
          if (providerFailure) throw providerFailure;
          response = await request(image, {
            language: options.language,
            pageNumber,
            signal: options.signal,
          });
        } else {
          response = await request(file, {
            language: options.language,
            pdfPage: pageNumber - 1,
            signal: options.signal,
          });
        }
        const page = response.pages[0] ?? {
          page: pageNumber,
          markdown: response.text,
          images: [],
          dimensions: null,
        };
        const normalized = namespaceImages({ ...page, page: pageNumber });
        results.set(pageNumber, normalized);
        await setCachedPage(key, normalized);
        options.onPageStatus?.(pageNumber, "done");
        options.onPageResult?.(normalized);
      } catch (e) {
        if (options.signal?.aborted) return;
        if (e instanceof OcrRequestError && e.code === "OCR_PROVIDER_LIMIT_ZERO") {
          if (!providerFailure) errors.push(e.message);
          providerFailure = e;
        } else {
          errors.push(`p.${pageNumber}: ${e instanceof Error ? e.message : "failed"}`);
        }
        options.onPageStatus?.(pageNumber, "error");
      }
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(PAGE_CONCURRENCY, wanted.length) }, () => worker()),
  );

  return {
    pages: wanted.map((p) => results.get(p)).filter((p): p is OcrPage => Boolean(p)),
    errors,
    fromCache,
  };
}

/**
 * Give each figure an id unique across the document.
 *
 * Mistral numbers images per request, and pages are requested one at a time,
 * so every page has its own `img-0.jpeg`. Prefixing with the page number keeps
 * them apart once pages are joined into one Markdown document.
 */
export function namespaceImages(page: OcrPage): OcrPage {
  if (!page.images.length) return page;
  let markdown = page.markdown;
  const images = page.images.map((image) => {
    if (image.id.startsWith(`p${page.page}-`)) return image;
    const id = `p${page.page}-${image.id}`;
    markdown = markdown
      .split(`](${image.id})`)
      .join(`](${id})`)
      .split(`![${image.id}]`)
      .join(`![${id}]`);
    return { ...image, id };
  });
  return { ...page, markdown, images };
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

type RequestOptions = {
  language: string;
  pdfPage?: number;
  pageNumber?: number;
  signal?: AbortSignal;
};

/** How many times the client retries a transient (429/5xx) OCR request. */
const OCR_MAX_ATTEMPTS = 3;

class OcrRequestError extends Error {
  constructor(
    message: string,
    readonly code?: OcrErrorResponse["code"],
  ) {
    super(message);
    this.name = "OcrRequestError";
  }
}

/** One call to /api/ocr, retried with backoff on rate limiting or a server error. */
async function request(file: Blob, options: RequestOptions, attempt = 0): Promise<OcrResponse> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("language", options.language);
  if (options.pdfPage !== undefined) fd.append("pages", String(options.pdfPage));
  if (options.pageNumber !== undefined) fd.append("pageNumber", String(options.pageNumber));

  const res = await fetch("/api/ocr", { method: "POST", body: fd, signal: options.signal });
  const data = (await res.json().catch(() => ({}))) as Partial<OcrResponse & OcrErrorResponse>;

  if (!res.ok) {
    const transient = data.retryable !== false && (res.status === 429 || res.status >= 500);
    if (transient && attempt < OCR_MAX_ATTEMPTS - 1) {
      // Honour the server's Retry-After, else exponential backoff (2s, 4s) with
      // jitter so retries from parallel page workers don't resynchronise.
      const base = data.retryAfterSeconds ?? 2 ** (attempt + 1);
      const wait = Math.min(15, base) * 1000 + Math.floor(Math.random() * 400);
      await new Promise((resolve) => setTimeout(resolve, wait));
      return request(file, options, attempt + 1);
    }
    throw new OcrRequestError(data.error ?? `Request failed (${res.status})`, data.code);
  }

  return {
    text: data.text ?? "",
    pageCount: data.pageCount ?? data.pages?.length ?? 0,
    pages: Array.isArray(data.pages) ? data.pages : [],
    language: data.language ?? options.language,
  };
}

/** Re-encode an oversized photo as a JPEG that fits the upload limit. */
async function shrinkImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  try {
    let edge = Math.min(4000, Math.max(bitmap.width, bitmap.height));
    for (let attempt = 0; attempt < 4; attempt++) {
      const scale = edge / Math.max(bitmap.width, bitmap.height);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await canvasToBlob(canvas, "image/jpeg", 0.88);
      if (blob.size <= UPLOAD_LIMIT) {
        return new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" });
      }
      edge = Math.round(edge * 0.75);
    }
    throw new Error("Image is too large to upload even after resizing.");
  } finally {
    bitmap.close();
  }
}
