# Implementation Plan

**Date:** 2026-12-04  
**Benchmark inputs:** `docs/reports/analysis/01-repository-and-code-audit.md`, `02-database-audit.md`, `03-dependencies-security-performance.md`  
**Rule:** phase order is mandatory; each phase ends with a verification gate.

## Phase A — Global OpenCode setup (no app code)

1. Back up `C:\Users\<user>\.config\opencode\opencode.json` to a timestamped `.bak`.
2. Add project-scoped, read-only Supabase MCP entry through the official OAuth remote server:
   - URL form: `https://mcp.supabase.com/mcp?project_ref=yicpeyjzorlypminlpec&read_only=true`
   - Type: `remote`
   - No PAT inline, no account-wide scope, no write tools.
3. Run `opencode mcp auth supabase` and complete OAuth in the browser.
4. Verify after restart: `opencode mcp list` shows `supabase` connected. If tools remain unavailable, verify via CLI `supabase projects list` after the user completes `supabase login`; report the exact blocker. Do not use the exposed PAT in a command argument.
5. GitHub MCP: already connected with a local token. Verify only; do not duplicate or expand scopes.
6. Record paths and non-secret diagnostics in the final report.

**Gate:** MCP status and CLI auth state captured honestly. Blocked status is acceptable if documented; do not fabricate verification.

## Phase B — Dependency modernization

1. Upgrade in one controlled batch using exact versions:
   - `next@15.5.29`, `eslint-config-next@15.5.29`
   - `react@19.3.1`, `react-dom@19.3.1`, `@types/react@19.3.3`, `@types/react-dom@19.3.0`
   - `drizzle-orm@0.45.4`, `drizzle-kit@0.31.11`
   - `zod@4.6.7`
   - `@supabase/supabase-js@2.120.0`, `@supabase/ssr@0.12.7`
   - `nuqs@2.10.3`, `recharts@3.11.3`, `@hookform/resolvers@5.2.x`
   - `eslint@9.39.x`, `tailwindcss@4.3.5`, `@tailwindcss/postcss@4.3.5`
2. Add `overrides` only where the tree still resolves vulnerable versions:
   - `esbuild` → patched 0.25+ (single resolution), `uuid@^11.1.1`, `tmp@^0.2.7`, `postcss` → fixed 8.5.x if needed.
3. Run `npm install`; if npm 12 blocks scripts, review with `npm install-scripts ls`, then `npm install-scripts approve esbuild sharp` (pinned entries in `package.json`).
4. Run `npm audit fix` **without** `--force`; re-audit. Remaining ExcelJS transitive advisories documented, not force-downgraded.
5. Migrate Zod schemas and any Next/Supabase API changes required by the chosen versions.
6. Verify: `npx tsc --noEmit`, `npm run lint`, `npm run build`, Excel export smoke test, `npx drizzle-kit --version`.

**Rollback:** revert `package.json`/`package-lock.json` together; `node_modules` is disposable. Do not commit unless instructed.

## Phase C — Database indexes and seed

1. Add `src/db/apply-indexes.ts`; execute idempotent `CREATE INDEX IF NOT EXISTS` statements:
   - `mess(user_id)`, `mess(created_at)`, `mess(status)`, `mess(status_capacity)`
   - `rooms(user_id)`, `rooms(mees_id)`, `rooms(created_at)`, `rooms(status_capacity)`
   - `employes(user_id)`, `employes("roomId")`, `employes(created_at)`, `employes(status)`, `employes(gender)`
   - composites: `rooms(user_id, mees_id)`, `employes(user_id, "roomId")`, `mess(user_id, created_at)`, `employes(user_id, created_at)`
2. Add `src/db/seed.ts` per `02-seeder-design.md`.
3. Wire `db:indexes` and `db:seed` scripts; keep `tsx` + `dotenv/config`.
4. Preflight: owner exists in `profiles`; no synthetic name belongs to another owner; print planned counts only.
5. Execute indexes, then seed. Verify counts, 8 employees/room, owner on every row, trigger statuses, and re-run idempotency (second run changes no counts).

**Rollback:** seed is additive/upsert-only. If a preflight collision is detected, abort before writes. No truncation, no deletes of unrelated rows.

## Phase D — Performance and correctness

Ordered by measured impact:

1. `src/queries/user.ts`: drop `"use server"` (it is a query module), wrap `getUser` in React `cache()` for per-request dedupe; return null on error.
2. `src/utils/supabase/middleware.ts`:
   - remove dead `/protected` branch;
   - redirect authenticated `/` to `/dashboard`;
   - redirect unauthenticated `/dashboard/*` to `/sign-in`;
   - keep `getUser()` for token refresh.
3. `src/queries/getUser.ts`: remove read-only transaction; single indexed select; keep cache/tags.
4. `src/lib/action/welcome.ts`: remove debug logs and ineffective tag names; revalidate `user-${id}`, `profile`, `user-profile`; keep one update returning the row.
5. Dashboard pages: rely on React cache for the user; do not add new fetch layers. Only remove duplicate work proven by measurement.
6. Query modules: remove read-only `db.transaction()` wrappers where all statements are independent; use `Promise.all` on the pool. Keep transactions for multi-write invariants only.
7. `src/queries/dashboard-queris.ts`: fix mess/room date aliases in `getCountsByDate`; verify chart output.
8. Room export: scope the total count by `user_id` (same filter as rows).
9. CRUD actions (`mess-actions.ts`, `rooms-actions.ts`, `employee-actions.ts`):
   - require an authenticated user before writes;
   - every update/delete includes `eq(table.userId, user.id)`;
   - bulk operations include `and(inArray(id, ids), eq(table.userId, user.id))`.
10. Remove debug `console.log` in `stepper.tsx`, `country-dropdown.tsx`, `useLoadMore.ts`; keep `console.error`/`warn`.
11. Measure after: `/sign-in`, `/dashboard`, `/dashboard/mess`, `/dashboard/rooms`, `/dashboard/employe`; record median of 3 warm requests, plus DB query timings and Auth call counts.

**Rollback:** each change is localized; revert by file. Indexes are additive and can remain.

## Phase E — Documentation and QA

1. Update `README.md`: verified stack, install (npm 12 note), env vars, `db:indexes`, `db:seed`, dev/build/lint/typecheck, Supabase setup, no secrets.
2. Start app on port 3000 (stop the stale PID only after confirming it is this repo's dev server; otherwise use 3001 and document).
3. Run `agent-browser` QA per `03-qa-test-plan.md`; capture console/network/hydration.
4. Write `docs/reports/testing/01-e2e-qa-report.md` with pass/fail/blocked per case and before/after timings.
5. Final rescan of docs/README for secrets; `git status`/`git diff` review.
6. Produce the 10-section final report.

## Exact change list

| File | Change |
| --- | --- |
| `package.json`, `package-lock.json` | upgrades, overrides, `allowScripts`, db scripts |
| `src/db/apply-indexes.ts` | new idempotent index script |
| `src/db/seed.ts` | new idempotent relational seeder |
| `src/queries/user.ts` | React cache dedupe |
| `src/queries/getUser.ts` | remove transaction |
| `src/utils/supabase/middleware.ts` | routing/auth fixes |
| `src/lib/action/welcome.ts` | logs/tags cleanup |
| `src/lib/action/{mess,rooms,employee}-actions.ts` | ownership scoping + auth guards |
| `src/queries/dashboard-queris.ts` | date alias fix |
| `src/queries/rooms/export-rooms-queris.ts` | scoped total |
| `src/components/ui/core/auth/component/stepper.tsx` | remove debug logs |
| `src/components/ui/fragments/country-dropdown.tsx` | remove debug log |
| `src/hooks/useLoadMore.ts` | remove debug logs |
| `src/lib/validations/*` | Zod 4 migration only where required |
| `README.md` | modernized setup/stack |
| `docs/plan/*`, `docs/reports/*` | plans and reports |

## Intentionally untouched

- Live RLS policies and auth users (security-sensitive; app scoping added instead).
- Drizzle migration journal replay (drifted; `beds` absent live).
- Visual brand, component library, route structure, TanStack Table 8, Next 16/ESLint 10/TS 7 majors.
- Existing rows owned by other users; existing "Rajawali" data.
- `.env` / `.env.local` contents (never printed or committed).
