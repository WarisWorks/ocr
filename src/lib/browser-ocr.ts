import type { Worker as OcrWorker } from "tesseract.js";
import { needsSecondRead, polarityBinarizedCanvas, secondIsBetter } from "@/lib/ocr-retry";
import { recoverMissedLines } from "@/lib/ocr-layout/recovery";
import { pageMarkdown, type TesseractPage } from "@/lib/ocr-structure";

/** The combined mode is explicit: Tesseract does not auto-detect every language. */
export const BROWSER_OCR_LANGUAGES: Record<string, string> = {
  auto: "uig+eng",
  en: "eng",
  es: "spa",
  fr: "fra",
  de: "deu",
  it: "ita",
  pt: "por",
  nl: "nld",
  ar: "ara",
  zh: "chi_sim",
  ja: "jpn",
  ko: "kor",
  ru: "rus",
  hi: "hin",
  tr: "tur",
  uz: "uzb",
  kk: "kaz",
  ug: "uig",
};

export type ScannerProgress = { stage: "loading" | "recognizing"; progress: number };
export type BrowserOcr = {
  recognize: (canvas: HTMLCanvasElement) => Promise<string>;
  terminate: () => Promise<void>;
};

export class BrowserOcrError extends Error {
  constructor(
    readonly code: "ocrDownloadFailed" | "ocrImageUnreadable" | "ocrReadingFailed",
    options?: ErrorOptions,
  ) {
    super(
      {
        ocrDownloadFailed:
          "Could not prepare the scanner. Check your internet connection and try again.",
        ocrImageUnreadable: "This browser could not open the image. Try a PNG or JPEG file.",
        ocrReadingFailed: "Could not read this page. Try a clearer scan or a different language.",
      }[code],
      options,
    );
  }
}

export function checkAborted(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException("Scanning cancelled", "AbortError");
}

/** One lazy worker per document; reuse across pages, then release its WASM memory. */
export async function createBrowserOcr(
  language: string,
  onProgress?: (progress: ScannerProgress) => void,
  signal?: AbortSignal,
): Promise<BrowserOcr> {
  checkAborted(signal);
  const languages = BROWSER_OCR_LANGUAGES[language];
  if (!Object.hasOwn(BROWSER_OCR_LANGUAGES, language))
    throw new Error(`Unsupported OCR language: ${language}`);
  onProgress?.({ stage: "loading", progress: 0 });
  const [{ createWorker, OEM, PSM }, { default: workerPath }] = await Promise.all([
    import("tesseract.js"),
    import("tesseract.js/dist/worker.min.js?url"),
  ]).catch((cause: unknown) => {
    throw new BrowserOcrError("ocrDownloadFailed", { cause });
  });
  checkAborted(signal);

  let worker: OcrWorker | undefined;
  let finished = false;
  let initializing = true;
  let rejectPending: (reason: unknown) => void = () => {};
  // Tesseract can report a language-download error without settling createWorker.
  // Race its error handler/timeout as well, so the UI always leaves loading.
  const failure = new Promise<never>((_, reject) => {
    rejectPending = reject;
  });
  const abort = () => {
    rejectPending(new DOMException("Scanning cancelled", "AbortError"));
    void worker?.terminate();
  };
  signal?.addEventListener("abort", abort, { once: true });
  const timeout = setTimeout(
    () => rejectPending(new BrowserOcrError("ocrDownloadFailed")),
    180_000,
  );

  try {
    const pending = createWorker(languages, OEM.LSTM_ONLY, {
      workerPath,
      // Pinned public runtime/models: only asset downloads, never document uploads.
      corePath: "https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0",
      cacheMethod: "write",
      logger: ({ status, progress }) =>
        onProgress?.({
          stage: status === "recognizing text" ? "recognizing" : "loading",
          progress: Math.max(0, Math.min(1, progress)),
        }),
      errorHandler: (cause: unknown) => {
        if (initializing) rejectPending(new BrowserOcrError("ocrDownloadFailed", { cause }));
      },
    });
    void pending.then(
      (ready) => {
        if (finished) void ready.terminate();
      },
      () => {},
    );
    worker = await Promise.race([pending, failure]);
    clearTimeout(timeout);
    await Promise.race([worker.setParameters({ tessedit_pageseg_mode: PSM.AUTO }), failure]);
    initializing = false;
    return {
      recognize: async (canvas) => {
        checkAborted(signal);
        try {
          // Word boxes are needed for layout: re-reading lines Tesseract skipped,
          // then headings, paragraphs and tables as Markdown.
          const read = async (image: HTMLCanvasElement) => {
            const { data } = await Promise.race([
              worker!.recognize(image, {}, { text: true, blocks: true }),
              failure,
            ]);
            return Promise.race([
              recoverMissedLines(worker!, image, data, { restorePsm: PSM.AUTO }),
              failure,
            ]);
          };
          let page = await read(canvas);
          // Pale text on a coloured page can threshold to nothing; read a
          // region-by-region binarised copy too and keep the better read.
          if (needsSecondRead(page.text)) {
            checkAborted(signal);
            const second = await read(polarityBinarizedCanvas(canvas));
            if (secondIsBetter(page, second)) page = second;
          }
          return pageMarkdown(page as unknown as TesseractPage, languages);
        } catch (cause) {
          checkAborted(signal);
          throw new BrowserOcrError("ocrReadingFailed", { cause });
        }
      },
      terminate: async () => {
        finished = true;
        signal?.removeEventListener("abort", abort);
        await worker?.terminate();
      },
    };
  } catch (cause) {
    finished = true;
    signal?.removeEventListener("abort", abort);
    await worker?.terminate();
    if (signal?.aborted) checkAborted(signal);
    throw cause instanceof BrowserOcrError
      ? cause
      : new BrowserOcrError("ocrDownloadFailed", { cause });
  } finally {
    clearTimeout(timeout);
  }
}

/** Decode and cap photo size before WASM allocation, with a white alpha background. */
export async function renderOcrImage(file: Blob, longestEdge: number): Promise<HTMLCanvasElement> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch (cause) {
    throw new BrowserOcrError("ocrImageUnreadable", { cause });
  }
  try {
    const scale = Math.min(1, longestEdge / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new BrowserOcrError("ocrImageUnreadable");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    bitmap.close();
  }
}
