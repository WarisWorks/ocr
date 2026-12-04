# Project Progress

## Current Status

The OCR web app and bulk pipeline are implemented. The TanStack security fix
and Mistral zero-allowance error handling reached `main` via PRs #13 and #14.
The free-project constraint is now deployed: web image/PDF scanning
runs with Tesseract.js 7 on the user's device and does not call `/api/ocr`.
Uyghur is the default; 17 explicit languages and a Uyghur + English mode are
available. Page progress, selection, cache, results, editing, history and exports
remain in place. Optional AI actions and bulk pipeline stages still use their
existing providers. Billing has not been enabled. The browser OCR code
was pushed as `17f1bd0`, merged by the user through PR #15 (`b4a8159`), and passed
Vercel's preview and production deployments. A synthetic Uyghur image scan also
completed successfully on `https://aiocr.idirak.com/` with no console errors.
One-click local symbol cleanup is now implemented in the result editor, with
per-file Undo, cleaned PDF page text and translations in all 13 UI languages.
Code commit `4d9e12a` is pushed to `feat/digitization-pipeline`; draft PR #16 is
open and Vercel's preview completed successfully. Cleanup awaits merge to `main`
for production.

## Completed

- Existing image/PDF OCR, editing, exports, history, multilingual UI, and AI actions.
- Existing staged digitization CLIs, migrations, cost controls, and admin review UI.
- Identified the exact Vercel deployment blocker from its build logs.
- Upgraded React Start to 1.168.60, Router to 1.170.41, router-plugin to 1.168.42,
  and resolved start-server-core to the patched 1.169.39 release.
- Synchronized both package-manager lockfiles, including previously missing
  pipeline dependencies in `bun.lock`.
- Updated the root error boundary to use TanStack's `ErrorComponentProps` type.
- Verified Vercel and default Cloudflare builds, SSR routes, typechecks, targeted lint, and all
  32 pipeline tests.
- Verified the security fix's Vercel preview reached Ready and confirmed PR #13
  merged the patched framework version into `main`.
- Reproduced the OCR 429 directly with the configured key and both OCR model
  generations; each reported `x-ratelimit-limit-req-minute: 0`.
- Added an actionable zero-allowance error and nonretryable failure metadata,
  while preserving retries for transient provider/app rate limits.
- Made the web OCR API respect the existing `MISTRAL_OCR_MODEL` setting.
- Added eight OCR regression tests and a separate Bun test typecheck configuration.
- Confirmed a synthetic one-page PDF also returns the same live 429/zero allowance.
- Stopped later PDF provider requests on the account-limit error, preserved cached
  and completed pages, and deduplicated the account error across page workers.
- Pushed OCR improvements as `608369d`, verified the remote branch matches, and
  confirmed their merge into `main` through PR #14.
- Checked Mistral workspace restrictions: monthly spending cap disabled, $0
  current workspace usage, API key creation enabled, and no workspace quota rules.
- Validated free browser OCR on synthetic English/Uyghur images and two PDF pages,
  with measured Uyghur character error of 0.8-3.1% on one short printed paragraph.
- Prepared an unsent Mistral support draft and saved the browser trial report.
- Implemented free browser OCR for images and PDF pages, with one lazy worker
  per document, bounded render size, progress, cancellation cleanup, and cache.
- Localized scanner status/error/privacy copy across all 13 interface languages
  and corrected claims about layout, handwriting, supported languages and limits.
- Verified five real browser-client checks (fresh English/Uyghur images, selected
  PDF page, mixed-language PDF and cached rerun) with zero `/api/ocr` calls.
- Observed a three-page Uyghur book PDF finish in the local app, and tested the
  synthetic image through the app's clipboard input, extraction and history flow.
- Added free local symbol cleanup for the reported backtick, bracket and corrupted
  Arabic-token noise, with exact Undo and original cache/history preserved.
- Added 14 cleanup regressions and verified the English/Uyghur UI, empty-result
  Undo, repeated cleanup, manual-edit invalidation and independent file snapshots.

- Vendored the uyghur-ocr correction engine @56bf727: a 60k-word Uyghur lexicon
  (`public/lexicon/ug-wiki.tsv`, from Uyghur Wikipedia, CC BY-SA) loaded on the
  first AI "Fix" of Uyghur text. On uyghur-ocr's 20-page benchmark, hint
  precision rose from ~11% to ~63% and top-1 suggestion accuracy from ~8% to ~60%.

- Browser OCR now outputs structured Markdown (headings, paragraphs, tables)
  and re-reads lines Tesseract skipped (uyghur-ocr@8f489ed; CER 3.4% → 2.3% on
  its benchmark). Verified in a real browser: heading, paragraphs and a 3×3
  Uyghur table render in Preview. Cache version bumped to `tesseract-7-v2`.

- Searchable library (`/library`, `/library/$id`, `/api/library`): keyword
  search with Uyghur prefix matching, opt-in in-browser "smart" (hybrid) search,
  a page reader, and an "Ask" box that answers only from the found passages via
  the new `/api/ai` `answer` action. Migration `0003_library.sql` adds the FTS
  column, `search_library` (RRF fusion), the library views and RLS. Embeddings
  now default to the free local `multilingual-e5-small` (`vector(384)`).
  Reads go through Supabase or any Postgres via `LIBRARY_DATABASE_URL`;
  `bun run library:seed` loads plain-text books. Tested on local Postgres 16
  (pgvector 0.6) with sample books; not yet connected to a hosted database. The library
  strings are translated into all 13 UI languages (`locales/library.ts`).

- Installable app: service worker (network-first pages, cache-first hashed
  assets and pinned CDN engine files, `/api/*` never cached; registered only
  in production on the real site, not in editor previews), Web Share Target
  (`/share-target`), batch "Download all (.zip)", and the library API
  documented in `public/openapi.json` (contract-tested against the code).
  Verified in Chromium on a production build: offline reload, sharing two
  images, batch OCR and the ZIP. The manifest no longer lists screenshots
  that never existed. Bump `VERSION` in `public/sw.js` when caching rules change.

## In Progress

- No remaining integration/deployment work for the selected free scanner.
- Measuring quality on representative Uyghur books; mixed-language recognition
  introduced Latin fragments in a book scan, so Uyghur-only is the default.

## Remaining / TODO

- Validate broader book quality and mobile/browser performance on production.
- Validate mobile memory/performance and more book scans before claiming quality
  comparable to Mistral; handwriting, table and figure detection are not included.
- Confirm migration/environment setup and the documented 20-page pipeline pilot
  before a bulk run; live provider/database execution was not checked this session.
- Connect the library to a hosted database (the Supabase free plan's two-project
  limit is reached; a free Neon/other Postgres works via `LIBRARY_DATABASE_URL`),
  apply 0001–0003, seed or embed books, and set the env var on Vercel.

## Known Issues

- The `OCR2026` Studio key returns an effective OCR request limit of zero. The
  signed-in account shows Free with API pay-as-you-go disabled, although its
  general Limits page lists 625 OCR pages/minute. The account setting is a likely
  access restriction; restoring service still needs a billing/access change or
  clarification from Mistral support, followed by a successful live OCR request.
- Official Mistral documentation describes free included API usage, while the
  current key is denied at runtime. Disabled pay-as-you-go does not establish
  why this account's free OCR allowance is unavailable; ask support for the
  precise restriction before treating payment as the only remedy. No visible
  workspace spending cap or quota rule explains the zero allowance.
- Browser OCR runs successfully on synthetic printed paragraphs and a three-page
  book PDF in desktop Chrome. The book output contains recognition errors; its
  accuracy has not been measured against a reference. Handwriting, complex
  layouts and mobile performance still need validation. There is no automatic
  detection across all languages or built-in table/figure extraction.
- Initial scanner use downloads public core/language assets from jsDelivr;
  blocked/offline asset loading shows an error. No fully offline availability is
  promised. Optional AI tools and bulk stages remain provider-dependent.
- Symbol cleanup uses heuristics, not proofreading. Ambiguous text/letter errors
  can remain, and intended dense symbol clusters can be removed. Review changes;
  Undo is available until the next edit or rescan. The existing freeform editor
  does not map arbitrary manual edits back into original per-page Markdown;
  cleanup processes both representations independently without losing those edits.
- Pipeline OCR still uses its independent retry policy; the local browser/API
  improvement does not change CLI behavior or lift provider limits.
- Builds emit nonfatal large-chunk, vite-tsconfig-paths, and Cloudflare
  inlineDynamicImports warnings.

## Technical Decisions

- Preserve the existing Vite/Lovable/Nitro configuration: the failing deployment
  correctly selected Vercel and completed compilation.
- Patch the affected dependencies; do not bypass Vercel's vulnerability check.
- Align direct Router/plugin versions with Start to avoid duplicate router cores.
- Regenerate Bun's text lockfile from the npm lockfile with Bun 1.4.2 in an isolated
  temporary directory, preserving the same resolved versions for both managers.
- Ignore `.vercel/` because it contains local deployment metadata/build artifacts.
- Treat an explicitly zero provider allowance as nonretryable; retries cannot
  repair account access. Preserve existing retry behavior for transient 429/5xx.
- The optional Mistral endpoint retains zero-allowance handling. Web scanning
  bypasses that provider entirely, while preserving cached and successful pages
  across local recognition failures.
- Provider diagnostics log status, effective limit, and request ID only, without
  API keys or document content. Model choice remains configurable; no fallback
  model or provider was silently substituted.
- Preserve the user's free-project constraint. Paid activation was investigated,
  not authorized or performed. Tesseract.js 7 is now the web scanning engine;
  API/CLI provider architecture remains independent.
- Default to Uyghur instead of combined Uyghur/English for book accuracy. Keep
  the combined mode explicitly labelled; it is not all-language auto detection.
- Process PDF pages sequentially with one worker, and isolate result-cache keys
  by engine version and language. Release successful workers and page canvases.
- Ignore `.vercel` in ESLint so generated server bundles do not stall linting.
- Keep cleanup optional and local, without provider requests or extra packages.
  Preserve original scan history/cache. Snapshot text, pages and detected language
  on the job for Undo; manual/AI edits invalidate it to avoid erasing later work.
- Keep the OCR trial isolated under `/private/tmp/text-weaver-free-ocr`. Its npm
  packages, model downloads, source files, and generated fixtures are not project
  dependencies or deployed assets. Reuse the existing pdf.js render path if adding
  browser OCR; the related `WarisWorks/uyghur-ocr` repository already wraps
  Tesseract.js 5.1.0 with reusable worker/segmentation/layout conventions.

## Next Recommended Tasks

1. Check representative Uyghur book pages on production and manually assess errors.
2. Validate real Uyghur book quality and mobile behavior; use explicit language.
3. Verify database/environment setup before the independent digitization pilot.

Check the new symbol cleanup on the user's book scans after the feature branch
is reviewed/merged; adjust narrow patterns from real examples without guessing
missing words or deleting ordinary page numbers.

## Session History

### 2026-10-08

**Goal**
Diagnose why Vercel failed after the digitization pipeline branch was pushed.

**Completed**
- Read repository instructions, route/pipeline documentation, and relevant code.
- Inspected deployment `dpl_6qZ7xF9KSjv76LR1pyk3dTzFdRzC` using the Vercel CLI.
  The production build at merge commit `ac21859` completed; output deployment was
  blocked by CVE-2026-102989 in React Start 1.168.26.
- Installed patched, compatible TanStack packages and confirmed deduplication.
- Updated npm and Bun lockfiles, the root error-handler type, and generated routes.
- Added persistent project/progress documentation and ignored Vercel local output.
- Passed `VERCEL=1 npm run build`, the default `npm run build`, app and pipeline TypeScript checks,
  `eslint src/routes/__root.tsx`, and `bun run test:pipeline` (32 passing tests).
- Invoked the built Vercel server handler locally: `/`, `/history`, and
  `/admin/digitize` returned 200 HTML; a missing route returned 404; the admin API
  returned 503 without configuration/authentication, without contacting Supabase.
- Confirmed both lockfiles match the manifest, contain the patched framework
  versions, and avoid duplicate Start/Router installations; `git diff --check` passed.

**Files Changed**
- `package.json`
- `package-lock.json`
- `bun.lock`
- `src/routes/__root.tsx`
- `src/routeTree.gen.ts` (automatically regenerated)
- `.gitignore`
- `PROJECT.md`
- `PROGRESS.md`

**Important Notes**
- No production deployment, remote configuration change, commit, or push was
  performed in this session.
- The original local build also passed; the failure was Vercel's security gate,
  not compilation, Git upstream configuration, or the Nitro deployment preset.
- Advisory: https://github.com/TanStack/router/security/advisories/GHSA-qx66-fv34-fjm8

**Next**
- Commit/push these changes, get them onto `main`, and confirm Vercel deploys them.

### 2026-10-08

**Goal**
Commit and push the verified dependency fix at the user's request.

**Completed**
- Reviewed the changes and confirmed the existing branch/upstream are
  `feat/digitization-pipeline` / `origin/feat/digitization-pipeline`.
- Confirmed the patch still matches the previously validated changes and
  `git diff --check` passes.
- Prepared the dependency, error-boundary, generated-route, ignore, and project
  documentation changes for a normal commit and push.

**Files Changed**
- `PROGRESS.md` (publication handoff; patch files are listed in the session above).

**Important Notes**
- Push the existing feature branch without rewriting published history.
- Production follows `main`; a feature branch push requires a subsequent merge
  to update the production deployment.

**Next**
- Verify the pushed commit's Vercel preview, then merge the fix into `main`.

### 2026-10-08

**Goal**
Diagnose and improve handling of OCR 429s that also occur for a single image.

**Completed**
- Read the OCR API, browser request/retry flow, cache, limits, pipeline, and notes.
- Confirmed recent production `/api/ocr` 429s from Vercel request logs.
- Made two controlled Mistral probes using the public site preview image: both
  `mistral-ocr-latest` and `mistral-ocr-2512` returned 429, `rate_limited`, code
  `1300`, with both the request limit and remaining requests equal to zero.
- Confirmed the local key matches the masked `OCR2026` key in the signed-in
  Mistral account. Read its Free plan, disabled API pay-as-you-go, and displayed
  organization OCR allowance of 625 pages/minute; no billing setting was changed.
- Added a specific `OCR_PROVIDER_LIMIT_ZERO` error with `retryable: false`,
  removed misleading Retry-After metadata for this failure, and prevented both
  server and browser retry loops from repeating a zero-allowance image request.
- Added bounded provider diagnostics and enabled the documented OCR model override.
- Passed the app and OCR-test typechecks, targeted lint, Vercel build, five OCR
  regression tests, and all 32 existing pipeline tests.
- Exercised the compiled Vercel handler with a mocked zero-allowance response:
  one provider call, a clear nonretryable 429, and no Retry-After header. Existing
  `/`, `/history`, and `/admin/digitize` pages still returned 200 HTML.

**Files Changed**
- `src/routes/api/ocr.ts`
- `src/lib/ocr-client.ts`
- `src/lib/ocr-types.ts`
- `tests/ocr.test.ts`
- `tests/tsconfig.json`
- `package.json`
- `PROJECT.md`
- `PROGRESS.md`

**Important Notes**
- Scanning is not yet restored: the provider still rejects the configured key.
  A general dashboard allowance is not proof that the key can use the live API.
- The code improvement is local; no commit, push, or deployment was performed
  for this OCR change. The earlier security fix is already on `main`.
- Mistral account/billing activation must be completed by the user. The browser
  is left on the Subscription page with the API pay-as-you-go Enable link visible.
- API keys and document content were not logged; probes used a public site asset.

**Next**
- Resolve account access, rerun one live image probe, then publish the verified
  error-handling change and confirm production scanning.

### 2026-10-08

**Goal**
Investigate the reported PDF failure and prevent repeated page requests when OCR
account access is unavailable.

**Completed**
- Generated a nonprivate one-page PDF in memory and sent one controlled request
  to Mistral using the existing key. It returned 429, code `1300`, with effective
  request limit and remaining requests both zero, matching the image failure.
- Kept the structured account-error code in client exceptions and shared it among
  PDF workers. Remaining uncached pages settle as errors without provider calls;
  cached results and successful in-flight pages remain available.
- Added three PDF regressions covering bounded provider requests, a single account
  error, final page statuses, cached/partial results, and ordinary per-page errors.
- Passed all eight OCR tests, app/test TypeScript checks, targeted lint, and the
  Vercel production build.

**Files Changed**
- `src/lib/ocr-client.ts`
- `tests/ocr.test.ts`
- `PROJECT.md`
- `PROGRESS.md`

**Important Notes**
- PDF upload support is present; the live failure occurs at the same Mistral
  account limit as image OCR. These code changes do not restore provider access.
- Live PDF request ID: `01a11ac3-77a7-7278-81e0-f544dcf63d0e`.
- OCR changes remain local, without a commit/push or billing change.

**Next**
- Restore account access and verify one successful image and PDF scan, then
  publish the error-handling improvements.

### 2026-10-08

**Goal**
Commit and push the verified image/PDF OCR error-handling changes at the user's request.

**Completed**
- Reviewed the complete patch and new regression tests against the previously
  validated implementation; `git diff --check` passed.
- Confirmed the feature branch tracks `origin/feat/digitization-pipeline`.
- Prepared the OCR API/client/types, test script and tests, and project notes for
  a normal commit and push without rewriting published history.

**Files Changed**
- `PROGRESS.md` (publication handoff; OCR files are listed in the sessions above).

**Important Notes**
- Validation already passed: eight OCR tests, app/test typechecks, targeted lint,
  Vercel build, and 32 existing pipeline tests. The code has not changed since
  those checks.
- Production tracks `main`; this feature branch push requires a subsequent merge.
- Publishing clearer errors does not lift Mistral's zero OCR request allowance.

**Next**
- Verify the feature branch preview and merge the OCR changes into `main`.
- Restore Mistral account access and confirm successful image/PDF scans.

### 2026-10-08

**Goal**
Investigate the specific zero-request-limit message seen after deployment.

**Completed**
- Confirmed GitHub `main` is merge commit `b80ea096`, containing the OCR fix
  through PR #14. The reported message comes from the new account-error path.
- Rechecked the signed-in Mistral Subscription page: Free plan and API
  pay-as-you-go disabled, with an Enable link still available.
- Read current official Mistral subscription/rate-limit documentation. Enabling
  pay-as-you-go unlocks Tier 1, but a successful live request is still required
  to establish that this specific account's OCR access has been restored.
- Opened the Enable PAYG form and left it available for user handoff. It requires
  billing information, payment setup, and acceptance of terms before subscription.
- Saved a screenshot at `/private/tmp/text-weaver-mistral-enable-payg.png`.

**Files Changed**
- `PROGRESS.md`

**Important Notes**
- No application code, account settings, billing fields, payment details, or terms
  were changed. No subscription was activated and no support message was sent.
- The remaining blocker is provider account access. This investigation did not
  rerun builds/tests or send another OCR probe; existing validation is unchanged.
- Official references: https://docs.mistral.ai/admin/billing-usage/subscriptions
  and https://help.mistral.ai/en/articles/698531-why-am-i-hitting-api-rate-limits-and-how-do-i-increase-them

**Next**
- User completes API pay-as-you-go setup, then verify one live image and PDF.
- If the effective OCR allowance remains zero, contact Mistral support with the
  organization and request IDs, without including API keys or private documents.

### 2026-10-08

**Goal**
Answer the OCR pricing question and preserve the user's free-project constraint.

**Completed**
- Checked current official pricing: standard OCR 4.1 is USD $4 per 1,000 pages
  ($0.004/page). This is OCR pricing only, before taxes and other AI services.
- Confirmed official documentation describes free included API usage. The live
  zero-allowance rejection does not establish that payment is the only remedy.
- Checked Tesseract.js browser support and Tesseract's available Uyghur (`uig`)
  language model. The app already renders PDFs via pdf.js; a browser OCR trial
  could reuse that path without OCR API charges.
- Recorded the user preference for a free project in persistent project notes.

**Files Changed**
- `PROJECT.md`
- `PROGRESS.md`

**Important Notes**
- No paid billing was enabled, no model/provider was changed, and no API requests
  or support messages were sent. Browser OCR quality remains untested.
- Sources: https://docs.mistral.ai/inference/pricing,
  https://docs.mistral.ai/admin/billing-usage/usage-limits,
  https://github.com/naptha/tesseract.js, and
  https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions.html

**Next**
- Choose between investigating the blocked free account allowance and validating
  browser OCR before changing the existing OCR implementation.

### 2026-10-08

**Goal**
Check free Mistral access and practically validate browser OCR for Uyghur images
and PDFs at the user's request.

**Completed**
- Read current project state and current official free-usage/support documentation.
- Inspected the signed-in Subscription, Billing, workspace Settings, Limits, and
  Quota pages without changing account state. The account is Free, pay-as-you-go
  is off, no payment method is added, monthly workspace usage is $0, its spending
  cap is disabled, and no workspace quota rules exist. No UI remedy was found
  that explains or restores the effective zero OCR request allowance.
- Read OCR engine/assets configuration from the related `WarisWorks/uyghur-ocr`
  repository, which already uses Tesseract.js 5.1.0 and an ALKATIP Gezit font.
- Installed Tesseract.js 7.0.0 in a temporary folder, leaving this app's package
  manifest and lockfiles unchanged. Created a localhost-only browser trial using
  the existing pdf.js and pdf-lib packages, without a provider API or credentials.
- Ran six synthetic cases in Chrome: English PNG, Uyghur PNG in ALKATIP Gezit and
  Noto Naskh Arabic, lightly blurred Uyghur PNG, and English/Uyghur PDF pages.
  Both English cases had 0/91 character edits; the Uyghur cases had 1-4/130 edits
  (0.8-3.1%), involving punctuation and spaces. Warm recognition took 0.20-0.36 s
  per case on this desktop; cold startup/recognition was slower.
- Measured edit distance against known input after NFKC normalization, removal
  of direction controls, and whitespace collapse. Tesseract confidence was not
  treated as accuracy. The same short Uyghur paragraph was reused across cases.
- Fixed a trial-only pdf.js cleanup call to use the loading task's `destroy()`;
  reran the trial and verified its complete status, all six outputs, and report.
- Visually inspected generated Uyghur PNG/PDF-rendered inputs for legibility and
  clipping. Used the app's browser pdf.js renderer; Poppler is not installed.
- Saved a standalone report, metrics JSON, screenshot, and unsent support draft
  under `/private/tmp/text-weaver-free-ocr`.

**Files Changed**
- `PROGRESS.md`
- Temporary trial files/artifacts under `/private/tmp/text-weaver-free-ocr` only.

**Important Notes**
- No paid billing, account settings, API keys, app dependencies, production code,
  or deployment were changed. No Mistral OCR request or support message was sent
  during this trial; third-party downloads were public runtime/model/font assets.
- No real scan path was supplied, so the results establish synthetic feasibility
  rather than real book accuracy or full parity with Mistral's Markdown/figures.
- Results: `/private/tmp/text-weaver-free-ocr/results.html` and `report.json`;
  screenshot: `report-preview.png`; support draft: `mistral-support.txt`.
- Current app builds/tests were not repeated because application code is unchanged.
  Trial JS/Python syntax checks and report assertions passed; `git diff --check`
  also passed.

**Next**
- Integrate a free browser OCR option if selected, preserving page progress/cache
  and existing editing/export/history behavior, then test an actual Uyghur scan.
- Have Mistral support clarify the free allowance/runtime-access mismatch using
  the prepared draft, without sharing secret keys or private documents.

### 2026-10-08

**Goal**
Integrate the browser OCR engine the user selected, keeping web scanning free.

**Completed**
- Added pinned Tesseract.js 7.0.0 and synchronized npm/Bun locks. Resolved package
  versions match, including the patched TanStack framework and core packages.
- Replaced web `/api/ocr` uploads with local photo decoding and existing pdf.js
  rendering. One lazy WASM worker reads selected pages and is terminated after
  the document; canvases are released per page. First use downloads language data.
- Preserved progress, streamed page results, partial failures, cached reruns,
  history, editable text and export shapes. Engine/version/language cache keys
  isolate old Mistral data. Startup failures are bounded and reported once.
- Added localized startup/recognition progress and useful unreadable-image,
  download, page-read and empty-result states in all 13 UI locales.
- Corrected privacy, file-size, language-count, handwriting and layout claims.
  Browser OCR is plain text, with no table/figure detection. Optional AI remains
  Mistral-backed and retains its explicit provider privacy note.
- Set the default to Uyghur after observing Latin fragments in the combined-mode
  book scan. Seventeen explicit languages and optional Uyghur + English remain.
- Ran five Chrome integration checks through the actual client/worker/PDF/cache:
  fresh English and Uyghur images, selected PDF page 2, mixed two-page PDF and a
  cached rerun. All passed, with zero `/api/ocr` calls. English character error
  was 0%; Uyghur image 3.1%, Uyghur PDF 3.8% on the short synthetic paragraph.
  Cold result-cache runs took roughly 1.6-4.4 seconds here; this is not a general
  performance claim. Language assets were already cached from previous trials.
- Tested the actual app's clipboard-image input, completed extraction, result
  controls, editable text, rendered preview, cached rerun and local history. Observed a user-loaded three-page Uyghur book PDF
  complete with page progress. Its output needs manual correction and was not
  scored against a reference.
- Kept temporary fixtures outside committed source and removed the local public
  smoke page before final build. Saved metrics in the temporary trial directory.
- Passed all 11 OCR tests and 32 pipeline tests, web/test/pipeline typechecks,
  repository lint (zero errors; 11 pre-existing warnings), Vercel production
  build, and `git diff --check`. Generated worker assets are present in the build.
- Excluded generated `.vercel` output from lint after it caused a stalled check.

**Files Changed**
- `src/lib/browser-ocr.ts`
- `src/lib/ocr-client.ts`, `ocr-cache.ts`, `ocr-languages.ts`, `ocr-types.ts`, `pdf.ts`
- `src/routes/index.tsx`
- `src/lib/i18n/locales/*.ts`
- `tests/ocr.test.ts`
- `package.json`, `package-lock.json`, `bun.lock`, `eslint.config.js`
- `PROJECT.md`, `PROGRESS.md`

**Important Notes**
- No billing, provider credentials, account settings or bulk pipeline behavior
  were changed. The Mistral account restriction is unresolved but no longer blocks
  the new web scanner. Optional AI actions can still depend on provider access.
- Chrome extension file-chooser upload required file-URL access; did not change
  extension permissions. Used the existing clipboard flow and a temporary local
  developer smoke page for automated browser verification instead.
- Browser integration metrics: `/private/tmp/text-weaver-free-ocr/integration-results.json`.
- Remaining accuracy limits: handwriting, figures/tables, complex page layouts,
  mobile/browser compatibility and full offline behavior are not promised.

- Pushed code commit `17f1bd0` to `feat/digitization-pipeline`. Confirmed the user
  merged PR #15 into `main` as `b4a8159`; Vercel reported both preview and
  production deployments completed successfully. The attempted draft PR was
  unnecessary because the user had already created and merged the real PR.
- Verified the live site shows the new Uyghur UI/scanner, completes a synthetic
  Uyghur image scan, enables results/history, and has no captured console errors.
  A user-created book PDF result was already present in production history.
- Saved the production result screenshot at
  `/private/tmp/text-weaver-free-ocr/production-free-ocr.png`.

**Next**
- Use Uyghur for book scans and validate recognition quality on representative
  pages, especially complex layouts. Test mobile performance before broader claims.

### 2026-10-08

**Goal**
Add one-click cleanup for the symbol noise reported after OCR, keeping the
project free and providing Undo.

**Completed**
- Added an independent local “Clean symbols” action beside the result view tabs.
  It removes recognizable repeated symbol/bracket clusters, stray direction marks
  and the reported Arabic token containing repeated @ signs and embedded digits.
- Kept ordinary text, page/list numbers, dates, amounts, normal punctuation,
  Markdown, links, contact details and code in the covered regression examples.
  No provider calls or new dependencies are required.
- Cleaned both editable document text and per-page Markdown without mutating
  source pages, image metadata, OCR cache or saved scan history.
- Added exact one-step Undo for text/pages/detected language on each job. Repeat
  cleanup with no changes keeps Undo; manual/AI edits and rescans invalidate it.
- Translated all six action/help/status messages into the 13 interface languages.
- Passed 25 OCR/cleanup tests (14 new cleanup cases), 32 existing pipeline tests,
  web and test TypeScript checks, repository lint (0 errors, 11 existing warnings),
  the Vercel production build and `git diff --check`.
- Verified the reported examples in desktop Chrome; checked exact Undo, empty
  cleaned output with usable Undo, repeat/no-change behavior, manual edit protection,
  original saved history, independent file snapshots, Copy, Preview and Uyghur RTL.
- Completed another synthetic Uyghur image scan through the actual local app.
  Added known artifact fixtures to its editable result to exercise cleanup.

**Files Changed**
- `src/lib/ocr-cleanup.ts`
- `src/components/result-panel.tsx`, `src/routes/index.tsx`
- `src/lib/i18n/locales/*.ts`
- `tests/ocr-cleanup.test.ts`, `package.json`
- `PROJECT.md`, `PROGRESS.md`

**Important Notes**
- Cleanup is heuristic symbol removal, not word correction. Dense intentional
  symbol sequences can resemble artifacts; the UI asks users to review and offers
  Undo before their next edit. Ambiguous recognition mistakes can remain.
- Arbitrary manual editor changes already do not update original per-page text;
  cleanup honors those document edits and separately cleans the stored pages.
- Chrome dev logs showed existing root theme/browser-extension hydration attribute
  mismatches (`html.className` and `body.cz-shortcut-listen`), unrelated to cleanup.
- Visual proof: `/private/tmp/text-weaver-ocr-cleanup.png`.
- The root test script now names both OCR test files explicitly. No dependency
  versions changed, so the npm and Bun locks remain valid and unchanged.
- Pushed `4d9e12a43a942dfd457506b11cb1a75d97435a36` and verified the remote
  feature branch matches. Created draft PR #16:
  `https://github.com/WarisWorks/text-weaver/pull/16`.
- Vercel reported “Deployment has completed” for the code commit:
  `https://vercel.com/warisworks-projects/ocr-ai-2026/HTYqRzmjJ6gYxg3NeT7B28kFypJQ`.
  The PR is still open/draft; no production merge was performed.

**Next**
- Review/merge the feature branch for production, then try cleanup on real Uyghur
  book pages and add narrowly targeted regressions for any remaining symbol noise.
