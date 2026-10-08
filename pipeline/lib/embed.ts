/**
 * Embedding provider abstraction.
 *
 * The provider is env-configurable (EMBEDDING_PROVIDER) and called over plain
 * HTTP — no per-provider SDK — so switching vendors is a config change. The
 * default is OpenAI text-embedding-3-large (3072-dim), matching the pgvector
 * column. Returns the vectors plus a token count for usage logging (estimated
 * when the provider doesn't report one).
 */

import { embedding, requireEmbeddingKey } from "./config";
import { estimateTokens } from "./tokens";

export interface EmbedResult {
  vectors: number[][];
  tokens: number;
}

async function postJson<T>(
  url: string,
  headers: Record<string, string>,
  body: unknown,
  attempt = 0,
): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    if ((res.status === 429 || res.status >= 500) && attempt < 3) {
      await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
      return postJson<T>(url, headers, body, attempt + 1);
    }
    throw new Error(
      `Embedding provider error (${res.status}): ${(await res.text()).slice(0, 300)}`,
    );
  }
  return (await res.json()) as T;
}

interface IndexedEmbeddings {
  data: { index: number; embedding: number[] }[];
  usage?: { total_tokens?: number };
}

function estimatedTokens(texts: string[]): number {
  return texts.reduce((a, t) => a + estimateTokens(t), 0);
}

async function openai(texts: string[]): Promise<EmbedResult> {
  const data = await postJson<IndexedEmbeddings>(
    "https://api.openai.com/v1/embeddings",
    { Authorization: `Bearer ${requireEmbeddingKey()}` },
    { model: embedding.model, input: texts, dimensions: embedding.dim },
  );
  const vectors = data.data.sort((a, b) => a.index - b.index).map((d) => d.embedding);
  return { vectors, tokens: data.usage?.total_tokens ?? estimatedTokens(texts) };
}

async function cohere(texts: string[]): Promise<EmbedResult> {
  const data = await postJson<{
    embeddings?: { float?: number[][] };
    meta?: { billed_units?: { input_tokens?: number } };
  }>(
    "https://api.cohere.com/v2/embed",
    { Authorization: `Bearer ${requireEmbeddingKey()}` },
    { model: embedding.model, texts, input_type: "search_document", embedding_types: ["float"] },
  );
  return {
    vectors: data.embeddings?.float ?? [],
    tokens: data.meta?.billed_units?.input_tokens ?? estimatedTokens(texts),
  };
}

async function voyage(texts: string[]): Promise<EmbedResult> {
  const data = await postJson<IndexedEmbeddings>(
    "https://api.voyageai.com/v1/embeddings",
    { Authorization: `Bearer ${requireEmbeddingKey()}` },
    { model: embedding.model, input: texts, input_type: "document" },
  );
  const vectors = data.data.sort((a, b) => a.index - b.index).map((d) => d.embedding);
  return { vectors, tokens: data.usage?.total_tokens ?? estimatedTokens(texts) };
}

async function mistral(texts: string[]): Promise<EmbedResult> {
  const data = await postJson<IndexedEmbeddings>(
    "https://api.mistral.ai/v1/embeddings",
    { Authorization: `Bearer ${requireEmbeddingKey()}` },
    { model: embedding.model, input: texts },
  );
  const vectors = data.data.sort((a, b) => a.index - b.index).map((d) => d.embedding);
  return { vectors, tokens: data.usage?.total_tokens ?? estimatedTokens(texts) };
}

export async function embedBatch(texts: string[]): Promise<EmbedResult> {
  if (texts.length === 0) return { vectors: [], tokens: 0 };
  switch (embedding.provider) {
    case "openai":
      return openai(texts);
    case "cohere":
      return cohere(texts);
    case "voyage":
      return voyage(texts);
    case "mistral":
      return mistral(texts);
    default:
      throw new Error(`Unknown EMBEDDING_PROVIDER "${embedding.provider}".`);
  }
}

/** pgvector/halfvec text literal for an insert/update. */
export function toVectorLiteral(vector: number[]): string {
  return `[${vector.join(",")}]`;
}
