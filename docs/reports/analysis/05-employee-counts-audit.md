# Employee Counts Audit — Mess & Rooms Master-Data Tables

**Project:** Floor Management System (`C:\Dev\Web\Floor-management-system`)  
**Stack:** Next.js App Router, TypeScript, Drizzle ORM, Supabase (PostgreSQL 15)  
**Date:** 2026-12-04  
**Audit mode:** read-only source inspection (no DB writes, no secrets printed)

## Scope

Audit how total employee counts are displayed in the Mess and Rooms master-data (list) tables, following the mess-capacity fix. Requirements:

1. Mess count = all employees belonging to that Mess (via `employes.roomId → rooms.id → rooms.meesId → mess.id`).
2. Room count = all employees assigned to that Room (via `employes.roomId → rooms.id`).
3. Never abbreviate counts (no `30+`, `1K`); digit separators OK if the full value stays clear.
4. Counts must not be limited to the current page, visible rows, or a partial client-side dataset.
5. Preserve table layout/responsive usability; no unrelated refactors or DB changes unless discovery proves necessary.
6. Frontend stays JS/JSX; no `.tsx` added.

## Schema / relationships (verified from `src/db/schema.ts` + `src/db/relations.ts`)

- `mess(id, userId, ...)` — one mess per owner row.
- `rooms(id, userId, mees_id → mess.id, ...)` — many rooms per mess.
- `employes(id, userId, roomId → rooms.id, ...)` — many employees per room; an employee reaches a mess only through its room.

No `employes.messId` column exists, so mess employee counts must be derived through rooms (`rooms.meesId = mess.id`).

## Findings — two defects

### Defect 1: Counts abbreviated as `30+` (employee + room cells)

All three table-column components render `30+` when the count is `>= 30`:

| File                                                                        | Line(s) | Cell          | Bug                                                                   |
| --------------------------------------------------------------------------- | ------- | ------------- | --------------------------------------------------------------------- |
| `src/components/ui/core/dashboard/main/table/mess/mess-table-columns.tsx`   | 179     | roomCount     | `roomCount > 30 \|\| roomCount == 30 ? '30+' : roomCount`             |
| same file                                                                   | 218     | employeeCount | `employeeCount > 30 \|\| employeeCount == 30 ? '30+' : employeeCount` |
| `src/components/ui/core/dashboard/main/table/rooms/rooms-table-columns.tsx` | 165     | employeeCount | `employeeCount > 30 \|\| employeeCount == 30 ? '30+' : employeeCount` |

Effect: every mess with ≥30 employees shows `30+` instead of the exact total. Seed design is 5 messes × 5 rooms × 8 employees = 40 employees per mess, so **all 5 mess rows currently show `30+`** (live DB has 199 employees, still ~40 per mess). Rooms hold 8 employees each, so room cells stay under 30 today but share the same latent defect.

No `1K`-style abbreviation exists; `toLocaleString()` is only used in chart components (out of scope, acceptable digit separators).

### Defect 2: Count subqueries capped at 30 groups (partial dataset)

The count subqueries in the data-table queries apply `.limit(30)` to the grouped aggregate, so only the first 30 mess/room groups receive a count; every group beyond 30 resolves to `null` → rendered as `0`:

| File                                           | Line(s) | Subquery                 | Bug                                                                  |
| ---------------------------------------------- | ------- | ------------------------ | -------------------------------------------------------------------- |
| `src/queries/mess/data-table-mess-queris.ts`   | 142     | roomCount (per mess)     | `.limit(30)` on `rooms ... GROUP BY rooms.meesId`                    |
| same file                                      | 154     | employeeCount (per mess) | `.limit(30)` on `rooms LEFT JOIN employes ... GROUP BY rooms.meesId` |
| `src/queries/rooms/data-table-rooms-queris.ts` | 113     | employeeCount (per room) | `.limit(30)` on `employes ... GROUP BY employes.roomId`              |

The `.limit(30)` is applied to the grouped result set (one row per mess/room), not to employees-per-mess. It does not affect employees counted within a group, but it drops counts for any mess/room outside the first 30 groups — i.e. counts are effectively capped by group count, not accurate across the full table. This is the "limited to current page / partial dataset" defect.

The `.limit(30)` does not appear in the detail-page count queries (`ReportDataMessDetailQueris`, `RoomsDataDetailCounts`), which already run accurate un-paginated `count()` queries. The defect is isolated to the master-data list tables.

### Relationship scoping (verified correct)

- Mess employeeCount subquery groups by `rooms.meesId` → scoped to the mess through rooms. ✅ Correct relationship.
- Room employeeCount subquery groups by `employes.roomId` → scoped to the room. ✅ Correct relationship.

The remaining work is therefore: remove the `30+` abbreviation, and remove the `.limit(30)` caps so counts are exact and not group-capped.

### Ground truth (live, target owner)

| Table             | Rows | Notes                                                   |
| ----------------- | ---- | ------------------------------------------------------- |
| `public.mess`     | 5    | Tower H/G/F/E/D (post-rename)                           |
| `public.rooms`    | 25   | 5 per mess                                              |
| `public.employes` | 199  | ~8 per room, ~40 per mess; all `user_id` = target owner |

Per-room employee count is 8 (< 30), per-mess employee count is ~40 (> 30) → the `30+` defect is observable on mess rows today.

## Files/objects to change

| File                                           | Change                                                                                         |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `.../table/mess/mess-table-columns.tsx`        | Replace `... ? '30+' : count` with exact `count` for roomCount (L179) and employeeCount (L218) |
| `.../table/rooms/rooms-table-columns.tsx`      | Replace `... ? '30+' : count` with exact `count` for employeeCount (L165)                      |
| `src/queries/mess/data-table-mess-queris.ts`   | Remove `.limit(30)` from roomCount subquery (L142) and employeeCount subquery (L154)           |
| `src/queries/rooms/data-table-rooms-queris.ts` | Remove `.limit(30)` from employeeCount subquery (L113)                                         |

## Intentionally untouched

- Detail pages (`mess/[id]`, `rooms/[id]`) and their count queries — already accurate, un-paginated `count()`.
- `src/db/schema.ts`, `src/db/relations.ts`, migrations, RLS, triggers — no DB/Schema change needed.
- All other users' rows; queries remain scoped via existing `eq(table.userId, user.id)` filters on the outer table.
- Chart `toLocaleString()` usage — digit separators, full value clear; out of scope.

## Risks

- Removing `.limit(30)` makes count subqueries scan all groups. For the current scale (5 messes, 25 rooms, 199 employees) this is trivial; for very large tables a dedicated summary table could be considered later (out of scope, mark as a known ceiling).
- No existing automated tests cover these tables; verification will be manual against the live DB plus `tsc`/`lint`/`build`.

## Verification steps

1. Read-only DB check: per-room employee count (= 8 each) and per-mess employee count (~40 each) via direct SQL; confirm against `employes` relationships.
2. Confirm table cells render exact numbers (not `30+`) for zero, <30, >30, and large counts.
3. Confirm pagination/filter changes do not alter the displayed totals (counts are aggregate, not page-limited).
4. `npx tsc --noEmit`, `npm run lint`, `npm run build`.
5. Responsive check at 320/768/1024/1440 (layout unchanged; only cell text changes).
6. Write `docs/reports/testing/02-employee-counts-test-report.md`.
