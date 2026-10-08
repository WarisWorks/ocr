import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from "bun:test";
import { ocrFile, type PageStatus } from "../src/lib/ocr-client";
import * as cache from "../src/lib/ocr-cache";
import * as browser from "../src/lib/browser-ocr";
import * as pdfRenderer from "../src/lib/pdf";
import type { OcrPage } from "../src/lib/ocr-types";
import { Route } from "../src/routes/api/ocr";

const originalKey = process.env.MISTRAL_API_KEY;
const originalModel = process.env.MISTRAL_OCR_MODEL;
beforeEach(() => {
  process.env.MISTRAL_API_KEY = "test-only-key";
  delete process.env.MISTRAL_OCR_MODEL;
  spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  mock.restore();
  if (originalKey === undefined) delete process.env.MISTRAL_API_KEY;
  else process.env.MISTRAL_API_KEY = originalKey;
  if (originalModel === undefined) delete process.env.MISTRAL_OCR_MODEL;
  else process.env.MISTRAL_OCR_MODEL = originalModel;
});
function image() {
  return new File(["test image"], "scan.png", { type: "image/png" });
}
function pdf() {
  return new File(["test pdf"], "book.pdf", { type: "application/pdf" });
}
async function postOcr(request: Request) {
  const handlers = Route.options.server?.handlers;
  if (!handlers || typeof handlers === "function") throw new Error("OCR handlers are missing");
  const handler = handlers.POST;
  if (typeof handler !== "function") throw new Error("OCR POST handler is missing");
  const response = await handler({ request } as Parameters<typeof handler>[0]);
  if (!(response instanceof Response)) throw new Error("OCR handler did not return a response");
  return response;
}
function request() {
  const body = new FormData();
  body.append("file", image());
  return new Request("http://localhost/api/ocr", { method: "POST", body });
}
function success() {
  return Response.json({ pages: [{ index: 0, markdown: "Recognized text" }] });
}

// Rendering and WASM are browser boundaries; exercise orchestration with a worker double.
function scannerFixture() {
  const stored = new Map<string, OcrPage>();
  spyOn(cache, "hashBlob").mockResolvedValue("fixture-hash");
  const readCache = spyOn(cache, "getCachedPage").mockImplementation(
    async (key) => stored.get(key) ?? null,
  );
  const writeCache = spyOn(cache, "setCachedPage").mockImplementation(async (key, page) => {
    stored.set(key, page);
  });
  const canvases: HTMLCanvasElement[] = [];
  const canvas = (page = 1) => {
    const result = { width: 100 * page, height: 200 } as HTMLCanvasElement;
    canvases.push(result);
    return result;
  };
  spyOn(browser, "renderOcrImage").mockImplementation(async () => canvas());
  const render = spyOn(pdfRenderer, "renderPdfPage").mockImplementation(async (_file, page) =>
    canvas(page),
  );
  const recognize = mock(async (input: HTMLCanvasElement) => `Page ${input.width / 100} text`);
  const terminate = mock(async () => {});
  const create = spyOn(browser, "createBrowserOcr").mockResolvedValue({ recognize, terminate });
  const network = spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(
      async () => {
        throw new Error("OCR must not upload files");
      },
      { preconnect() {} },
    ),
  );
  return { stored, readCache, writeCache, canvases, render, recognize, terminate, create, network };
}

describe("free browser OCR", () => {
  test("an image scans without a provider key or API call and releases its resources", async () => {
    delete process.env.MISTRAL_API_KEY;
    const fixture = scannerFixture();
    const statuses: PageStatus[] = [];
    const result = await ocrFile(image(), {
      language: "auto",
      onPageStatus: (_page, status) => statuses.push(status),
    });
    expect(result.pages[0]?.markdown).toBe("Page 1 text");
    expect(statuses).toEqual(["queued", "processing", "done"]);
    expect(fixture.create.mock.calls[0]?.[0]).toBe("auto");
    expect(fixture.network).not.toHaveBeenCalled();
    expect(fixture.terminate).toHaveBeenCalledTimes(1);
    expect(fixture.canvases[0]?.width).toBe(0);
  });

  test("a repeat uses a language/version-specific local cache without starting WASM", async () => {
    const fixture = scannerFixture();
    await ocrFile(image(), { language: "ug" });
    const result = await ocrFile(image(), { language: "ug" });
    expect(result.fromCache).toBe(1);
    expect(fixture.create).toHaveBeenCalledTimes(1);
    expect(fixture.writeCache.mock.calls[0]?.[0]).toBe("tesseract-7-v1:fixture-hash:all:ug");
    await ocrFile(image(), { language: "en" });
    expect(fixture.create).toHaveBeenCalledTimes(2);
    expect(fixture.stored.size).toBe(2);
  });

  test("PDF selection is deduplicated, sorted, streamed and processed with one worker", async () => {
    const fixture = scannerFixture();
    const streamed: number[] = [];
    const result = await ocrFile(pdf(), {
      language: "ug",
      pageCount: 5,
      pages: [5, 2, 2],
      onPageResult: (page) => streamed.push(page.page),
    });
    expect(result.pages.map((page) => page.page)).toEqual([2, 5]);
    expect(streamed).toEqual([2, 5]);
    expect(fixture.render.mock.calls.map((call) => call[1])).toEqual([2, 5]);
    expect(fixture.create).toHaveBeenCalledTimes(1);
    expect(fixture.terminate).toHaveBeenCalledTimes(1);
    expect(fixture.network).not.toHaveBeenCalled();
  });

  test("a page read failure keeps other PDF results and marks the failed page", async () => {
    const fixture = scannerFixture();
    fixture.recognize.mockImplementation(async (canvas) => {
      if (canvas.width === 200) throw new Error("Unreadable page");
      return `Page ${canvas.width / 100} text`;
    });
    const statuses = new Map<number, PageStatus>();
    const result = await ocrFile(pdf(), {
      language: "en",
      pageCount: 3,
      onPageStatus: (page, status) => statuses.set(page, status),
    });
    expect(result.pages.map((page) => page.page)).toEqual([1, 3]);
    expect(result.errors).toEqual(["p.2: Unreadable page"]);
    expect(statuses.get(2)).toBe("error");
    expect(fixture.terminate).toHaveBeenCalledTimes(1);
  });

  test("a model startup failure is reported once while later cached pages survive", async () => {
    const fixture = scannerFixture();
    const cached = { page: 4, markdown: "Cached", images: [], dimensions: null };
    fixture.stored.set("tesseract-7-v1:fixture-hash:4:ug", cached);
    fixture.create.mockImplementation(async () => {
      throw new browser.BrowserOcrError("ocrDownloadFailed");
    });
    const result = await ocrFile(pdf(), {
      language: "ug",
      pageCount: 4,
      errorMessage: () => "Localized download error",
    });
    expect(result.errors).toEqual(["Localized download error"]);
    expect(result.pages).toEqual([cached]);
    expect(result.fromCache).toBe(1);
    expect(fixture.create).toHaveBeenCalledTimes(1);
    expect(fixture.render).toHaveBeenCalledTimes(1);
  });

  test("cancellation cleans up the worker and never caches an interrupted page", async () => {
    const fixture = scannerFixture();
    const controller = new AbortController();
    fixture.recognize.mockImplementation(async () => {
      controller.abort();
      return "Interrupted";
    });
    await expect(ocrFile(image(), { language: "en", signal: controller.signal })).rejects.toThrow(
      "Scanning cancelled",
    );
    expect(fixture.writeCache).not.toHaveBeenCalled();
    expect(fixture.terminate).toHaveBeenCalledTimes(1);
    expect(fixture.canvases[0]?.width).toBe(0);
  });

  test("invalid page selections fail before recognition or rendering", async () => {
    const fixture = scannerFixture();
    await expect(ocrFile(pdf(), { language: "en", pageCount: 2, pages: [3] })).rejects.toThrow(
      "Invalid PDF page selection",
    );
    expect(fixture.create).not.toHaveBeenCalled();
    expect(fixture.render).not.toHaveBeenCalled();
  });
});

describe("optional Mistral OCR API", () => {
  test("a zero provider allowance is nonretryable and performs one provider call", async () => {
    const provider = spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json(
        { message: "Rate limit exceeded", code: "1300" },
        { status: 429, headers: { "x-ratelimit-limit-req-minute": "0", "Retry-After": "30" } },
      ),
    );
    const response = await postOcr(request());
    expect(response.status).toBe(429);
    expect(response.headers.has("Retry-After")).toBe(false);
    expect(await response.json()).toMatchObject({
      code: "OCR_PROVIDER_LIMIT_ZERO",
      retryable: false,
    });
    expect(provider).toHaveBeenCalledTimes(1);
  });

  test("a temporary provider 429 with a positive allowance retries and returns page text", async () => {
    const provider = spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        Response.json(
          { message: "Rate limit exceeded" },
          { status: 429, headers: { "x-ratelimit-limit-req-minute": "10", "Retry-After": "1" } },
        ),
      )
      .mockResolvedValueOnce(success());

    const response = await postOcr(request());
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ text: "Recognized text", pageCount: 1 });
    expect(provider).toHaveBeenCalledTimes(2);
  });

  test("missing configuration returns a nonretryable error without contacting the provider", async () => {
    delete process.env.MISTRAL_API_KEY;
    const provider = spyOn(globalThis, "fetch").mockImplementation(
      Object.assign(
        async () => {
          throw new Error("No request allowed");
        },
        { preconnect() {} },
      ),
    );
    const response = await postOcr(request());
    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({ retryable: false });
    expect(provider).not.toHaveBeenCalled();
  });

  test("the web API honors the configured OCR model", async () => {
    process.env.MISTRAL_OCR_MODEL = "mistral-ocr-2512";
    const provider = spyOn(globalThis, "fetch").mockResolvedValueOnce(success());

    const response = await postOcr(request());
    expect(response.status).toBe(200);
    expect(JSON.parse(String(provider.mock.calls[0]?.[1]?.body)).model).toBe("mistral-ocr-2512");
  });
});
