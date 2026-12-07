# Employee Counts — Mess & Rooms Master-Data Tables Fix

**Feature:** Show exact (non-abbreviated, non-page-limited) employee totals for Mess and Rooms list-table rows  
**Date:** 2026-12-04  
**Spec source:** `docs/reports/analysis/05-employee-counts-audit.md` (ground-truth audit; plan argues from it)  
**Execution method:** not yet supplied — review and approval required before implementation

> **For agentic workers:** implement task-by-task using superpowers:executing-plans (recommended) or subagent-driven-development. Steps use checkbox (`- [ ]`) syntax.

## Goal

Display the exact total employee count for every row in the Mess and Rooms master-data tables: never `30+`/`1K`, never capped by page or group count. Mess totals derive through rooms (`rooms.meesId → mess.id`); room totals derive directly (`employes.roomId → rooms.id`).

## Architecture

Four minimal, self-contained edits in existing files — no new files, no dependencies, no schema/DB change:

1. **`mess-table-columns.tsx`**: render exact `roomCount` and `exact `employeeCount` (drop the `... > 30 \|\| == 30 ? '30+' : count` ternary).
2. **`rooms-table-columns.tsx`**: render exact `employeeCount` (same ternary removal).
3. **`data-table-mess-queris.ts`**: drop `.limit(30)` from the `roomCount` and `employeeCount` grouped subqueries so every mess group gets a count.
4. **`data-table-rooms-queris.ts`**: drop `.limit(30)` from the `employeeCount` grouped subquery so every room group gets a count.

Count scoping (mess via `rooms.meesId`; room via `employes.roomId`) is already correct and is preserved.

## Tech Stack

Next.js (App Router, Server Components), Drizzle ORM, React Table (tanstack), Tailwind/shadcn UI. Frontend stays JS/JSX; no `.tsx` added; no new dependencies.

## Spec

`docs/reports/analysis/05-employee-counts-audit.md`

## Global Constraints

- No database or schema changes; no new files; no new dependencies.
- Frontend remains JS/JSX; do not convert to `.tsx`.
- Preserve table layout and responsive usability — only the cell's displayed value changes.
- Scope counts to correct Mess/Room relationships (already correct; preserve).
- Do not touch other users' rows; existing `userId` filters on the outer table remain.
- No secrets in code, logs, or docs.

## Review Focus (input classes / failure modes not all covered by task tests)

1. Mess with ≥30 employees → must show exact count (e.g. `40`), not `30+`.
2. Mess with exactly 30 employees → must show `30`, not `30+`.
3. Mess/room with zero employees → must show `0` (existing `!count` branch already returns `0`).
4. Room with <30 employees → exact count (e.g. `8`).
5. Pagination/page change → displayed totals must not change (aggregate count, not page-limited).
6. Filters applied → totals reflect the filtered scope consistently (outer `where` unchanged).
7. Large counts → full value shown, digit separators acceptable if value remains clear.
8. Unrelated users' rows → unchanged.

## Tasks

### Task 1: Fix abbreviation in mess table columns

**Files:**
- Modify: `src/components/ui/core/dashboard/main/table/mess/mess-table-columns.tsx` (L179 roomCount, L218 employeeCount)

**Interfaces:** consumes `row.original.roomCount` / `row.original.employeeCount` from `getMess`; produces the rendered cell text.

- [ ] **Step 1:** Replace `roomCount > 30 \|\| roomCount == 30 ? '30+' : roomCount` with `roomCount` at L179.
- [ ] **Step 2:** Replace `employeeCount > 30 \|\| employeeCount == 30 ? '30+' : employeeCount` with `employeeCount` at L218.
- [ ] **Step 3:** Verify by reading the file that no `30+` remains in mess-table-columns.tsx.

### Task 2: Fix abbreviation in rooms table columns

**Files:**
- Modify: `src/components/ui/core/dashboard/main/table/rooms/rooms-table-columns.tsx` (L165 employeeCount)

**Interfaces:** consumes `row.original.employeeCount` from `getRooms`; produces the rendered cell text.

- [ ] **Step 1:** Replace `employeeCount > 30 \|\| employeeCount == 30 ? '30+' : employeeCount` with `employeeCount` at L165.
- [ ] **Step 2:** Verify by reading the file that no `30+` remains in rooms-table-columns.tsx.

### Task 3: Remove group cap from mess count subqueries

**Files:**
- Modify: `src/queries/mess/data-table-mess-queris.ts` (L142 roomCount subquery, L154 employeeCount subquery)

**Interfaces:** `getMess({getMessInput, user})` returns `{ data, pageCount }`; each `data` row carries `roomCount` and `employeeCount`.

- [ ] **Step 1:** Remove `.limit(30)` from the `roomCount` subquery at L142.
- [ ] **Step 2:** Remove `.limit(30)` from the `employeeCount` subquery at L154.
- [ ] **Step 3:** Verify both subqueries now aggregate all groups without a cap.

### Task 4: Remove group cap from rooms count subquery

**Files:**
- Modify: `src/queries/rooms/data-table-rooms-queris.ts` (L113 employeeCount subquery)

**Interfaces:** `getRooms({getRoomsInput, user, messId})` returns `{ data, pageCount }`; each `data` row carries `employeeCount`.

- [ ] **Step 1:** Remove `.limit(30)` from the `employeeCount` subquery at L113.
- [ ] **Step 2:** Verify the subquery now aggregates all room groups without a cap.

### Task 5: Verify against live DB and repo checks

**Files:** none (read-only DB check via `tsx` script using repo `DATABASE_URL`; no secrets saved/printed)

**Interfaces:** none

- [ ] **Step 1:** Read-only SQL check: per-room employee count (expect 8 each) and per-mess employee count (expect ~40 each) for the target owner; confirm totals match `employes` relationships.
- [ ] **Step 2:** Confirm table cells render exact numbers (not `30+`) for zero/<30/>30/large counts.
- [ ] **Step 3:** Change pagination/filters; confirm displayed totals do not misleadingly shrink/grow with the page.
- [ ] **Step 4:** Responsive spot-check at 320/768/1024/1440 (layout unchanged).
- [ ] **Step 5:** Run `npx tsc --noEmit` (expect exit 0).
- [ ] **Step 6:** Run `npm run lint` (expect exit 0; only pre-existing warnings).
- [ ] **Step 7:** Run `npm run build` if available/passing (report if blocked).
- [ ] **Step 8:** Write `docs/reports/testing/02-employee-counts-test-report.md` with pass/fail/blocked per check and exact results.
- [ ] **Step 9:** Final `git status`/`git diff` review: confirm only the 4 source files + 2 docs changed; no secrets, no unrelated changes.

## Rollback

Revert the 4 edited source files (git). No data change, so no DB rollback needed.
