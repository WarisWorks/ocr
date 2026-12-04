import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { toBatchZip } from "@/lib/export";
import { EMBEDDING_DIM, MAX_QUERY_LENGTH, MAX_RESULTS, type LibraryHit } from "@/lib/library";
import { responsesToFiles } from "@/lib/pwa";

/** File names stored in a ZIP, read from its central directory. */
function zipNames(zip: Uint8Array): string[] {
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  const names: string[] = [];
  for (let i = 0; i + 46 <= zip.length; i++) {
    if (view.getUint32(i, true) !== 0x02014b50) continue;
    const len = view.getUint16(i + 28, true);
    names.push(new TextDecoder().decode(zip.subarray(i + 46, i + 46 + len)));
  }
  return names;
}

describe("batch ZIP", () => {
  test("one Markdown file per result, unique names, empty results skipped", () => {
    const zip = toBatchZip([
      { name: "بەت.png", text: "# a" },
      { name: "بەت.jpg", text: "b" },
      { name: "بەت (2).pdf", text: "c" },
      { name: "empty.png", text: "  " },
      { name: "a/b:c.png", text: "d" },
    ]);
    expect(zipNames(zip)).toEqual(["بەت.md", "بەت (2).md", "بەت (2) (2).md", "a_b_c.md"]);
  });
});

describe("shared files", () => {
  test("restores names and types parked by the service worker", async () => {
    const files = await responsesToFiles([
      new Response("x", {
        headers: { "Content-Type": "image/png", "X-File-Name": encodeURIComponent("رەسىم 1.png") },
      }),
      new Response("%PDF", {
        headers: { "Content-Type": "application/pdf", "X-File-Name": "%E0%A4%A" },
      }),
    ]);
    expect(files.map((f) => [f.name, f.type, f.size])).toEqual([
      ["رەسىم 1.png", "image/png", 1],
      ["shared-2", "application/pdf", 4],
    ]);
  });

  test("the manifest's share target matches the service worker and route", () => {
    const manifest = JSON.parse(readFileSync("public/site.webmanifest", "utf8"));
    expect(manifest.share_target).toMatchObject({
      action: "/share-target",
      method: "POST",
      enctype: "multipart/form-data",
    });
    expect(manifest.share_target.params.files[0].name).toBe("files");
    const sw = readFileSync("public/sw.js", "utf8");
    expect(sw).toContain('url.pathname === "/share-target"');
    expect(sw).toContain('form.getAll("files")');
    for (const icon of manifest.icons)
      expect(() => readFileSync(`public${icon.src}`)).not.toThrow();
  });
});

describe("OpenAPI spec", () => {
  const spec = JSON.parse(readFileSync("public/openapi.json", "utf8"));

  test("every $ref resolves", () => {
    const refs = JSON.stringify(spec).match(/"\$ref":"[^"]+"/g) ?? [];
    for (const ref of refs) {
      const path = ref.slice(8, -1).replace(/^#\//, "").split("/");
      expect(
        path.reduce((node: Record<string, unknown> | undefined, key) => node?.[key] as never, spec),
      ).toBeDefined();
    }
  });

  test("limits match the server's validation", () => {
    const post =
      spec.paths["/api/library"].post.requestBody.content["application/json"].schema.properties;
    expect(post.q.maxLength).toBe(MAX_QUERY_LENGTH);
    expect(post.limit.maximum).toBe(MAX_RESULTS);
    expect(post.embedding.minItems).toBe(EMBEDDING_DIM);
    expect(post.embedding.maxItems).toBe(EMBEDDING_DIM);
  });

  test("the result schema lists exactly the fields the API returns", () => {
    const fields: Record<keyof LibraryHit, true> = {
      id: true,
      document_id: true,
      chunk_index: true,
      title: true,
      author: true,
      year: true,
      page_start: true,
      page_end: true,
      content: true,
      snippet: true,
      keyword_rank: true,
      semantic_rank: true,
      similarity: true,
      score: true,
    };
    expect(Object.keys(spec.components.schemas.Hit.properties).sort()).toEqual(
      Object.keys(fields).sort(),
    );
  });
});
