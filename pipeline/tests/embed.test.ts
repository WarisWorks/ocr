import { describe, expect, test } from "bun:test";
import { embedding, requireEmbeddingKey } from "../lib/config";
import { e5Input, toVectorLiteral } from "../lib/embed";

describe("local embeddings (default)", () => {
  test("default to the free 384-dim e5-small model with no key", () => {
    if (process.env.EMBEDDING_PROVIDER) return; // a configured environment overrides the defaults
    expect(embedding).toEqual({ provider: "local", model: "Xenova/multilingual-e5-small", dim: 384 });
    expect(requireEmbeddingKey()).toBe("");
  });

  test("E5 role prefixes and the pgvector literal", () => {
    expect(e5Input("كىتاب", "query")).toBe("query: كىتاب");
    expect(e5Input("كىتاب", "passage")).toBe("passage: كىتاب");
    expect(toVectorLiteral([0.5, -1, 0])).toBe("[0.5,-1,0]");
  });
});
