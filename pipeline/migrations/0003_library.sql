-- ─────────────────────────────────────────────────────────────────────────────
-- Searchable library: full-text + semantic (hybrid) search over the digitized
-- books, and a reader view of their pages. Apply after 0001 and 0002.
--
-- Free by design: keyword search is Postgres full-text search, semantic search
-- uses the local multilingual-e5-small embeddings (vector(384)) written by
-- `pipeline/cli/embed.ts`. Neither needs an API key.
--
-- Uyghur is agglutinative (كىتاب → كىتابلار → كىتابلىرىمىزدا), and Postgres has
-- no Uyghur stemmer, so the index uses the 'simple' configuration and queries
-- match words by PREFIX: "كىتاب" finds every suffixed form.
-- ─────────────────────────────────────────────────────────────────────────────

-- Full-text column on chunks (title + content), kept in sync by Postgres.
alter table chunks
  add column if not exists fts tsvector
  generated always as (
    setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('simple', content), 'B')
  ) stored;
create index if not exists chunks_fts_idx on chunks using gin (fts);

-- Build a prefix tsquery from free text: every word must match the start of a
-- word in the chunk ("a b" → 'a':* & 'b':*). Punctuation (Latin and Arabic
-- script) separates words; quoting makes any input safe for to_tsquery.
-- Returns null when the text has no words.
create or replace function library_tsquery(query_text text) returns tsquery
language sql immutable as $$
  select case when count(*) = 0 then null
              else to_tsquery('simple', string_agg(quote_literal(w) || ':*', ' & '))
         end
  from regexp_split_to_table(
         lower(coalesce(query_text, '')),
         '[\s.,;:!?()\[\]{}"''«»“”‘’<>/\\|*&+=_~`@#$%^-]+|[،؛؟۔٪٫٬]+'
       ) as w
  where w <> '';
$$;

-- Hybrid search: keyword and semantic candidates fused by Reciprocal Rank
-- Fusion (score = Σ 1/(60 + rank)). Without query_embedding it is keyword-only.
-- filter: {"document_id": uuid, "author": text, "year": int, "language": text}.
create or replace function search_library(
  query_text      text,
  query_embedding vector(384) default null,
  match_count     int default 10,
  filter          jsonb default '{}'::jsonb
)
returns table (
  id              uuid,
  document_id     uuid,
  chunk_index     int,
  title           text,
  author          text,
  year            int,
  page_start      int,
  page_end        int,
  content         text,
  snippet         text,
  keyword_rank    int,
  semantic_rank   int,
  similarity      float,
  score           float
)
language sql stable as $$
  with q as (
    select library_tsquery(query_text) as tsq
  ),
  scoped as (
    select c.*
    from chunks c
    join documents d on d.id = c.document_id
    where (filter->>'document_id' is null or c.document_id = (filter->>'document_id')::uuid)
      and (filter->>'author'      is null or c.author = filter->>'author')
      and (filter->>'year'        is null or c.year = (filter->>'year')::int)
      and (filter->>'language'    is null or d.language = filter->>'language')
  ),
  keyword as (
    select s.id, row_number() over (order by ts_rank_cd(s.fts, q.tsq) desc, s.id) as rank
    from scoped s, q
    where q.tsq is not null and s.fts @@ q.tsq
    order by rank
    limit greatest(match_count, 1) * 5
  ),
  semantic as (
    select s.id,
           row_number() over (order by s.embedding <=> query_embedding, s.id) as rank,
           1 - (s.embedding <=> query_embedding) as similarity
    from scoped s
    where query_embedding is not null and s.embedding is not null
    order by s.embedding <=> query_embedding
    limit greatest(match_count, 1) * 5
  ),
  fused as (
    select coalesce(k.id, v.id) as id,
           k.rank::int as keyword_rank,
           v.rank::int as semantic_rank,
           v.similarity,
           coalesce(1.0 / (60 + k.rank), 0) + coalesce(1.0 / (60 + v.rank), 0) as score
    from keyword k
    full outer join semantic v on v.id = k.id
    order by score desc, id
    limit match_count
  )
  select c.id, c.document_id, c.chunk_index, c.title, c.author, c.year,
         c.page_start, c.page_end, c.content,
         case when q.tsq is not null and c.fts @@ q.tsq
              then ts_headline('simple', c.content, q.tsq,
                     'StartSel=<<, StopSel=>>, MaxWords=40, MinWords=15, MaxFragments=2, FragmentDelimiter=" … "')
              else left(c.content, 280)
         end as snippet,
         f.keyword_rank, f.semantic_rank, f.similarity, f.score::float
  from fused f
  join chunks c on c.id = f.id
  cross join q
  order by f.score desc, c.id;
$$;

-- Books in the library: documents that have searchable text.
create or replace view library_documents with (security_invoker = true) as
select d.id, d.title, d.author, d.year, d.language, d.page_count, d.status,
       d.created_at, d.updated_at,
       count(c.id) as chunks
from documents d
join chunks c on c.document_id = d.id
group by d.id;

-- Reader view: the best available text of every page (human review first,
-- then the proofread text, then raw OCR). Rejected reviews fall back to OCR.
create or replace view library_pages with (security_invoker = true) as
select p.id, p.document_id, p.page_number,
       case when p.review_status = 'rejected' then p.ocr_text
            else coalesce(p.reviewed_text, p.proofread_text, p.ocr_text)
       end as text,
       case when p.review_status in ('approved', 'edited') then 'reviewed'
            when p.proofread_text is not null and p.review_status <> 'rejected' then 'proofread'
            else 'ocr'
       end as text_source
from pages p;

-- Supabase exposes the public schema to the anon key through PostgREST. These
-- tables are only read through server routes holding the service-role key
-- (which bypasses RLS), so turning RLS on with no policies closes direct
-- anonymous access without affecting the pipeline or the app.
alter table documents enable row level security;
alter table pages     enable row level security;
alter table chunks    enable row level security;
alter table usage_log enable row level security;
-- Views run with their owner's rights unless security_invoker is set, which
-- would let anon read through them; make every view respect RLS too.
alter view document_progress set (security_invoker = true);
alter view usage_daily       set (security_invoker = true);
alter view usage_by_stage    set (security_invoker = true);
