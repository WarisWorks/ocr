import { test, expect, describe } from "bun:test";
import { chunkPages, splitSentences } from "../lib/chunk";

describe("splitSentences", () => {
  test("splits on Latin terminators, keeping punctuation", () => {
    expect(splitSentences("One. Two! Three?")).toEqual(["One.", "Two!", "Three?"]);
  });

  test("splits on Uyghur/Arabic terminators", () => {
    // ۔ (full stop) and ؟ (question mark)
    const out = splitSentences("مەن كەلدىم۔ سەن قەيەردە؟");
    expect(out.length).toBe(2);
    expect(out[0]!.endsWith("۔")).toBe(true);
    expect(out[1]!.endsWith("؟")).toBe(true);
  });

  test("keeps a trailing run with no terminator", () => {
    expect(splitSentences("First. second no stop")).toEqual(["First.", "second no stop"]);
  });

  test("empty input yields no sentences", () => {
    expect(splitSentences("   ")).toEqual([]);
  });
});

describe("chunkPages", () => {
  const opts = { targetTokens: 6, overlapTokens: 2, charsPerToken: 5 };
  const text = "Alpha one two. Beta three four. Gamma five six. Delta seven eight.";

  test("produces multiple chunks within the size bound", () => {
    const chunks = chunkPages([{ page_number: 1, text }], opts);
    expect(chunks.length).toBeGreaterThan(1);
    // Allowance: a single oversized sentence may exceed target, but here none do.
    for (const c of chunks) expect(c.token_count).toBeLessThanOrEqual(opts.targetTokens);
  });

  test("never splits mid-sentence (every chunk is whole sentences)", () => {
    const original = new Set(splitSentences(text));
    const chunks = chunkPages([{ page_number: 1, text }], opts);
    for (const c of chunks) {
      for (const s of splitSentences(c.content)) {
        expect(original.has(s)).toBe(true);
      }
    }
  });

  test("consecutive multi-sentence chunks overlap (tail of one seeds the next)", () => {
    // Short two-token sentences with target 5 → two sentences per chunk, so the
    // last sentence of each chunk carries into the next.
    const short = "aa bb. cc dd. ee ff. gg hh. ii jj. kk ll.";
    const chunks = chunkPages([{ page_number: 1, text: short }], {
      targetTokens: 5,
      overlapTokens: 2,
      charsPerToken: 5,
    });
    expect(chunks.length).toBeGreaterThan(1);
    for (let i = 1; i < chunks.length; i++) {
      const prevLast = splitSentences(chunks[i - 1]!.content).at(-1);
      const curFirst = splitSentences(chunks[i]!.content)[0];
      expect(curFirst).toBe(prevLast);
    }
  });

  test("chunk_index is sequential from zero", () => {
    const chunks = chunkPages([{ page_number: 1, text }], opts);
    chunks.forEach((c, i) => expect(c.chunk_index).toBe(i));
  });

  test("an oversized sentence becomes its own chunk, not split", () => {
    const long = "This one sentence is deliberately far longer than the tiny target budget here.";
    const chunks = chunkPages([{ page_number: 1, text: long }], {
      targetTokens: 3,
      overlapTokens: 0,
      charsPerToken: 5,
    });
    expect(chunks.length).toBe(1);
    expect(chunks[0]!.content).toBe(long);
  });

  test("tracks the source page range across pages", () => {
    const chunks = chunkPages(
      [
        { page_number: 1, text: "A one. B two." },
        { page_number: 2, text: "C three. D four." },
      ],
      { targetTokens: 1000, overlapTokens: 0, charsPerToken: 5 },
    );
    expect(chunks.length).toBe(1);
    expect(chunks[0]!.page_start).toBe(1);
    expect(chunks[0]!.page_end).toBe(2);
  });

  test("empty input yields no chunks", () => {
    expect(chunkPages([], opts)).toEqual([]);
    expect(chunkPages([{ page_number: 1, text: "   " }], opts)).toEqual([]);
  });
});

describe("seed-library splitPages", () => {
  test("splits on form feeds, else every N non-empty lines", async () => {
    const { splitPages } = await import("../cli/seed-library");
    expect(splitPages("a\fb\n\f  \fc", 20)).toEqual([
      { page_number: 1, text: "a" },
      { page_number: 2, text: "b" },
      { page_number: 3, text: "c" },
    ]);
    expect(splitPages("1\n\n2\r\n3\n4\n5", 2)).toEqual([
      { page_number: 1, text: "1\n\n2" },
      { page_number: 2, text: "3\n\n4" },
      { page_number: 3, text: "5" },
    ]);
    expect(splitPages("   \n", 5)).toEqual([]);
  });
});
