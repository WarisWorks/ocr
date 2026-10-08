-- ─────────────────────────────────────────────────────────────────────────────
-- Digitization pipeline schema (documents, pages, chunks, usage_log) + RAG RPC.
-- Apply once to the Supabase Postgres database, e.g.:
--   psql "$SUPABASE_DB_URL" -f pipeline/migrations/0001_init.sql
-- or paste into the Supabase SQL editor.
--
-- EMBEDDING DIMENSION: the chunks.embedding column is halfvec(3072), matching the
-- default EMBEDDING_MODEL (OpenAI text-embedding-3-large, 3072 dims). pgvector's
-- HNSW index on the `vector` type caps at 2000 dimensions; `halfvec` (16-bit)
-- supports HNSW up to 4000 dims, so 3072 needs halfvec. If you switch to a
-- provider with ≤2000 dims (Cohere/Voyage/Mistral = 1024), change every `halfvec`
-- and `halfvec_cosine_ops` below to `vector`/`vector_cosine_ops` and set the
-- dimension + EMBEDDING_DIM to match.
-- ─────────────────────────────────────────────────────────────────────────────

create extension if not exists vector;
create extension if not exists pgcrypto;

-- updated_at bump trigger ----------------------------------------------------
create or replace function set_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- documents ------------------------------------------------------------------
create table if not exists documents (
  id              uuid primary key default gen_random_uuid(),
  title           text,
  author          text,
  year            int,
  language        text not null default 'ug',
  source_filename text,
  storage_path    text,                      -- original in Supabase Storage
  page_count      int not null default 0,
  status          text not null default 'ingested',  -- ingested|ocr|proofread|qa|embedded|done|paused_budget|error
  checksum        text not null,             -- sha256 of the original, for idempotent re-ingest
  metadata        jsonb not null default '{}'::jsonb,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create unique index if not exists documents_checksum_key on documents (checksum);
create index if not exists documents_status_idx on documents (status);
drop trigger if exists documents_set_updated_at on documents;
create trigger documents_set_updated_at before update on documents
  for each row execute function set_updated_at();

-- pages ----------------------------------------------------------------------
create table if not exists pages (
  id                   uuid primary key default gen_random_uuid(),
  document_id          uuid not null references documents(id) on delete cascade,
  page_number          int not null,
  storage_path         text,                 -- rendered page image, if any
  ocr_text             text,
  ocr_confidence       real,                 -- 0..1 heuristic, when available
  ocr_engine           text,
  proofread_text       text,
  proofread_model      text,
  proofread_batch_id   text,                 -- Anthropic batch this page is in (for resume)
  proofread_uncertain  jsonb,                -- uncertain_spans[]
  proofread_notes      text,
  qa_model             text,
  qa_score             real,
  qa_diff              jsonb,
  needs_review         boolean not null default false,
  review_status        text not null default 'none',  -- none|pending|approved|edited|rejected
  reviewed_text        text,
  status               text not null default 'ingested',  -- ingested|ocr|proofreading|proofread|qa|embedded|paused_budget|error
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  unique (document_id, page_number)
);
create index if not exists pages_document_idx on pages (document_id);
create index if not exists pages_status_idx on pages (status);
create index if not exists pages_batch_idx on pages (proofread_batch_id);
create index if not exists pages_needs_review_idx on pages (needs_review) where needs_review;
drop trigger if exists pages_set_updated_at on pages;
create trigger pages_set_updated_at before update on pages
  for each row execute function set_updated_at();

-- chunks ---------------------------------------------------------------------
create table if not exists chunks (
  id           uuid primary key default gen_random_uuid(),
  document_id  uuid not null references documents(id) on delete cascade,
  chunk_index  int not null,
  content      text not null,
  token_count  int,
  page_start   int,
  page_end     int,
  title        text,                          -- denormalised doc metadata for filtering
  author       text,
  year         int,
  embedding    halfvec(3072),                 -- see EMBEDDING DIMENSION note at top
  metadata     jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now(),
  unique (document_id, chunk_index)
);
create index if not exists chunks_document_idx on chunks (document_id);
-- Approximate-nearest-neighbour index for cosine similarity.
create index if not exists chunks_embedding_hnsw
  on chunks using hnsw (embedding halfvec_cosine_ops);

-- usage_log ------------------------------------------------------------------
create table if not exists usage_log (
  id                 uuid primary key default gen_random_uuid(),
  stage              text not null,          -- ocr|proofread|qa|embed
  provider           text not null,          -- mistral|anthropic|openai|cohere|voyage
  model              text,
  document_id        uuid references documents(id) on delete set null,
  page_id            uuid references pages(id) on delete set null,
  batch_id           text,
  input_tokens       bigint not null default 0,
  output_tokens      bigint not null default 0,
  cache_read_tokens  bigint not null default 0,
  cache_write_tokens bigint not null default 0,
  pages              int not null default 0,
  usd                numeric(12,6) not null default 0,
  created_at         timestamptz not null default now()
);
create index if not exists usage_log_created_idx on usage_log (created_at);
create index if not exists usage_log_stage_idx on usage_log (stage);
create index if not exists usage_log_provider_idx on usage_log (provider);
create index if not exists usage_log_document_idx on usage_log (document_id);

-- Budget helper: total Claude spend so far (read by the budget cap). ----------
create or replace function pipeline_claude_spend() returns numeric
language sql stable as $$
  select coalesce(sum(usd), 0) from usage_log where provider = 'anthropic';
$$;

-- RAG retrieval RPC ----------------------------------------------------------
-- match_chunks(query_embedding, match_count, filter): cosine-nearest chunks,
-- optionally filtered by document_id / author / year via the `filter` jsonb.
create or replace function match_chunks(
  query_embedding halfvec(3072),
  match_count     int default 8,
  filter          jsonb default '{}'::jsonb
)
returns table (
  id          uuid,
  document_id uuid,
  chunk_index int,
  content     text,
  page_start  int,
  page_end    int,
  title       text,
  author      text,
  year        int,
  metadata    jsonb,
  similarity  float
)
language sql stable as $$
  select
    c.id, c.document_id, c.chunk_index, c.content, c.page_start, c.page_end,
    c.title, c.author, c.year, c.metadata,
    1 - (c.embedding <=> query_embedding) as similarity
  from chunks c
  where c.embedding is not null
    and (filter->>'document_id' is null or c.document_id = (filter->>'document_id')::uuid)
    and (filter->>'author'      is null or c.author = filter->>'author')
    and (filter->>'year'        is null or c.year = (filter->>'year')::int)
  order by c.embedding <=> query_embedding
  limit match_count;
$$;
