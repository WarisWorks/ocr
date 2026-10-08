import { createFileRoute } from "@tanstack/react-router";
import { CORS_HEADERS, clientKey, json, rateLimit, tooManyRequests } from "@/lib/rate-limit.server";
import type { OcrErrorResponse, OcrImage, OcrPage, OcrResponse } from "@/lib/ocr-types";

type MistralImage = {
  id?: string;
  top_left_x?: number | null;
  top_left_y?: number | null;
  bottom_right_x?: number | null;
  bottom_right_y?: number | null;
  image_base64?: string | null;
};
type MistralPage = {
  index?: number;
  markdown?: string;
  images?: MistralImage[];
  dimensions?: { dpi?: number; height?: number; width?: number } | null;
};
type MistralOcrResponse = { pages?: MistralPage[] };

const MAX_BYTES = 20 * 1024 * 1024; // 20MB

/**
 * Requests per client per minute. A PDF is read one page per request (three in
 * parallel), so this has to leave room for a long document read at speed.
 */
const MAX_REQUESTS_PER_MINUTE = 90;

/** How many times to retry Mistral OCR on a transient 429/5xx before failing. */
const MAX_OCR_ATTEMPTS = 3;

export const Route = createFileRoute("/api/ocr")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS_HEADERS }),

      POST: async ({ request }) => {
        const apiKey = process.env.MISTRAL_API_KEY;
        if (!apiKey) {
          return json({ error: "Server is missing MISTRAL_API_KEY.", retryable: false }, 500);
        }

        const limit = rateLimit(clientKey(request, "ocr"), { max: MAX_REQUESTS_PER_MINUTE });
        if (!limit.allowed) return tooManyRequests(limit);

        let form: FormData;
        try {
          form = await request.formData();
        } catch {
          return json({ error: "Invalid form data." }, 400);
        }

        const file = form.get("file");
        const language = (form.get("language") as string | null) ?? "auto";
        const includeImages = form.get("images") !== "0";
        const pagesParam = form.get("pages") as string | null;
        const selectedPages = pagesParam
          ? pagesParam
              .split(",")
              .map((p) => Number.parseInt(p.trim(), 10))
              .filter((n) => Number.isInteger(n) && n >= 0)
          : null;
        // When the client sends a single rendered page as an image, it says
        // which page of the original document that was.
        const pageOffset = Number.parseInt((form.get("pageNumber") as string | null) ?? "", 10);

        if (!(file instanceof File)) {
          return json({ error: "No file uploaded." }, 400);
        }
        if (file.size === 0) {
          return json({ error: "Uploaded file is empty." }, 400);
        }
        if (file.size > MAX_BYTES) {
          return json({ error: "File exceeds 20MB limit." }, 413);
        }

        const mime = file.type || "application/octet-stream";
        const isPdf = mime === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
        const isImage = mime.startsWith("image/");

        if (!isPdf && !isImage) {
          return json({ error: "Only images and PDF files are supported." }, 415);
        }

        const buffer = await file.arrayBuffer();
        const base64 = arrayBufferToBase64(buffer);
        const dataUrl = `data:${mime};base64,${base64}`;

        const document = isPdf
          ? { type: "document_url" as const, document_url: dataUrl }
          : { type: "image_url" as const, image_url: dataUrl };

        try {
          const payload = JSON.stringify({
            model: process.env.MISTRAL_OCR_MODEL || "mistral-ocr-latest",
            document,
            include_image_base64: includeImages,
            ...(isPdf && selectedPages && selectedPages.length > 0 ? { pages: selectedPages } : {}),
          });

          // Absorb transient Mistral rate limits (429) and 5xx with backoff,
          // honouring Retry-After, before surfacing an error to the client.
          let res: Response | null = null;
          for (let attempt = 0; attempt < MAX_OCR_ATTEMPTS; attempt++) {
            res = await fetch("https://api.mistral.ai/v1/ocr", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
              },
              body: payload,
            });
            if (res.ok) break;

            // A zero allowance is an account/model access limit, not a burst of
            // requests. Retrying it here and again in the browser cannot help.
            const zeroLimit =
              res.status === 429 && res.headers.get("x-ratelimit-limit-req-minute") === "0";
            const retryable = !zeroLimit && (res.status === 429 || res.status >= 500);
            if (!retryable || attempt === MAX_OCR_ATTEMPTS - 1) {
              const detail = await res.text();
              const retryAfterSeconds = retryable
                ? (parseRetryAfter(res) ?? (res.status === 429 ? 5 : undefined))
                : undefined;
              const failure: OcrErrorResponse = {
                error: zeroLimit
                  ? "Scanning is unavailable because the OCR service has a zero request limit. The site owner needs to check Mistral OCR access and account limits."
                  : `OCR provider error (${res.status}).`,
                ...(zeroLimit ? { code: "OCR_PROVIDER_LIMIT_ZERO" as const } : {}),
                retryable,
                ...(retryAfterSeconds ? { retryAfterSeconds } : {}),
              };
              console.warn("OCR provider rejected request", {
                status: res.status,
                code: failure.code,
                requestLimit: res.headers.get("x-ratelimit-limit-req-minute"),
                requestId: res.headers.get("x-kong-request-id"),
              });
              return json(
                {
                  ...failure,
                  detail: detail.slice(0, 500),
                },
                res.status === 429 ? 429 : 502,
                retryAfterSeconds ? { "Retry-After": String(retryAfterSeconds) } : {},
              );
            }

            const waitSeconds = parseRetryAfter(res) ?? Math.min(8, 2 ** attempt);
            await new Promise((resolve) => setTimeout(resolve, waitSeconds * 1000));
          }

          const data = (await res!.json()) as MistralOcrResponse;
          const pages = (data.pages ?? []).map((p, i) =>
            toPage(p, {
              // Mistral's index is 0-based within the document it was given.
              page: Number.isInteger(pageOffset) ? pageOffset : (p.index ?? i) + 1,
              includeImages,
            }),
          );
          const text = pages
            .map((p) => p.markdown)
            .join("\n\n")
            .trim();

          const body: OcrResponse = { text, pageCount: pages.length, pages, language };
          return json(body);
        } catch (err) {
          const message = err instanceof Error ? err.message : "Unknown error";
          return json({ error: "Failed to reach OCR provider.", detail: message }, 502);
        }
      },
    },
  },
});

/** Mistral's Retry-After header is in seconds; tolerate it missing or malformed. */
function parseRetryAfter(res: Response): number | undefined {
  const raw = res.headers.get("retry-after");
  if (!raw) return undefined;
  const seconds = Number.parseInt(raw, 10);
  return Number.isFinite(seconds) && seconds > 0 ? Math.min(30, seconds) : undefined;
}

function toPage(
  page: MistralPage,
  { page: pageNumber, includeImages }: { page: number; includeImages: boolean },
): OcrPage {
  const images: OcrImage[] = (page.images ?? []).map((image, i) => {
    const hasBox =
      typeof image.top_left_x === "number" &&
      typeof image.top_left_y === "number" &&
      typeof image.bottom_right_x === "number" &&
      typeof image.bottom_right_y === "number";
    return {
      id: image.id ?? `img-${i}.jpeg`,
      bbox: hasBox
        ? {
            x0: image.top_left_x as number,
            y0: image.top_left_y as number,
            x1: image.bottom_right_x as number,
            y1: image.bottom_right_y as number,
          }
        : null,
      dataUrl: includeImages ? toDataUrl(image.image_base64, image.id) : null,
    };
  });

  const dims = page.dimensions;
  return {
    page: pageNumber,
    markdown: (page.markdown ?? "").trim(),
    images,
    dimensions:
      dims && typeof dims.width === "number" && typeof dims.height === "number"
        ? { width: dims.width, height: dims.height, dpi: dims.dpi ?? 0 }
        : null,
  };
}

/** Mistral sends either a full data URL or bare base64, depending on version. */
function toDataUrl(value: string | null | undefined, id?: string): string | null {
  if (!value) return null;
  if (value.startsWith("data:")) return value;
  const ext = (id?.split(".").pop() ?? "jpeg").toLowerCase();
  const mime = ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "image/jpeg";
  return `data:${mime};base64,${value}`;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  // btoa is available in the Worker runtime.
  return btoa(binary);
}
