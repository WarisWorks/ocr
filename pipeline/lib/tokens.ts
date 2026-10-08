/**
 * Offline token estimation.
 *
 * The cost estimator must run *before* any API call (a hard requirement), so it
 * cannot use a provider's `count_tokens` endpoint. Instead we approximate from
 * character count. Uyghur Arabic script packs fewer characters per token than
 * English prose, so the default ratio is deliberately conservative; override it
 * with CHARS_PER_TOKEN once a real corpus has been measured.
 *
 * The same estimator drives chunk sizing, which keeps chunking deterministic
 * and unit-testable (no network, no tokenizer dependency).
 */

import { chunking } from "./config";

export function estimateTokens(text: string, charsPerToken = chunking.charsPerToken): number {
  if (!text) return 0;
  // Collapse runs of whitespace so layout noise doesn't inflate the estimate.
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return 0;
  return Math.max(1, Math.ceil(normalized.length / charsPerToken));
}
