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
| Embeddings  | OpenAI `text-embedding-3-large` (3072-d), provider-configurable      |
| Store + RAG | Supabase Postgres + Storage + pgvector (`halfvec`, HNSW)             |
| Runtime     | Bun (TypeScript CLIs; `bun test`)                                    |

## One-time setup

1. **Install deps** (already in `package.json`): `bun install`
2. **Create a Supabase project**, then apply the migrations (SQL editor or psql):
   ```sh
   psql "$SUPABASE_DB_URL" -f pipeline/migrations/0001_init.sql
   psql "$SUPABASE_DB_URL" -f pipeline/migrations/0002_admin_views.sql
   ```
3. **Fill `.env`** from `.env.example` — at minimum `SUPABASE_URL`,
   `SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`,
   `MISTRAL_API_KEY`, and `ADMIN_TOKEN`. Bun loads `.env` automatically.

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
  title/author/year + page range, then embeds and writes the `halfvec` column.
- **cost** — `--estimate N` projects cost per stage and per 1,000 pages; default
  shows the daily spend summary, Claude budget remaining, and pipeline progress.

### Retrieval (search.idirak.com)

Query the `match_chunks` RPC with an embedding of the query (same model):

```sql
select * from match_chunks(
  (select '[…3072 floats…]')::halfvec(3072),  -- query embedding
  8,                                           -- k
  '{"year": 1990}'::jsonb                      -- optional filter: document_id/author/year
);
```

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
QA-sampled, OpenAI large embeddings), `cost-report --estimate 1000` projects:

| Stage                 | Model                  |                      USD |
| --------------------- | ---------------------- | -----------------------: |
| OCR                   | mistral-ocr-latest     |                  $1.0000 |
| Proofread (Haiku)     | claude-haiku-4-5       |                   ~$3.42 |
| Proofread (escalated) | claude-sonnet-4-6      |                   ~$1.81 |
| QA                    | claude-sonnet-4-6      |                   ~$0.53 |
| Embed                 | text-embedding-3-large |                   ~$0.18 |
| **Total**             |                        | **~$6.94 / 1,000 pages** |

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

## Notes & deviations

- **Bun, not pnpm.** The task mentioned pnpm, but this repo is a Bun project
  (`bun.lock`, `bunfig.toml`); scripts run via `bun run`.
- **Claude vs Mistral.** The app uses Mistral for in-product AI; the pipeline
  uses Claude for proofreading/QA as specified. Both keys are needed.
- **Prompt-cache floor.** `cache_control` is set on the glossary prefix, but
  Claude only caches prefixes above a per-model minimum (Haiku 4096 / Sonnet 2048
  tokens). The default glossary is smaller, so caching is a no-op until the prefix
  grows — the estimator reflects this honestly (no phantom savings).
- **Embedding dimension.** `chunks.embedding` is `halfvec(3072)` for
  text-embedding-3-large (pgvector's HNSW on `vector` caps at 2000 dims; halfvec
  reaches 4000). Switching to a ≤2000-dim provider is a one-line migration change
  (`halfvec` → `vector`) plus `EMBEDDING_PROVIDER`/`EMBEDDING_DIM`.
- **Rasterization** is delegated to Mistral OCR (it accepts PDFs directly), so the
  CLI needs no headless browser/canvas.
