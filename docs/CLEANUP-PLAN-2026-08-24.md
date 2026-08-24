# Cleanup Plan — 2026-08-24

## Workspace Inventory

### Active product

- `.` — Next.js app `confraria-pedra-branca`, deployed via Netlify to `https://confrariapedrabranca.com.br`.
- `supabase/` — production-linked Supabase schema, migrations and edge function config. Treat as production-sensitive.

### Tooling / framework packs

- `.aios-core/` — local AIOS framework package. Has its own `package.json` and `node_modules`; keep unless AIOS is intentionally removed.
- `squads/squad-creator-pro/` — proprietary AIOS squad pack. Keep as tooling content, not part of the Confraria runtime.
- `Confraria Pedra Branca — Design System/` — design/reference package. Keep as source/reference material, not runtime code.

### Generated or local-only artifacts

- `.next/`, `.next.bak-cache-corrompido/`, `.netlify/`, `playwright-report/`, `test-results/`, `.DS_Store` — generated/ignored artifacts.
- `Logos/*.mp4`, `Logos/*.MOV`, `confraria_contatos.numbers`, `Confraria Pedra Branca — Design System.zip` — local media/data assets; ignored but not automatically safe to delete.

## Completed Safe Cleanup

- Removed generated ignored caches/reports:
  - `.next.bak-cache-corrompido/`
  - `.netlify/`
  - `.next/`
  - `playwright-report/`
  - `test-results/`
- Removed `.DS_Store` files across the workspace.
- Added `npm test` script to run Playwright.
- Updated E2E tests so they target current live routes instead of removed modules:
  - public landing
  - login page
  - current protected routes
  - current API routes (`members`, `events`, `draws`, `forgot-password`)

## Validation Results

- `npm run lint` — passed with 2 pre-existing `react-hooks/exhaustive-deps` warnings.
- `npm run typecheck` — passed.
- `npm test` — passed, 20/20 Playwright tests.
- `npm run build` — passed with the same lint warnings and the known Next dynamic-route notice for `/api/profile`.

## Findings

### P0 — Dirty worktree contains a large staged product removal

There are staged deletions for legacy modules:

- companies
- prospects
- pre-registration admin
- business transactions
- public `quero-conhecer`
- dashboard stats/report routes and hooks

The current app builds without those modules, so the direction appears intentional. It should still be reviewed as a single "scope confirmation" before commit because it removes whole product surfaces and their tests.

### P1 — Documentation still describes removed modules

Several docs still list modules that are no longer present in the app:

- `CLAUDE.md`
- `docs/brownfield-architecture.md`
- `docs/prd.md`
- `docs/PLANO-MELHORIAS.md`
- older stories under `docs/08-STORIES/`

Recommended action: after confirming the module removal, update "current state" docs while preserving older docs as historical records where appropriate.

### P1 — DB schema keeps legacy/deprecated tables and migrations

Known schema cleanup remains blocked by production safety requirements:

- deprecated `consortium_groups`
- legacy `_deprecated_members`
- duplicate/conflicting prospects migrations
- cleanup migrations documented in `docs/08-STORIES/2.2.story.md`

Recommended action: run Supabase audit + snapshot before any DB cleanup. Do not run destructive migrations from local without operator approval.

### P1 — Root test gate was incomplete

`npm test` was missing even though the project has Playwright specs and AGENTS requires the command. This was fixed by adding the script and updating stale specs.

### P2 — Ignored local media/data should be classified

Large ignored files remain:

- `Logos/copy_005841FD-1E9C-4040-8BA0-B36F44FBC6B6.MOV`
- `Logos/motion.mp4`

They are not runtime assets after the performance work, but they may be original media sources. Keep until Fabio confirms whether they can be archived outside the repo.

### P2 — AIOS framework dependencies are local-only

`.aios-core/node_modules/` is 43 MB and ignored. It is safe to recreate with install commands, but keeping it avoids disrupting AIOS tooling. Do not delete automatically.

## Prioritized Plan

1. Confirm the large staged product removal and decide if those surfaces are permanently retired.
2. Commit the cleanup as one intentional change set after validation.
3. Update current-state documentation to match the slimmed app.
4. Run production DB audit + snapshot before any schema cleanup.
5. Archive or delete ignored media only after confirming whether it is source material.
6. Add focused tests for the member creation and consortium creation flows.
7. Later: review unused dependencies after the legacy module removal is committed.
