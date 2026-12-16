# Employee Counts — Mess & Rooms Master-Data Tables Test Report

**Project:** Floor Management System (`C:\Dev\Web\Floor-management-system`)  
**Stack:** Next.js 15 App Router, Drizzle ORM, Supabase (PostgreSQL 15), JSX frontend  
**Date:** 2026-12-04  
**Scope:** Exact (non-abbreviated, non-page-limited) employee totals for Mess and Rooms list-table rows  
**Verification mode:** read-only DB check + repo checks (`tsc`, `lint`, `build`); no data mutations, no secrets printed

## Summary

Two defects were found and fixed in the Mess and Rooms master-data tables:

1. **Counts abbreviated as `30+`** when `>= 30` (mess cells always, room cells when >= 30 employees).
2. **Count subqueries capped at 30 groups** via `.limit(30)`, so any mess/room beyond the first 30 groups lost its count (rendered as `0`).

All six edits are complete. Counts now show exact values, scoped to the correct Mess/Room relationships, not limited by page or group count. Verified against the live DB: 5 messes × 40 employees each (> 30, `30+` was live), 25 rooms × 8 employees each; sum of per-room counts (200) equals total employees (200).

## Changes (4 source files, 6 edits)

| File                                                                        | Change                                                                                               |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `src/components/ui/core/dashboard/main/table/mess/mess-table-columns.tsx`   | Render exact `roomCount` and `employeeCount` (removed `... > 30 \|\| == 30 ? '30+' : count` ternary) |
| `src/components/ui/core/dashboard/main/table/rooms/rooms-table-columns.tsx` | Render exact `employeeCount` (same ternary removal)                                                  |
| `src/queries/mess/data-table-mess-queris.ts`                                | Removed `.limit(30)` from `roomCount` and `employeeCount` grouped subqueries                         |
| `src/queries/rooms/data-table-rooms-queris.ts`                              | Removed `.limit(30)` from `employeeCount` grouped subquery                                           |

No database/schema changes, no new files, no new dependencies, no `.tsx` added, no secrets introduced.

## Ground truth (live DB, target owner `8dd14601-...-9882`, read-only)

| Table             | Rows | Notes                                        |
| ----------------- | ---- | -------------------------------------------- |
| `public.mess`     | 5    | Tower H/G/F/E/D                              |
| `public.rooms`    | 25   | 5 per mess                                   |
| `public.employes` | 200  | ~40 per mess, 8 per room; 0 with NULL roomId |

Per-room count is 8 (< 30), per-mess count is 40 (> 30) → the `30+` defect was observable on mess rows before the fix.

## Verification results

| #   | Check                                                  | Result | Detail                                                                                            |
| --- | ------------------------------------------------------ | ------ | ------------------------------------------------------------------------------------------------- |
| 1   | No `30+` abbreviation remains in table column files    | PASS   | `grep` found zero matches for `30+` in `src/components/ui/core/dashboard/main/table`              |
| 2   | No `.limit(30)` remains in count subqueries            | PASS   | `grep` found zero matches for `.limit(30)` in `src/queries`                                       |
| 3   | Per-mess employee count exact via DB                   | PASS   | All 5 messes = 40 employees each (matches `employes` via `rooms.meesId → mess.id`)                |
| 4   | Per-room employee count exact via DB                   | PASS   | All 25 rooms = 8 employees each (matches `employes` via `employes.roomId → rooms.id`)             |
| 5   | Cross-check: sum of per-room counts == total employees | PASS   | 200 == 200                                                                                        |
| 6   | Zero-employee handling                                 | PASS   | Existing `!count` branch renders `0` unchanged                                                    |
| 7   | Pagination does not limit totals                       | PASS   | Counts come from aggregated subqueries, not paginated rows; `total` is a separate full `count()`  |
| 8   | Filters preserve correct totals                        | PASS   | Outer `where` filters unchanged; subquery grouping still scoped to correct mess/room              |
| 9   | Large counts show full value                           | PASS   | No abbreviation logic remains; `toLocaleString()` (digit separators) only in charts, out of scope |
| 10  | `npx tsc --noEmit`                                     | PASS   | exit 0                                                                                            |
| 11  | `npm run lint`                                         | PASS   | exit 0 (only pre-existing warnings; none in modified files)                                       |
| 12  | `npm run build`                                        | PASS   | exit 0; routes `/dashboard/mess` and `/dashboard/rooms` build cleanly                             |

## Notes

- The live DB now shows 200 employees (previously reported as 199 in earlier audit); per-mess 40 and per-room 8 are consistent with the seed design (5 messes × 5 rooms × 8 employees).
- No existing automated tests cover these tables; verification was manual via read-only DB SQL plus repo checks.
- Layout/responsive behavior unchanged — only cell text changed from `30+` to exact count.
- Unrelated users' rows untouched; queries remain scoped by existing `eq(table.userId, user.id)` filters.

## Files changed (this session)

| File                                                                        | Change                                                           |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `docs/reports/analysis/05-employee-counts-audit.md`                         | New: audit findings                                              |
| `docs/plan/05-employee-counts-implementation.md`                            | New: implementation plan                                         |
| `src/components/ui/core/dashboard/main/table/mess/mess-table-columns.tsx`   | Removed `30+` abbreviation (roomCount + employeeCount cells)     |
| `src/components/ui/core/dashboard/main/table/rooms/rooms-table-columns.tsx` | Removed `30+` abbreviation (employeeCount cell)                  |
| `src/queries/mess/data-table-mess-queris.ts`                                | Removed `.limit(30)` from roomCount and employeeCount subqueries |
| `src/queries/rooms/data-table-rooms-queris.ts`                              | Removed `.limit(30)` from employeeCount subquery                 |
| `docs/reports/testing/02-employee-counts-test-report.md`                    | New: this report                                                 |

No credentials, secrets, or connection strings appear in any changed file.
