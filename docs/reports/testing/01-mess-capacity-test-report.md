# Mess Capacity & Rename Test Report

**Project:** Floor Management System (`C:\Dev\web\Floor-management-system`)  
**Supabase project ref:** `yicpeyjzorlypminlpec` (credentials redacted)  
**PostgreSQL:** 15.8  
**Target owner:** `8dd14601-b837-45a6-b77a-24e2b0f39882`  
**Migration:** `src/db/migrations/0002_mess_capacity_and_rename.sql`  
**Date:** 2026-12-04  
**Environment:** read-only verification + transactional write tests rolled back (no persistent data change)

## Summary

Executed the mess capacity-status rule fix and target-user dummy record rename on the live Supabase project. All checks pass. Counts, IDs, and relationships are unchanged; only the 5 target-owner mess names and 25 target-owner room names were renamed.

## Pre-migration ground truth (read-only, verified)

| Table             | Rows (target owner) |
| ----------------- | ------------------- |
| `public.mess`     | 5                   |
| `public.rooms`    | 25                  |
| `public.employes` | 199                 |

## Phase 3 verification results

| #   | Check                                                          | Result | Detail                                                                                           |
| --- | -------------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------------------ |
| 1   | Migration applies cleanly (single transaction, 0 errors)       | PASS   | `CREATE OR REPLACE` both functions, backfill, renames                                            |
| 2   | Row counts unchanged                                           | PASS   | mess=5, rooms=25, employes=199 before and after                                                  |
| 3   | Rename applied exactly                                         | PASS   | messes → Tower H/G/F/E/D; rooms → Tower X - Unit 501..505; all IDs, `meesId`, `userId` preserved |
| 4   | Unrelated users' rows untouched                                | PASS   | WHERE scoped to `user_id = <target owner>`                                                       |
| 5   | Capacity statuses conform to new rule                          | PASS   | Tower H/G/F/E = `full` (all rooms full); Tower D = `available` (Room 05 not full)                |
| 6a  | T1: all rooms full, fewer rooms than `capacity_room` → `full`  | PASS   | (rollback transaction)                                                                           |
| 6b  | T2: one room not full → `available`                            | PASS   | (rollback transaction)                                                                           |
| 6c  | T3: add non-full room to full mess → flips to `available`      | PASS   | (rollback transaction)                                                                           |
| 6d  | T4: room reassignment → both messes re-evaluated, no recursion | PASS   | (rollback transaction)                                                                           |
| 6e  | T5: zero-room mess → `available`                               | PASS   | (rollback transaction)                                                                           |
| 7   | Idempotency: re-run changes no rows                            | PASS   | second run was a no-op (names already Tower; `Floor%` gate no longer matches)                    |
| 8   | Repo typecheck (`npx tsc --noEmit`)                            | PASS   | exit 0                                                                                           |
| 9   | Repo lint (`npm run lint`)                                     | PASS   | exit 0 (only pre-existing warnings; none in the migration file)                                  |

## Notes

- Trigger behavior tests (T1–T5) executed each write inside a `BEGIN … ROLLBACK` block, so no live data was permanently modified by the tests.
- The migration is idempotent: every `UPDATE` is gated on matching `id` + current `Floor%` name + target `user_id`, so re-running is a no-op.
- Rollback path: functions are `CREATE OR REPLACE` (prior bodies recoverable from `docs/reports/analysis/02-database-audit.md` §6); names can be reverted with an inverse Tower→Floor mapping scoped to the same owner/IDs.
- `src/db/schema.ts`, `seed.ts`, `apply-indexes.ts`, RLS policies, `profiles`, `auth.users`, and other users' rows were intentionally not touched.

## Files changed (this session)

| File                                                   | Change                                                                                                                                           |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/db/migrations/0002_mess_capacity_and_rename.sql`  | New migration: rewritten mess-capacity trigger functions (all-rooms-full rule) + idempotent rename of 5 messes and 25 rooms for the target owner |
| `docs/reports/testing/01-mess-capacity-test-report.md` | New: this report                                                                                                                                 |

No credentials, secrets, or connection strings appear in any changed file.
