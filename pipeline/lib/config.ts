/**
 * Central configuration for the digitization pipeline.
 *
 * Every value comes from the environment — Bun loads `.env` automatically, so
 * the CLIs never parse dotenv themselves. The stages need different subsets of
 * the config, so reading is split into small `require*` helpers that throw a
 * clear error naming the missing variable rather than failing deep inside an
 * API call. See `.env.example` for the full list and defaults.
 *
 * Keys are read server-side only (CLI + the admin API route) and are never
 * logged — see `log.ts`.
 */

function env(name: string): string | undefined {
  const v = process.env[name];
  return v && v.trim() ? v.trim() : undefined;
}

function num(name: string, fallback: number): number {
  const v = env(name);
  if (v === undefined) return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export class ConfigError extends Error {}

function required(name: string): string {
  const v = env(name);
  if (!v) {
    throw new ConfigError(
      `Missing required environment variable ${name}. Add it to .env (see .env.example).`,
    );
  }
  return v;
}

/** Chunking is pure and offline, so its knobs are safe to read eagerly. */
export const chunking = {
  targetTokens: num("CHUNK_TARGET_TOKENS", 650),
  overlapTokens: num("CHUNK_OVERLAP_TOKENS", 80),
  charsPerToken: num("CHARS_PER_TOKEN", 3.5),
};

export const models = {
  /** Default proofreading model — cheap, used for the bulk of pages. */
  proofread: env("CLAUDE_PROOFREAD_MODEL") ?? "claude-haiku-4-5",
  /** Pages below the confidence threshold escalate to this stronger model. */
  escalation: env("CLAUDE_ESCALATION_MODEL") ?? "claude-sonnet-4-6",
  /** QA verification model. */
  qa: env("CLAUDE_QA_MODEL") ?? "claude-sonnet-4-6",
  /** Mistral OCR model, matching the existing /api/ocr route. */
  ocr: env("MISTRAL_OCR_MODEL") ?? "mistral-ocr-latest",
};

export const thresholds = {
  /** Pages whose heuristic OCR confidence is below this escalate to Sonnet. */
  proofreadConfidence: num("PROOFREAD_CONFIDENCE_THRESHOLD", 0.8),
  /** Fraction of proofread pages routed to QA verification. */
  qaSampleRate: num("QA_SAMPLE_RATE", 0.05),
  /** QA score below this flags the page for native-speaker review. */
  qaReviewThreshold: num("QA_REVIEW_THRESHOLD", 0.85),
};

/** Hard spend ceiling for Claude usage; stages stop and mark jobs paused. */
export const budgetUsd = num("CLAUDE_BUDGET_USD", 300);

export const embedding = {
  // Default: a free open model run locally (no key, no per-use cost).
  provider: (env("EMBEDDING_PROVIDER") ?? "local").toLowerCase(),
  model: env("EMBEDDING_MODEL") ?? "Xenova/multilingual-e5-small",
  /** Must match the pgvector column dimension in the migration. */
  dim: num("EMBEDDING_DIM", 384),
};

export function requireSupabase() {
  return {
    url: required("SUPABASE_URL"),
    serviceRoleKey: required("SUPABASE_SERVICE_ROLE_KEY"),
    bucket: env("SUPABASE_STORAGE_BUCKET") ?? "digitize-originals",
  };
}

export function requireAnthropic() {
  return { apiKey: required("ANTHROPIC_API_KEY") };
}

export function requireMistral() {
  return { apiKey: required("MISTRAL_API_KEY") };
}

/** Resolve the API key for whichever embedding provider is configured. */
export function requireEmbeddingKey(): string {
  switch (embedding.provider) {
    case "local":
      return ""; // runs in-process; no key
    case "openai":
      return required("OPENAI_API_KEY");
    case "cohere":
      return required("COHERE_API_KEY");
    case "voyage":
      return required("VOYAGE_API_KEY");
    case "mistral":
      return required("MISTRAL_API_KEY");
    default:
      throw new ConfigError(
        `Unknown EMBEDDING_PROVIDER "${embedding.provider}" (expected local|openai|cohere|voyage|mistral).`,
      );
  }
}

export function adminToken(): string | undefined {
  return env("ADMIN_TOKEN");
}
