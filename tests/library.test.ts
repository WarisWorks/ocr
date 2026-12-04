import { describe, expect, test } from "bun:test";
import { buildPrompt, isAiAction } from "@/lib/ai-actions";
import {
  EMBEDDING_DIM,
  pageRange,
  parseSearchRequest,
  snippetParts,
  type LibraryHit,
} from "@/lib/library";
import { passagesForAnswer } from "@/lib/library-client";
import { handleLibraryRequest, type LibraryStore } from "@/lib/library.server";

const UUID = "378f292d-136b-4f85-adbe-41e2f08d3bb8";

const hit = (over: Partial<LibraryHit> = {}): LibraryHit => ({
  id: "c1",
  document_id: UUID,
  chunk_index: 0,
  title: "كىتاب",
  author: null,
  year: null,
  page_start: 3,
  page_end: 4,
  content: "مەزمۇن",
  snippet: "<<شەھەر>>",
  keyword_rank: 1,
  semantic_rank: null,
  similarity: null,
  score: 0.016,
  ...over,
});

describe("parseSearchRequest", () => {
  test("accepts a plain query with defaults", () => {
    expect(parseSearchRequest({ q: "  شەھەر " })).toEqual({
      query: "شەھەر",
      embedding: null,
      limit: 10,
      filter: {},
    });
  });

  test("rejects empty and over-long queries", () => {
    expect(parseSearchRequest({})).toHaveProperty("error");
    expect(parseSearchRequest({ q: "   " })).toHaveProperty("error");
    expect(parseSearchRequest({ q: "x".repeat(301) })).toHaveProperty("error");
  });

  test("clamps the limit and validates filters", () => {
    expect(parseSearchRequest({ q: "a", limit: "999" })).toMatchObject({ limit: 30 });
    expect(parseSearchRequest({ q: "a", limit: 0 })).toMatchObject({ limit: 1 });
    expect(parseSearchRequest({ q: "a", limit: "abc" })).toMatchObject({ limit: 10 });
    expect(parseSearchRequest({ q: "a", document_id: "x'; drop" })).toHaveProperty("error");
    expect(parseSearchRequest({ q: "a", document_id: UUID, language: "ug" })).toMatchObject({
      filter: { document_id: UUID, language: "ug" },
    });
    expect(parseSearchRequest({ q: "a", language: "ug;--" })).toHaveProperty("error");
  });

  test("requires a 384-number embedding", () => {
    const ok = Array.from({ length: EMBEDDING_DIM }, () => 0.01);
    expect(parseSearchRequest({ q: "a", embedding: ok })).toMatchObject({ embedding: ok });
    expect(parseSearchRequest({ q: "a", embedding: ok.slice(1) })).toHaveProperty("error");
    expect(parseSearchRequest({ q: "a", embedding: [...ok.slice(1), Number.NaN] })).toHaveProperty(
      "error",
    );
    expect(parseSearchRequest({ q: "a", embedding: "[1,2]" })).toHaveProperty("error");
  });
});

describe("snippets", () => {
  test("splits highlights without interpreting HTML", () => {
    expect(snippetParts("a <<b>> c <<d>>")).toEqual([
      { text: "a ", match: false },
      { text: "b", match: true },
      { text: " c ", match: false },
      { text: "d", match: true },
    ]);
    expect(snippetParts("<script>x</script>")).toEqual([
      { text: "<script>x</script>", match: false },
    ]);
    expect(snippetParts("")).toEqual([]);
  });

  test("page ranges", () => {
    expect(pageRange(null, null)).toBeNull();
    expect(pageRange(2, null)).toEqual([2, 2]);
    expect(pageRange(2, 5)).toEqual([2, 5]);
  });
});

describe("answer action", () => {
  test("numbers passages with their source and respects the limits", () => {
    const text = passagesForAnswer([
      hit(),
      hit({ id: "c2", title: "B", page_start: null, content: "two" }),
    ]);
    expect(text).toBe("[1] (كىتاب, p. 3)\nمەزمۇن\n\n[2] (B)\ntwo");
    const many = Array.from({ length: 10 }, (_, i) => hit({ id: `c${i}` }));
    expect(passagesForAnswer(many).match(/^\[\d+\]/gm)).toHaveLength(6);
    expect(passagesForAnswer([hit({ content: "x".repeat(30_000) })])).toBe("");
  });

  test("is a known action whose prompt is grounded in the passages", () => {
    expect(isAiAction("answer")).toBe(true);
    const prompt = buildPrompt({ action: "answer", text: "[1] (A)\nfoo", question: "What?" });
    expect(prompt.system).toContain("only the numbered passages");
    expect(prompt.user).toBe("Question: What?\n\nPassages:\n[1] (A)\nfoo");
    expect(prompt.json).toBe(false);
  });
});

describe("/api/library handler", () => {
  const calls: unknown[] = [];
  const store: LibraryStore = {
    async search(req) {
      calls.push(req);
      return [hit()];
    },
    async documents() {
      return [
        {
          id: UUID,
          title: "كىتاب",
          author: null,
          year: null,
          language: "ug",
          page_count: 2,
          chunks: 1,
        },
      ];
    },
    async document(id) {
      return id === UUID
        ? {
            document: {
              id,
              title: "كىتاب",
              author: null,
              year: null,
              language: "ug",
              page_count: 1,
              chunks: 1,
            },
            pages: [{ page_number: 1, text: "بەت", text_source: "ocr" }],
          }
        : null;
    },
  };
  let ip = 0;
  // A fresh client address per request keeps the rate limiter out of the way.
  const req = (path: string, init?: RequestInit) =>
    new Request(`http://x/api/library${path}`, {
      ...init,
      headers: { ...(init?.headers ?? {}), "x-forwarded-for": `10.0.0.${++ip}` },
    });
  const run = (path: string, init?: RequestInit, s: LibraryStore | null = store) =>
    handleLibraryRequest(req(path, init), () => s);

  test("answers 503 with a code when no database is configured", async () => {
    const res = await run("?q=a", undefined, null);
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ code: "not_configured" });
  });

  test("GET searches by keyword only, ignoring any embedding in the URL", async () => {
    const res = await run(`?q=a&embedding=1&document_id=${UUID}`);
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ mode: "keyword", results: [{ id: "c1" }] });
    expect(calls.at(-1)).toMatchObject({
      query: "a",
      embedding: null,
      filter: { document_id: UUID },
    });
  });

  test("POST with an embedding is hybrid; bad bodies are 400", async () => {
    const embedding = Array.from({ length: EMBEDDING_DIM }, () => 0);
    const post = (body: string) =>
      run("", { method: "POST", body, headers: { "Content-Type": "application/json" } });
    const ok = await post(JSON.stringify({ q: "a", embedding }));
    expect(await ok.json()).toMatchObject({ mode: "hybrid" });
    expect((await post("not json")).status).toBe(400);
    expect((await post("[1]")).status).toBe(400);
    expect((await post(JSON.stringify({ q: "" }))).status).toBe(400);
  });

  test("lists books and returns one book, 404 for unknown and 400 for malformed ids", async () => {
    expect(await (await run("?documents=1")).json()).toMatchObject({ documents: [{ id: UUID }] });
    expect(await (await run(`?document=${UUID}`)).json()).toMatchObject({
      pages: [{ page_number: 1 }],
    });
    expect((await run("?document=00000000-0000-0000-0000-000000000000")).status).toBe(404);
    expect((await run("?document=abc")).status).toBe(400);
  });

  test("hides database errors behind a 502", async () => {
    const broken: LibraryStore = {
      ...store,
      search: async () => Promise.reject(new Error("password=secret")),
    };
    const original = console.error;
    console.error = () => {};
    try {
      const res = await run("?q=a", undefined, broken);
      expect(res.status).toBe(502);
      expect(JSON.stringify(await res.json())).not.toContain("secret");
    } finally {
      console.error = original;
    }
  });
});

const SAME_AS_ENGLISH = new Set(["libraryFr.libraryPage", "libraryFr.libraryPages"]);

describe("library translations", () => {
  test("every language translates every string and keeps its placeholders", async () => {
    const all = await import("@/lib/i18n/locales/library");
    const en = all.libraryEn as Record<string, string>;
    const placeholders = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    const others = Object.entries(all).filter(([name]) => name !== "libraryEn");
    expect(others.map(([name]) => name).sort()).toEqual(
      ["Ar", "De", "Es", "Fr", "Ja", "Kk", "Ko", "Ru", "Tr", "Ug", "Uz", "Zh"].map(
        (l) => `library${l}`,
      ),
    );
    for (const [name, dict] of others) {
      const strings = dict as Record<string, string>;
      expect(Object.keys(strings).sort(), name).toEqual(Object.keys(en).sort());
      for (const key of Object.keys(en)) {
        expect(strings[key].trim(), `${name}.${key}`).not.toBe("");
        // Identical to English only where that is the correct translation.
        if (!SAME_AS_ENGLISH.has(`${name}.${key}`))
          expect(strings[key], `${name}.${key}`).not.toBe(en[key]);
        expect(placeholders(strings[key]), `${name}.${key}`).toBe(placeholders(en[key]));
      }
    }
  });
});
