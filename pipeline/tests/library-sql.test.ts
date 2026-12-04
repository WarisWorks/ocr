/**
 * search_library() against a real Postgres. Runs only when
 * LIBRARY_TEST_DATABASE_URL points at a database with migrations 0001–0003
 * applied; everything happens in a transaction that is rolled back. Use a
 * development database: inside that transaction the test temporarily removes
 * all other chunks so rankings are predictable.
 */
import { describe, expect, test } from "bun:test";
import { SQL } from "bun";

const url = process.env.LIBRARY_TEST_DATABASE_URL;

/** A unit vector along one axis, so similarities are predictable. */
const axis = (i: number) =>
  `[${Array.from({ length: 384 }, (_, j) => (j === i ? 1 : 0)).join(",")}]`;

class Rollback extends Error {}

async function inRollback(fn: (tx: SQL) => Promise<void>) {
  const sql = new SQL(url!);
  try {
    await sql.begin(async (tx) => {
      await fn(tx as unknown as SQL);
      throw new Rollback();
    });
  } catch (e) {
    if (!(e instanceof Rollback)) throw e;
  } finally {
    await sql.close();
  }
}

describe.skipIf(!url)("search_library (Postgres)", () => {
  test("prefix keyword match, filters, semantic-only hits and RRF fusion", async () => {
    await inRollback(async (tx) => {
      await tx`delete from chunks`; // rolled back with the rest
      const [a] =
        await tx`insert into documents (title, language, checksum) values ('A', 'ug', 'test-a') returning id`;
      const [b] =
        await tx`insert into documents (title, language, checksum) values ('B', 'en', 'test-b') returning id`;
      const chunk = (doc: string, i: number, content: string, v: number) =>
        tx`insert into chunks (document_id, chunk_index, content, title, embedding)
           values (${doc}, ${i}, ${content}, 'T', ${axis(v)}::vector)`;
      await chunk(a.id, 0, "بىز كىتابلىرىمىزنى ئوقۇدۇق.", 0);
      await chunk(a.id, 1, "باشقا بىر جۈملە.", 1);
      await chunk(b.id, 0, "Another sentence entirely.", 2);

      // "كىتاب" matches the suffixed form by prefix and is highlighted.
      const kw = await tx`select * from search_library('كىتاب', null, 5)`;
      expect(kw).toHaveLength(1);
      expect(kw[0].snippet).toContain("<<كىتابلىرىمىزنى>>");
      expect(kw[0].semantic_rank).toBeNull();

      // Punctuation-only and quote-laden input is safe.
      expect(await tx`select * from search_library('،؛ ؟', null, 5)`).toHaveLength(0);
      expect(await tx`select * from search_library(${"it's ' & | !"}, null, 5)`).toHaveLength(0);

      // Hybrid: the keyword hit is also nearest → ranked first; other chunks come from vectors.
      const hy = await tx`select * from search_library('كىتاب', ${axis(0)}::vector, 3)`;
      expect(hy.map((r: { content: string }) => r.content)[0]).toContain("كىتاب");
      expect(hy[0].keyword_rank).toBe(1);
      expect(hy[0].semantic_rank).toBe(1);
      expect(hy).toHaveLength(3);

      // A semantic-only query still finds the chunk nearest its vector.
      const sem = await tx`select * from search_library('zzz', ${axis(2)}::vector, 1)`;
      expect(sem[0].document_id).toBe(b.id);
      expect(sem[0].keyword_rank).toBeNull();

      // Filters.
      const onlyB =
        await tx`select * from search_library('zzz', ${axis(0)}::vector, 5, ${JSON.stringify({ language: "en" })}::text::jsonb)`;
      expect(onlyB.every((r: { document_id: string }) => r.document_id === b.id)).toBe(true);
      const docA =
        await tx`select * from search_library('zzz', ${axis(2)}::vector, 5, ${JSON.stringify({ document_id: a.id })}::text::jsonb)`;
      expect(docA.every((r: { document_id: string }) => r.document_id === a.id)).toBe(true);

      // Reader view prefers reviewed > proofread > OCR text; rejected falls back to OCR.
      await tx`insert into pages (document_id, page_number, ocr_text, proofread_text, reviewed_text, review_status) values
        (${a.id}, 1, 'o1', 'p1', 'r1', 'approved'),
        (${a.id}, 2, 'o2', 'p2', null, 'none'),
        (${a.id}, 3, 'o3', 'p3', 'r3', 'rejected')`;
      const pages =
        await tx`select page_number, text, text_source from library_pages where document_id = ${a.id} order by 1`;
      expect(
        pages.map((p: { text: string; text_source: string }) => [p.text, p.text_source]),
      ).toEqual([
        ["r1", "reviewed"],
        ["p2", "proofread"],
        ["o3", "ocr"],
      ]);
    });
  });
});
