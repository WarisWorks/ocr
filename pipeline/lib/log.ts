/**
 * Minimal, safe logging for the CLIs.
 *
 * Two rules enforced here by convention: never write full page text to stdout
 * (it's user content — log counts and ids instead), and never log API keys. Use
 * `preview()` if you need a tiny, bounded sample for debugging.
 */

const stamp = () => new Date().toISOString().slice(11, 19);

export const log = {
  info: (msg: string) => console.log(`[${stamp()}] ${msg}`),
  step: (msg: string) => console.log(`\n[${stamp()}] ▶ ${msg}`),
  warn: (msg: string) => console.warn(`[${stamp()}] ⚠ ${msg}`),
  error: (msg: string) => console.error(`[${stamp()}] ✖ ${msg}`),
  done: (msg: string) => console.log(`[${stamp()}] ✓ ${msg}`),
};

/** A bounded, single-line sample of text — never the whole thing. */
export function preview(text: string | null | undefined, max = 32): string {
  if (!text) return "∅";
  const clean = text.replace(/\s+/g, " ").trim();
  return `${clean.slice(0, max)}${clean.length > max ? "…" : ""} (${text.length} chars)`;
}

export function fail(message: string): never {
  log.error(message);
  process.exit(1);
}
