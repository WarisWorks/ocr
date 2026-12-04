/**
 * Embedding provider abstraction.
 *
 * The provider is env-configurable (EMBEDDING_PROVIDER). The default, `local`,
 * runs the open multilingual-e5-small model (384-dim) in-process with
 * transformers.js: free, no API key, no text leaves the machine. Paid providers
 * are called over plain HTTP — no per-provider SDK — so switching is a config
 * change (plus the column dimension; see migrations/0001_init.sql). Returns the
 * vectors plus a token count for usage logging (estimated when not reported).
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

/**
 * E5 models are trained with role prefixes: stored text is a "passage", a
 * search is a "query". Omitting them measurably hurts retrieval.
 */
export function e5Input(text: string, role: "passage" | "query"): string {
  return `${role}: ${text}`;
}

type Extractor = (
  texts: string[],
  options: { pooling: "mean"; normalize: boolean },
) => Promise<{ tolist(): number[][] }>;
let extractor: Promise<Extractor> | null = null;

async function local(texts: string[], role: "passage" | "query" = "passage"): Promise<EmbedResult> {
  extractor ??= import("@huggingface/transformers").then(
    ({ pipeline }) =>
      pipeline("feature-extraction", embedding.model, {
        dtype: "q8",
      }) as unknown as Promise<Extractor>,
  );
  const run = await extractor;
  const output = await run(
    texts.map((t) => e5Input(t, role)),
    { pooling: "mean", normalize: true },
  );
  return { vectors: output.tolist(), tokens: estimatedTokens(texts) };
}

export async function embedBatch(texts: string[]): Promise<EmbedResult> {
  if (texts.length === 0) return { vectors: [], tokens: 0 };
  switch (embedding.provider) {
    case "local":
      return local(texts);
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

/**
 * Embed a search query. Only the local E5 model distinguishes queries from
 * passages; the paid providers' query and document embeddings are the same call.
 */
export async function embedQuery(text: string): Promise<number[]> {
  const { vectors } =
    embedding.provider === "local" ? await local([text], "query") : await embedBatch([text]);
  return vectors[0]!;
}

/** pgvector text literal for an insert/update. */
export function toVectorLiteral(vector: number[]): string {
  return `[${vector.join(",")}]`;
}
