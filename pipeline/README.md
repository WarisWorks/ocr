# Digitization pipeline (Uyghur books → clean text → searchable KB)

A resumable, cost-controlled pipeline that ingests scanned Uyghur (Arabic-script,
RTL) books, OCRs them, proofreads with Claude, QA-samples, chunks, embeds, and
stores everything in Supabase pgvector for RAG — plus an admin console for job
status, cost, and native-speaker review.

It is built into this app (the aiocr frontend) but runs as standalone **Bun**
CLIs plus one admin route. It reuses the app's existing Mistral OCR engine and
the vendored Uyghur corrector; Claude and Supabase are new.

## Stack at a glance

| Concern     | Choice                                                               |
| ----------- | -------------------------------------------------------------------- |
| OCR         | Mistral `mistral-ocr-latest` (same engine as `/api/ocr`)             |
| Proofread   | Claude **Batch API** — Haiku default, Sonnet on low-confidence pages |
| QA          | Claude Sonnet, ~5% deterministic sample                              |
| Embeddings  | Free local `multilingual-e5-small` (384-d), provider-configurable    |
| Store + RAG | Supabase Postgres + Storage + pgvector (HNSW) + full-text search     |
| Runtime     | Bun (TypeScript CLIs; `bun test`)                                    |

## One-time setup

1. **Install deps** (already in `package.json`): `bun install`
2. **Create a Supabase project**, then apply the migrations (SQL editor or psql):
   ```sh
   psql "$SUPABASE_DB_URL" -f pipeline/migrations/0001_init.sql
   psql "$SUPABASE_DB_URL" -f pipeline/migrations/0002_admin_views.sql
   psql "$SUPABASE_DB_URL" -f pipeline/migrations/0003_library.sql
   ```
3. **Fill `.env`** from `.env.example` — at minimum `SUPABASE_URL`,
   `SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`, `MISTRAL_API_KEY`, and
   `ADMIN_TOKEN`. Embeddings need no key by default (see below). Bun loads `.env` automatically.

> The service-role key and all API keys are **server-side only** — used by the
> CLIs and the admin API route, never shipped to the browser.

## Run order

```sh
bun run digitize:ingest <file.pdf | images… | dir> --title "…" --author "…" --year 1990
bun run digitize:ocr                 # OCR pending pages (reuses Mistral)
bun run digitize:proofread --batch   # submit a Claude batch; re-run (or --wait) to collect
bun run digitize:qa                  # verify a ~5% sample with Sonnet
bun run digitize:embed               # chunk + embed → pgvector
bun run digitize:cost                # spend summary + budget + progress
```

Every command accepts `--dry-run` (estimate/plan, no paid calls) and most accept
`--document <id>` and `--limit N`. Each paid stage prints its cost estimate
before doing anything.

### What each stage does

- **ingest** — uploads the original to Storage, creates `documents` + `pages`
  (one row per page). Idempotent by sha256 checksum: re-ingesting is a no-op.
- **ocr** — Mistral OCR per pending page; stores Markdown + a heuristic Uyghur
  confidence (lexicon-known-word ratio) that drives escalation. PDFs are sent
  with Mistral's page selector (it rasterizes internally — no browser canvas).
- **proofread `--batch`** — one Batch request per page. Haiku by default; pages
  with OCR confidence below `PROOFREAD_CONFIDENCE_THRESHOLD` escalate to Sonnet.
  The task rules + Uyghur glossary are a cached prefix; output is JSON
  `{text, uncertain_spans[], notes}` (structured outputs). Submitting marks pages
  `proofreading` + batch id; `--poll-only` or a later run collects results;
  `--wait` polls with backoff. Pages with uncertain spans enter the review queue.
- **qa** — deterministic ~5% sample (seeded by page id → resumable) to Sonnet;
  stores a score + issues and flags pages below `QA_REVIEW_THRESHOLD`.
- **embed** — chunks best-available text (reviewed > proofread > OCR) into
  ~500–800 token chunks with overlap (never mid-sentence), carrying
  title/author/year + page range, then embeds and writes the `embedding` column.
  The default model runs locally (downloaded once, ~120 MB) and costs nothing.
- **cost** — `--estimate N` projects cost per stage and per 1,000 pages; default
  shows the daily spend summary, Claude budget remaining, and pipeline progress.

### Retrieval and the public library

The app's **/library** page (and `GET/POST /api/library`) searches the books
with `search_library` from `0003_library.sql`:

- **Keyword** (default, free): Postgres full-text search with the `simple`
  configuration and _prefix_ matching, so `كىتاب` also finds `كىتابلىرىمىزدا` —
  Postgres has no Uyghur stemmer, and Uyghur is agglutinative.
- **Hybrid** (opt-in "Smart search" in the browser): the browser runs the same
  e5-small model, sends the 384-number query vector, and keyword and vector
  results are fused with Reciprocal Rank Fusion. Works across languages (an
  English question finds Uyghur passages).
- **Ask**: the top passages go to the app's `/api/ai` `answer` action, which
  answers only from them, with [n] citations.

```sql
select title, page_start, snippet from search_library(
  'كىتاب',                    -- search text
  null,                        -- optional query embedding, vector(384)
  10,                          -- k
  '{"language": "ug"}'::jsonb  -- optional filter: document_id/author/year/language
);
```

The same endpoint is a free public API (no key, 60 requests/minute per
client), described in [`public/openapi.json`](../public/openapi.json):

```sh
curl "https://aiocr.idirak.com/api/library?q=كىتاب&limit=5"
curl "https://aiocr.idirak.com/api/library?documents=1"
```

`match_chunks` (vector-only RAG) is still available. The app reads the library
through the service-role key (Supabase) or, if `LIBRARY_DATABASE_URL` is set,
straight from any Postgres with these migrations — a local database, Neon,
or self-hosted. 0003 also enables row-level security (no policies) so the
anon key cannot read the tables directly.

### Without OCR: load plain text, or try it locally

```sh
# any Postgres with pgvector ≥0.5: apply 0001–0003, then
bun run library:seed --db postgres://user@localhost:5432/library book1.txt book2.txt
LIBRARY_DATABASE_URL=postgres://user@localhost:5432/library bun run dev   # → /library
```

Each file is one book; pages are split on form feeds, else every 20 lines
(`--lines-per-page`). `--title/--author/--year/--language` set metadata,
`--no-embed` skips embeddings (keyword search only). Re-seeding the same file
is a no-op.

## Admin console

`/admin/digitize` — job status, cost vs budget, and the review queue (original
image left, editable RTL text right: approve / save edit / reject). Enter
`ADMIN_TOKEN` to unlock. PDF pages are rendered client-side with the app's
pdf.js; image-set pages use signed URLs.

## Cost & safety controls

- **Pre-run estimator** — every paid stage prints estimated tokens + USD before
  any API call (`cost-report --estimate N` for an ad-hoc projection).
- **Hard budget cap** — `CLAUDE_BUDGET_USD` (default $300). Proofread checks the
  projected batch cost and marks pages `paused_budget` rather than overspending;
  QA checks per call. Raise the cap and re-run to resume.
- **Usage log** — every paid call writes tokens + USD to `usage_log`; `cost`
  gives a daily summary.
- **Idempotent + resumable** — re-running any stage skips completed work; batches
  poll with backoff and survive restarts.
- **Privacy** — full page text is never logged to stdout; keys stay server-side.

### Cost projection (defaults)

At the default assumptions (1,200 tokens/page, 15% escalated to Sonnet, 5%
QA-sampled, free local embeddings), `cost-report --estimate 1000` projects:

| Stage                 | Model                 |                      USD |
| --------------------- | --------------------- | -----------------------: |
| OCR                   | mistral-ocr-latest    |                  $1.0000 |
| Proofread (Haiku)     | claude-haiku-4-5      |                   ~$3.42 |
| Proofread (escalated) | claude-sonnet-4-6     |                   ~$1.81 |
| QA                    | claude-sonnet-4-6     |                   ~$0.53 |
| Embed                 | multilingual-e5-small |                    $0.00 |
| **Total**             |                       | **~$6.76 / 1,000 pages** |

So ~$300 of Claude credit covers on the order of **40k+ pages**. Re-measure with
the 20-page pilot and tighten `ESTIMATE_*` env vars against the real numbers
(`cost` prints actuals from `usage_log`).

## 20-page pilot

```sh
bun run digitize:ingest book.pdf --title "…" --author "…" --year 1990
bun run digitize:ocr       --limit 20
bun run digitize:proofread --batch --limit 20 --wait
bun run digitize:qa        --limit 5
bun run digitize:embed
bun run digitize:cost      # read the actual $ / page, extrapolate to 1,000
```

## Tests

```sh
bun run test:pipeline
```

Covers chunking (size bounds, overlap, never-mid-sentence, page ranges), the cost
estimator/pricing math, and idempotency/resumability selectors.
`LIBRARY_TEST_DATABASE_URL=postgres://… bun run test:pipeline` also runs the
`search_library` SQL tests (inside a rolled-back transaction) against a
development database with the migrations applied.

## Notes & deviations

- **Bun, not pnpm.** The task mentioned pnpm, but this repo is a Bun project
  (`bun.lock`, `bunfig.toml`); scripts run via `bun run`.
- **Claude vs Mistral.** The app uses Mistral for in-product AI; the pipeline
  uses Claude for proofreading/QA as specified. Both keys are needed.
- **Prompt-cache floor.** `cache_control` is set on the glossary prefix, but
  Claude only caches prefixes above a per-model minimum (Haiku 4096 / Sonnet 2048
  tokens). The default glossary is smaller, so caching is a no-op until the prefix
  grows — the estimator reflects this honestly (no phantom savings).
- **Embedding dimension.** `chunks.embedding` is `vector(384)` for the free
  local `Xenova/multilingual-e5-small` (E5 needs `query:`/`passage:` prefixes;
  the code adds them). Paid providers stay available via `EMBEDDING_PROVIDER`;
  for one with other dimensions, change `vector(384)` in 0001/0003 and
  `EMBEDDING_DIM`. pgvector's HNSW on `vector` caps at 2000 dims; for OpenAI
  `text-embedding-3-large` (3072) use `halfvec(3072)` (pgvector ≥0.7). The
  browser's smart search uses e5-small, so it only works with the default model.
  On 400 held-out Uyghur Wikipedia sentences, a Uyghur paraphrase ranked its
  source sentence 1st in 3 of 5 probes and top-6 in all 5.
- **Rasterization** is delegated to Mistral OCR (it accepts PDFs directly), so the
  CLI needs no headless browser/canvas.
