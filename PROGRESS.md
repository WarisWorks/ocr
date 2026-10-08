# Project Progress

## Current Status

The OCR web app and bulk digitization pipeline are implemented. The TanStack
security fix was pushed as `edc1ed4`, passed its Vercel preview, and reached `main`
through PR #13 (`9202ecc`). Production is running, but scanning is blocked by
Mistral account/API access: the matching OCR key returns 429 with a zero effective
request allowance. Clear error handling and retry suppression for this condition
are validated. The user's requested publication uses `feat/digitization-pipeline`;
production needs the OCR changes merged into `main`.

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

## In Progress

- Restoring Mistral OCR account access and verifying an actual successful scan.
- Publishing the verified OCR error-handling changes through the feature branch.

## Remaining / TODO

- Resolve the Mistral account/API access restriction and retest an image and PDF.
- Merge the OCR error-handling changes into `main` and verify the deployment.
- Confirm migration/environment setup and the documented 20-page pipeline pilot
  before a bulk run; live provider/database execution was not checked this session.

## Known Issues

- The `OCR2026` Studio key returns an effective OCR request limit of zero. The
  signed-in account shows Free with API pay-as-you-go disabled, although its
  general Limits page lists 625 OCR pages/minute. The account setting is a likely
  access restriction; restoring service still needs a billing/access change or
  clarification from Mistral support, followed by a successful live OCR request.
- Pipeline OCR still uses its independent retry policy; the local browser/API
  improvement does not change CLI behavior or lift provider limits.
- Builds emit nonfatal large-chunk, vite-tsconfig-paths, and Cloudflare
  inlineDynamicImports warnings.
- Root route SEO metadata uses `aicor.idirak.com`, while the Vercel production
  domain is `aiocr.idirak.com`; this predates the dependency fix.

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
- Share zero-allowance failures across PDF workers so remaining pages do not issue
  doomed requests. Continue reading cached pages and retain in-flight successes;
  individual page errors still allow the rest of a PDF to scan.
- Provider diagnostics log status, effective limit, and request ID only, without
  API keys or document content. Model choice remains configurable; no fallback
  model or provider was silently substituted.

## Next Recommended Tasks

1. Restore Mistral OCR API access and verify image and PDF scans.
2. Publish the OCR error-handling changes and confirm the production behavior.
3. Verify the database/environment setup and run the 20-page digitization pilot.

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
