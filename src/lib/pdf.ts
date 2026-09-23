import type { PDFDocumentProxy } from "pdfjs-dist";

/**
 * One place that loads pdf.js, shared by thumbnails, page rendering for
 * large-PDF upload, and history thumbnails.
 *
 * The legacy build, deliberately: pdf.js 6's default build calls brand-new
 * built-ins (`Map.prototype.getOrInsertComputed`, among others) that current
 * Safari and many Android browsers do not ship yet, and page rendering throws
 * there. The legacy build carries the polyfills.
 */

type PdfJs = typeof import("pdfjs-dist");

let pdfjsPromise: Promise<PdfJs> | null = null;

export function loadPdfjs(): Promise<PdfJs> {
  if (!pdfjsPromise) {
    pdfjsPromise = (async () => {
      const pdfjs = (await import("pdfjs-dist/legacy/build/pdf.mjs")) as unknown as PdfJs;
      const workerUrl = (await import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url")).default;
      pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
      return pdfjs;
    })();
  }
  return pdfjsPromise;
}

const documents = new WeakMap<Blob, Promise<PDFDocumentProxy>>();

/** Open a PDF once per File and reuse the parsed document. */
export function openPdf(file: Blob): Promise<PDFDocumentProxy> {
  let doc = documents.get(file);
  if (!doc) {
    doc = (async () => {
      const pdfjs = await loadPdfjs();
      const data = new Uint8Array(await file.arrayBuffer());
      return pdfjs.getDocument({ data }).promise;
    })();
    documents.set(file, doc);
    doc.catch(() => documents.delete(file));
  }
  return doc;
}

/**
 * Render one page to a canvas scaled so its longest edge is `longestEdge`,
 * on a white background (JPEG has no alpha).
 */
export async function renderPdfPage(
  file: Blob,
  pageNumber: number,
  longestEdge: number,
): Promise<HTMLCanvasElement> {
  const doc = await openPdf(file);
  const page = await doc.getPage(pageNumber);
  try {
    const base = page.getViewport({ scale: 1 });
    const scale = longestEdge / Math.max(base.width, base.height);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unsupported");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    return canvas;
  } finally {
    page.cleanup();
  }
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Canvas encoding failed"))),
      type,
      quality,
    );
  });
}

export function isPdfFile(file: { name: string; type: string }): boolean {
  return file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
}
