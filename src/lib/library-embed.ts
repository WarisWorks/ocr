/**
 * In-browser query embeddings for the library's opt-in "smart search".
 *
 * Runs the same free model the pipeline used for the book chunks
 * (multilingual-e5-small, 8-bit, 384 dims) with transformers.js, so query and
 * passage vectors are comparable. The model (~120 MB) is fetched from the
 * Hugging Face CDN on first use and cached by the browser; nothing is sent to
 * our server except the resulting 384 numbers.
 */

import { EMBEDDING_DIM } from "./library";

export const LIBRARY_EMBEDDING_MODEL = "Xenova/multilingual-e5-small";

type Extractor = (
  texts: string[],
  options: { pooling: "mean"; normalize: boolean },
) => Promise<{ tolist(): number[][] }>;

type ProgressEvent = { status: string; file?: string; loaded?: number; total?: number };

let extractor: Promise<Extractor> | null = null;
const listeners = new Set<(percent: number) => void>();
const files = new Map<string, { loaded: number; total: number }>();

function report(event: ProgressEvent) {
  if (event.status !== "progress" || !event.file || !event.total) return;
  files.set(event.file, { loaded: event.loaded ?? 0, total: event.total });
  let loaded = 0;
  let total = 0;
  for (const f of files.values()) {
    loaded += f.loaded;
    total += f.total;
  }
  const percent = total ? Math.min(100, Math.round((loaded / total) * 100)) : 0;
  for (const listener of listeners) listener(percent);
}

/** Load the model (once). `onProgress` receives 0–100 while downloading. */
export function loadQueryEmbedder(onProgress?: (percent: number) => void): Promise<Extractor> {
  if (onProgress) listeners.add(onProgress);
  extractor ??= import("@huggingface/transformers")
    .then(({ pipeline, env }) => {
      env.allowLocalModels = false;
      return pipeline("feature-extraction", LIBRARY_EMBEDDING_MODEL, {
        dtype: "q8",
        progress_callback: report,
      }) as unknown as Promise<Extractor>;
    })
    .catch((error) => {
      extractor = null; // allow a retry
      throw error;
    });
  return extractor.finally(() => {
    if (onProgress) listeners.delete(onProgress);
  });
}

/** E5 is trained with role prefixes; a search is a "query". */
export async function embedLibraryQuery(
  text: string,
  onProgress?: (percent: number) => void,
): Promise<number[]> {
  const run = await loadQueryEmbedder(onProgress);
  const output = await run([`query: ${text}`], { pooling: "mean", normalize: true });
  const vector = output.tolist()[0] ?? [];
  if (vector.length !== EMBEDDING_DIM)
    throw new Error(`Expected ${EMBEDDING_DIM} dims, got ${vector.length}.`);
  return vector;
}
