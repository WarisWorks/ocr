# Task: Add a bulk digitization pipeline to aiocr.idirak.com (Uyghur books → clean text → searchable KB)

## Context
- Repo: aiocr.idirak.com (inspect the existing stack first: framework, OCR flow, auth, DB, env handling). Reuse existing conventions; do not rewrite what works.
- Goal: ingest scanned Uyghur (Arabic-script, RTL) books/PDFs in bulk, OCR them, proofread with Claude, chunk, embed, and store in Supabase pgvector for RAG on search.idirak.com.
- Budget: ~$300 of Claude API credit. Cost control is a hard requirement.

## Pipeline (build as separate, resumable stages)
1. **Ingest**: upload PDF/image sets → store originals (Supabase Storage) → create `documents` and `pages` rows (status per page).
2. **OCR**: reuse the existing aiocr engine; page-level output with confidence if available. Rasterize PDFs at 200–300 DPI.
3. **Proofread** (Claude, via Anthropic Batch API):
   - Default model: Haiku. Escalate pages below a confidence/heuristic threshold to Sonnet.
   - Prompt must: fix OCR errors only, never paraphrase or modernize spelling, preserve Uyghur Arabic-script orthography, RTL, punctuation, and paragraph structure; return JSON `{text, uncertain_spans[], notes}`.
   - Use prompt caching for the static system prompt. Include a short Uyghur glossary/few-shot block as the cached prefix.
4. **QA sampling**: randomly route 5% of pages to Sonnet for verification; store a diff/score; flag pages for native-speaker review (simple review UI: original image left, text right, approve/edit).
5. **Chunk + embed**: ~500–800 tokens per chunk with overlap, never splitting mid-sentence; keep `document_id`, `page_range`, `title`, `author`, `year` metadata. Use a multilingual embedding model (make the provider configurable via env).
6. **Index**: Supabase pgvector table + HNSW index; expose a `match_chunks(query_embedding, k, filter)` RPC.

## Cost and safety controls (required)
- Pre-run cost estimator: given N pages, print estimated token usage and USD per stage before any API call.
- Global budget cap via env (`CLAUDE_BUDGET_USD`); stop and mark jobs `paused_budget` when reached.
- Log tokens and cost per page/batch in a `usage_log` table; daily summary command.
- Idempotent and resumable: re-running skips completed pages. Batch jobs poll with backoff.
- Never log full page text to stdout. Keep API keys server-side only.

## Deliverables
- DB migrations (documents, pages, chunks, usage_log) and the `match_chunks` RPC.
- CLI scripts: `ingest`, `ocr`, `proofread --batch`, `qa-sample`, `embed`, `cost-report` (TypeScript, runnable with `pnpm`).
- Minimal admin page `/admin/digitize` to view job status, cost, and the review queue (Tailwind, minimal SaaS style, RTL-safe).
- `.env.example` with all new variables and a README section describing the run order.
- Tests for chunking, cost estimator, and idempotency.

## Working rules
- Plan first: summarize the repo findings and your intended file changes, then implement stage by stage, one commit per stage on branch `feat/digitization-pipeline`.
- Run a 20-page pilot end to end and report cost per 1,000 pages before any bulk run.
- Ask me only if something blocks progress; otherwise choose sensible defaults and note them.