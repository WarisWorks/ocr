-- ─────────────────────────────────────────────────────────────────────────────
-- Aggregation views for the admin dashboard and cost-report.
-- Apply after 0001_init.sql. These let the clients read per-document progress and
-- rolled-up spend without pulling raw rows (PostgREST caps a plain select at
-- 1000 rows, which would under-count at scale).
-- ─────────────────────────────────────────────────────────────────────────────

-- Per-document stage progress.
create or replace view document_progress as
select
  d.id, d.title, d.author, d.year, d.language, d.status, d.page_count,
  d.created_at, d.updated_at,
  count(p.id) filter (where p.ocr_text is not null)       as ocr_done,
  count(p.id) filter (where p.proofread_text is not null) as proofread_done,
  count(p.id) filter (where p.qa_score is not null)       as qa_done,
  count(p.id) filter (where p.needs_review)               as needs_review,
  count(p.id) filter (where p.status = 'error')           as errored,
  count(p.id) filter (where p.status = 'paused_budget')   as paused_budget,
  coalesce((select count(*) from chunks c where c.document_id = d.id), 0) as chunks,
  coalesce((select count(*) from chunks c where c.document_id = d.id and c.embedding is not null), 0) as chunks_embedded
from documents d
left join pages p on p.document_id = d.id
group by d.id;

-- Spend by day × stage × provider.
create or replace view usage_daily as
select
  (created_at at time zone 'UTC')::date as day,
  stage, provider,
  sum(usd)                              as usd,
  sum(input_tokens + output_tokens)     as tokens,
  sum(pages)                            as pages
from usage_log
group by 1, 2, 3;

-- Spend by stage × provider (all-time).
create or replace view usage_by_stage as
select
  stage, provider,
  sum(usd)                           as usd,
  sum(input_tokens + output_tokens)  as tokens,
  sum(pages)                         as pages
from usage_log
group by 1, 2;
