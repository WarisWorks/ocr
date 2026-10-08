/**
 * Sentence-aware chunking for embedding.
 *
 * Requirements (from the task): ~500–800 tokens per chunk, with overlap, and
 * **never split mid-sentence**, while keeping document metadata and the source
 * page range on every chunk.
 *
 * Approach: split each page into paragraphs, then sentences (handling both Latin
 * and Uyghur/Arabic terminators), and greedily pack whole sentences up to the
 * target. When a chunk is flushed, its trailing sentences (up to the overlap
 * budget) seed the next chunk, so adjacent chunks share context. A sentence
 * longer than the target becomes its own chunk rather than being split.
 *
 * Everything here is pure and deterministic — no network, no tokenizer
 * dependency — so it is unit-tested directly.
 */

import { chunking } from "./config";
import { estimateTokens } from "./tokens";

export interface PageText {
  page_number: number;
  text: string;
}

export interface ChunkOptions {
  targetTokens?: number;
  overlapTokens?: number;
  charsPerToken?: number;
}

export interface Chunk {
  chunk_index: number;
  content: string;
  token_count: number;
  page_start: number;
  page_end: number;
}

interface Sentence {
  text: string;
  page: number;
  tokens: number;
}

/** Sentence terminators: Latin plus Uyghur/Arabic full stop and question mark. */
const TERMINATORS = ".!?؟۔";

/** Split a paragraph into sentences, keeping terminating punctuation attached. */
export function splitSentences(paragraph: string): string[] {
  const text = paragraph.trim();
  if (!text) return [];
  // A sentence is a run of non-terminators ending in one-or-more terminators,
  // or a trailing run with no terminator at all (end of paragraph).
  const re = new RegExp(`[^${TERMINATORS}]*[${TERMINATORS}]+|[^${TERMINATORS}]+$`, "gu");
  const matches = text.match(re);
  if (!matches) return [text];
  return matches.map((s) => s.trim()).filter((s) => s.length > 0);
}

function toSentences(pages: PageText[], charsPerToken: number): Sentence[] {
  const out: Sentence[] = [];
  for (const page of pages) {
    // Paragraph boundaries (blank lines) are preserved as sentence boundaries.
    for (const paragraph of page.text.split(/\n{2,}/)) {
      for (const text of splitSentences(paragraph)) {
        out.push({ text, page: page.page_number, tokens: estimateTokens(text, charsPerToken) });
      }
    }
  }
  return out;
}

export function chunkPages(pages: PageText[], opts: ChunkOptions = {}): Chunk[] {
  const target = opts.targetTokens ?? chunking.targetTokens;
  const overlap = opts.overlapTokens ?? chunking.overlapTokens;
  const charsPerToken = opts.charsPerToken ?? chunking.charsPerToken;

  const sentences = toSentences(pages, charsPerToken);
  const chunks: Chunk[] = [];
  let current: Sentence[] = [];
  let currentTokens = 0;

  const flush = () => {
    if (current.length === 0) return;
    chunks.push({
      chunk_index: chunks.length,
      content: current.map((s) => s.text).join(" "),
      token_count: current.reduce((a, s) => a + s.tokens, 0),
      page_start: current[0]!.page,
      page_end: current[current.length - 1]!.page,
    });
    // Seed the next chunk with the trailing sentences, up to the overlap budget,
    // but never carry the whole chunk forward (that would stall progress).
    const carry: Sentence[] = [];
    let carried = 0;
    for (let i = current.length - 1; i > 0 && carried < overlap; i--) {
      carry.unshift(current[i]!);
      carried += current[i]!.tokens;
    }
    current = overlap > 0 ? carry : [];
    currentTokens = current.reduce((a, s) => a + s.tokens, 0);
  };

  for (const sentence of sentences) {
    // Start a new chunk before this sentence would push us over target.
    if (currentTokens > 0 && currentTokens + sentence.tokens > target) flush();
    current.push(sentence);
    currentTokens += sentence.tokens;
    // A single oversized sentence is emitted on its own rather than split.
    if (sentence.tokens >= target) flush();
  }
  flush();

  return chunks;
}
