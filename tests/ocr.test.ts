import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from "bun:test";
import { ocrFile, PAGE_CONCURRENCY, type PageStatus } from "../src/lib/ocr-client";
import * as cache from "../src/lib/ocr-cache";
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

function mockFetch(implementation: (...args: Parameters<typeof fetch>) => Promise<Response>) {
  return spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(implementation, { preconnect() {} }),
  );
}

describe("OCR provider failures", () => {
  test("a zero provider allowance reaches the image UI after one attempt at each layer", async () => {
    let browserCalls = 0;
    let providerCalls = 0;
    let failure: Response | undefined;
    mockFetch(async (input, init) => {
      if (input === "/api/ocr") {
        browserCalls++;
        const response = await postOcr(new Request("http://localhost/api/ocr", init));
        failure = response.clone();
        return response;
      }
      providerCalls++;
      return Response.json(
        { message: "Rate limit exceeded", type: "rate_limited", code: "1300" },
        { status: 429, headers: { "x-ratelimit-limit-req-minute": "0", "Retry-After": "30" } },
      );
    });

    await expect(ocrFile(image(), { language: "auto" })).rejects.toThrow("zero request limit");
    expect(browserCalls).toBe(1);
    expect(providerCalls).toBe(1);
    expect(failure?.status).toBe(429);
    expect(failure?.headers.has("Retry-After")).toBe(false);
    expect(await failure?.json()).toMatchObject({
      code: "OCR_PROVIDER_LIMIT_ZERO",
      retryable: false,
    });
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

  test("a PDF stops new provider requests after a zero allowance and preserves cached pages", async () => {
    const cachedPage = { page: 12, markdown: "Cached text", images: [], dimensions: null };
    spyOn(cache, "getCachedPage").mockImplementation(async (key) =>
      key.split(":")[1] === "12" ? cachedPage : null,
    );
    const statuses = new Map<number, PageStatus>();
    let providerCalls = 0;
    mockFetch(async (input, init) => {
      if (input === "/api/ocr") {
        return postOcr(new Request("http://localhost/api/ocr", init));
      }
      providerCalls++;
      return Response.json(
        { message: "Rate limit exceeded" },
        { status: 429, headers: { "x-ratelimit-limit-req-minute": "0" } },
      );
    });

    const result = await ocrFile(pdf(), {
      language: "auto",
      pageCount: 12,
      onPageStatus: (page, status) => statuses.set(page, status),
    });
    expect(providerCalls).toBeGreaterThan(0);
    expect(providerCalls).toBeLessThanOrEqual(PAGE_CONCURRENCY);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toContain("zero request limit");
    expect(result.pages).toEqual([cachedPage]);
    expect(result.fromCache).toBe(1);
    expect(statuses.get(12)).toBe("cached");
    for (let page = 1; page < 12; page++) expect(statuses.get(page)).toBe("error");
  });

  test("a PDF keeps successful in-flight pages when another page reports a zero allowance", async () => {
    mockFetch(async (_input, init) => {
      const page = Number((init?.body as FormData).get("pages")) + 1;
      if (page === 1 || page === 3) {
        return Response.json({ text: `Page ${page} text`, pages: [], pageCount: 1 });
      }
      return Response.json(
        { error: "Zero allowance", code: "OCR_PROVIDER_LIMIT_ZERO", retryable: false },
        { status: 429 },
      );
    });

    const result = await ocrFile(pdf(), { language: "auto", pageCount: 6 });
    expect(result.pages.map((page) => page.page)).toEqual([1, 3]);
    expect(result.pages.map((page) => page.markdown)).toEqual(["Page 1 text", "Page 3 text"]);
    expect(result.errors).toEqual(["Zero allowance"]);
  });

  test("a page-specific PDF failure does not prevent other pages from scanning", async () => {
    const api = mockFetch(async (_input, init) => {
      const page = Number((init?.body as FormData).get("pages")) + 1;
      return page === 2
        ? Response.json({ error: "Invalid page", retryable: false }, { status: 400 })
        : Response.json({ text: `Page ${page} text`, pages: [], pageCount: 1 });
    });

    const result = await ocrFile(pdf(), { language: "auto", pageCount: 5 });
    expect(api).toHaveBeenCalledTimes(5);
    expect(result.pages.map((page) => page.page)).toEqual([1, 3, 4, 5]);
    expect(result.errors).toEqual(["p.2: Invalid page"]);
  });

  test("the browser still recovers from a transient API 429 without failure metadata", async () => {
    const api = spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        Response.json({ error: "Too many requests", retryAfterSeconds: 0 }, { status: 429 }),
      )
      .mockResolvedValueOnce(Response.json({ text: "Recovered text", pages: [], pageCount: 1 }));

    const result = await ocrFile(image(), { language: "auto" });
    expect(result.pages[0]?.markdown).toBe("Recovered text");
    expect(api).toHaveBeenCalledTimes(2);
  });

  test("missing server configuration is not retried by the image client", async () => {
    delete process.env.MISTRAL_API_KEY;
    const api = mockFetch(async (input, init) => {
      if (input !== "/api/ocr")
        throw new Error("A provider request must not be made without a key");
      return postOcr(new Request("http://localhost/api/ocr", init));
    });

    await expect(ocrFile(image(), { language: "auto" })).rejects.toThrow("MISTRAL_API_KEY");
    expect(api).toHaveBeenCalledTimes(1);
  });

  test("the web API honors the configured OCR model", async () => {
    process.env.MISTRAL_OCR_MODEL = "mistral-ocr-2512";
    const provider = spyOn(globalThis, "fetch").mockResolvedValueOnce(success());

    const response = await postOcr(request());
    expect(response.status).toBe(200);
    expect(JSON.parse(String(provider.mock.calls[0]?.[1]?.body)).model).toBe("mistral-ocr-2512");
  });
});
