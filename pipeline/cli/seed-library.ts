/**
 * Load plain-text books straight into a Postgres database for the library —
 * no OCR, no Claude, no Supabase. For local development and for adding texts
 * that are already digital (e.g. a corrected export from the app).
 *
 *   bun run library:seed --db postgres://user@host:5432/db book1.txt book2.txt
 *
 * Each file is one document. Pages are separated by form feeds (\f); a file
 * without them is split every --lines-per-page lines (default 20). The title
 * is the file name unless --title is given (single file only). Chunks are
 * embedded with the configured embedding model (free local e5-small by
 * default) unless --no-embed. Re-running with the same file is a no-op: the
 * document checksum is unique.
 *
 * Requires the migrations in pipeline/migrations (0001–0003) to be applied.
 */

import { SQL } from "bun";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { basename, extname } from "node:path";
import { chunkPages, type PageText } from "../lib/chunk";
import { embedBatch, toVectorLiteral } from "../lib/embed";
import { embedding } from "../lib/config";

interface Options {
  db: string;
  files: string[];
  title?: string;
  author?: string;
  year?: number;
  language: string;
  linesPerPage: number;
  embed: boolean;
}

function parseArgs(argv: string[]): Options {
  const opts: Options = {
    db: process.env.LIBRARY_DATABASE_URL ?? process.env.DATABASE_URL ?? "",
    files: [],
    language: "ug",
    linesPerPage: 20,
    embed: true,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    const next = () => argv[++i] ?? "";
    if (arg === "--db") opts.db = next();
    else if (arg === "--title") opts.title = next();
    else if (arg === "--author") opts.author = next();
    else if (arg === "--year") opts.year = Number(next());
    else if (arg === "--language") opts.language = next();
    else if (arg === "--lines-per-page") opts.linesPerPage = Math.max(1, Number(next()) || 20);
    else if (arg === "--no-embed") opts.embed = false;
    else opts.files.push(arg);
  }
  if (!opts.db) throw new Error("Pass --db <postgres url> or set LIBRARY_DATABASE_URL.");
  if (!opts.files.length) throw new Error("Pass one or more .txt files.");
  if (opts.title && opts.files.length > 1)
    throw new Error("--title only applies to a single file.");
  return opts;
}

/** Split a text into pages: form feeds if present, else every N non-empty lines. */
export function splitPages(text: string, linesPerPage: number): PageText[] {
  const normalized = text.replace(/\r\n?/g, "\n");
  const raw = normalized.includes("\f")
    ? normalized.split("\f")
    : chunkLines(
        normalized.split("\n").filter((l) => l.trim()),
        linesPerPage,
      );
  return raw
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t, i) => ({ page_number: i + 1, text: t }));
}

function chunkLines(lines: string[], size: number): string[] {
  const pages: string[] = [];
  for (let i = 0; i < lines.length; i += size) pages.push(lines.slice(i, i + size).join("\n\n"));
  return pages;
}

async function seedFile(sql: SQL, file: string, opts: Options) {
  const text = await readFile(file, "utf8");
  const checksum = createHash("sha256").update(text).digest("hex");
  const title = opts.title ?? basename(file, extname(file));

  const [existing] = await sql`select id from documents where checksum = ${checksum}`;
  if (existing) {
    console.log(`= ${title}: already in the library`);
    return;
  }

  const pages = splitPages(text, opts.linesPerPage);
  const chunks = chunkPages(pages);
  const vectors: (number[] | null)[] = chunks.map(() => null);
  if (opts.embed) {
    for (let i = 0; i < chunks.length; i += 16) {
      const batch = chunks.slice(i, i + 16);
      const { vectors: out } = await embedBatch(batch.map((c) => c.content));
      out.forEach((v, j) => {
        if (v.length !== embedding.dim)
          throw new Error(`Embedding has ${v.length} dims, expected ${embedding.dim}.`);
        vectors[i + j] = v;
      });
    }
  }

  await sql.begin(async (tx) => {
    const [doc] = await tx`
      insert into documents (title, author, year, language, source_filename, page_count, status, checksum)
      values (${title}, ${opts.author ?? null}, ${opts.year ?? null}, ${opts.language},
              ${basename(file)}, ${pages.length}, ${opts.embed ? "done" : "proofread"}, ${checksum})
      returning id`;
    for (const page of pages) {
      await tx`
        insert into pages (document_id, page_number, ocr_text, ocr_engine, status)
        values (${doc.id}, ${page.page_number}, ${page.text}, 'text-import', 'embedded')`;
    }
    for (const [i, c] of chunks.entries()) {
      const vector = vectors[i] ? toVectorLiteral(vectors[i]!) : null;
      await tx`
        insert into chunks (document_id, chunk_index, content, token_count, page_start, page_end,
                            title, author, year, embedding)
        values (${doc.id}, ${c.chunk_index}, ${c.content}, ${c.token_count}, ${c.page_start}, ${c.page_end},
                ${title}, ${opts.author ?? null}, ${opts.year ?? null}, ${vector}::vector)`;
    }
  });
  console.log(
    `+ ${title}: ${pages.length} pages, ${chunks.length} chunks${opts.embed ? " (embedded)" : ""}`,
  );
}

if (import.meta.main) {
  const opts = parseArgs(process.argv.slice(2));
  const sql = new SQL(opts.db);
  try {
    for (const file of opts.files) await seedFile(sql, file, opts);
  } finally {
    await sql.close();
  }
}
