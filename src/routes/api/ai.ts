import { createFileRoute } from "@tanstack/react-router";
import { CORS_HEADERS, clientKey, json, rateLimit, tooManyRequests } from "@/lib/rate-limit.server";
import {
  MAX_AI_INPUT,
  buildPrompt,
  isAiAction,
  stripFence,
  type AiRequest,
  type AiResponse,
} from "@/lib/ai-actions";

type ChatResponse = {
  choices?: Array<{ message?: { content?: string | null } }>;
  model?: string;
};

/** AI actions are heavier than OCR calls; fewer per minute per client. */
const MAX_REQUESTS_PER_MINUTE = 12;

const TIMEOUT_MS = 60_000;

export const Route = createFileRoute("/api/ai")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS_HEADERS }),

      POST: async ({ request }) => {
        const apiKey = process.env.MISTRAL_API_KEY;
        if (!apiKey) {
          return json({ error: "Server is missing MISTRAL_API_KEY." }, 500);
        }

        const limit = rateLimit(clientKey(request, "ai"), { max: MAX_REQUESTS_PER_MINUTE });
        if (!limit.allowed) return tooManyRequests(limit);

        let body: Partial<AiRequest>;
        try {
          body = (await request.json()) as Partial<AiRequest>;
        } catch {
          return json({ error: "Request body is not valid JSON." }, 400);
        }

        if (!isAiAction(body.action)) {
          return json({ error: "Unknown action." }, 400);
        }
        const text = typeof body.text === "string" ? body.text.trim() : "";
        if (!text) return json({ error: "There is no text to work on." }, 400);
        if (text.length > MAX_AI_INPUT) {
          return json(
            {
              error: `Text is too long for this action (max ${MAX_AI_INPUT.toLocaleString()} characters).`,
            },
            413,
          );
        }

        if (body.action === "answer" && !clean(body.question, 500)) {
          return json({ error: "A question is required." }, 400);
        }

        const prompt = buildPrompt({
          action: body.action,
          text,
          targetLanguage: clean(body.targetLanguage),
          sourceLanguage: clean(body.sourceLanguage),
          fields: clean(body.fields, 500),
          hints: clean(body.hints, 2000),
          question: clean(body.question, 500),
        });

        const model = process.env.MISTRAL_CHAT_MODEL || "mistral-small-latest";

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
        try {
          const res = await fetch("https://api.mistral.ai/v1/chat/completions", {
            method: "POST",
            signal: controller.signal,
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model,
              temperature:
                body.action === "fix" || body.action === "extract" || body.action === "answer"
                  ? 0
                  : 0.3,
              messages: [
                { role: "system", content: prompt.system },
                { role: "user", content: prompt.user },
              ],
              ...(prompt.json ? { response_format: { type: "json_object" } } : {}),
            }),
          });

          if (!res.ok) {
            const detail = await res.text();
            return json(
              { error: `AI provider error (${res.status}).`, detail: detail.slice(0, 300) },
              res.status === 429 ? 429 : 502,
            );
          }

          const data = (await res.json()) as ChatResponse;
          const output = stripFence(data.choices?.[0]?.message?.content ?? "");
          const response: AiResponse = { text: output, model: data.model ?? model };

          if (prompt.json) {
            try {
              const parsed = JSON.parse(output) as unknown;
              response.data =
                parsed && typeof parsed === "object" && !Array.isArray(parsed)
                  ? (parsed as Record<string, unknown>)
                  : null;
            } catch {
              response.data = null;
            }
          }

          return json(response);
        } catch (err) {
          const aborted = err instanceof Error && err.name === "AbortError";
          return json(
            { error: aborted ? "The AI request timed out." : "Failed to reach the AI provider." },
            aborted ? 504 : 502,
          );
        } finally {
          clearTimeout(timer);
        }
      },
    },
  },
});

/** Accept only short plain strings from the client for prompt parameters. */
function clean(value: unknown, max = 60): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value
    .replace(/[\r\n]+/g, " ")
    .trim()
    .slice(0, max);
  return trimmed || undefined;
}
