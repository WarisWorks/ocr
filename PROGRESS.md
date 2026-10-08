# Project Progress

## Current Status

The OCR web app and bulk digitization pipeline are implemented. The October 8,
2026 Vercel production deployment built successfully but was rejected for a
vulnerable TanStack Start version. The verified dependency fix is on
`feat/digitization-pipeline`; production still needs the fix on `main` and a
successful redeployment.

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

## In Progress

- Getting the feature branch fix into `main` and confirming a successful production deployment.

## Remaining / TODO

- Commit/push the fix, merge it into the deployed branch, and verify Vercel readiness.
- Confirm migration/environment setup and the documented 20-page pipeline pilot
  before a bulk run; live provider/database execution was not checked this session.

## Known Issues

- Until redeployment, the hosted app remains on its previously deployed version.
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

## Next Recommended Tasks

1. Publish the dependency fix to `main` and verify the new Vercel deployment.
2. Verify the database/environment setup and run the 20-page digitization pilot.
3. Correct the canonical/SEO domain and assess frontend bundle size separately.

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
