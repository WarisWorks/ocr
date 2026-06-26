import { createFileRoute } from "@tanstack/react-router";

type OcrPage = { index?: number; markdown?: string };
type MistralOcrResponse = { pages?: OcrPage[] };

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
} as const;

const MAX_BYTES = 20 * 1024 * 1024; // 20MB

export const Route = createFileRoute("/api/ocr")({
  server: {
    handlers: {
      OPTIONS: async () =>
        new Response(null, { status: 204, headers: CORS_HEADERS }),

      POST: async ({ request }) => {
        const apiKey = process.env.MISTRAL_API_KEY;
        if (!apiKey) {
          return json({ error: "Server is missing MISTRAL_API_KEY." }, 500);
        }

        let form: FormData;
        try {
          form = await request.formData();
        } catch {
          return json({ error: "Invalid form data." }, 400);
        }

        const file = form.get("file");
        const language = (form.get("language") as string | null) ?? "auto";
        const pagesParam = form.get("pages") as string | null;
        const selectedPages = pagesParam
          ? pagesParam
              .split(",")
              .map((p) => Number.parseInt(p.trim(), 10))
              .filter((n) => Number.isInteger(n) && n >= 0)
          : null;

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
          const res = await fetch("https://api.mistral.ai/v1/ocr", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model: "mistral-ocr-latest",
              document,
              include_image_base64: false,
              ...(isPdf && selectedPages && selectedPages.length > 0
                ? { pages: selectedPages }
                : {}),
            }),
          });

          if (!res.ok) {
            const detail = await res.text();
            return json(
              { error: `OCR provider error (${res.status}).`, detail: detail.slice(0, 500) },
              502,
            );
          }

          const data = (await res.json()) as MistralOcrResponse;
          const pages = data.pages ?? [];
          const text = pages
            .map((p) => p.markdown ?? "")
            .join("\n\n")
            .trim();

          return json({ text, pages: pages.length, language });
        } catch (err) {
          const message = err instanceof Error ? err.message : "Unknown error";
          return json({ error: "Failed to reach OCR provider.", detail: message }, 502);
        }
      },
    },
  },
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...CORS_HEADERS },
  });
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
