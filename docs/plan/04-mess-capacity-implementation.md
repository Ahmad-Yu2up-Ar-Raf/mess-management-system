# Mess Capacity Rule & Dummy Records Rename — Implementation Plan

**Feature:** Mess capacity-status logic fix + target-user dummy Mess/Room rename  
**Date:** 2026-12-04  
**Spec source:** `docs/reports/analysis/04-mess-capacity-audit.md` (ground-truth audit; plan argues from it)  
**Execution method:** not yet supplied — review and approval required before the data-changing migration runs  
**Affected owner:** `8dd14601-b837-45a6-b77a-24e2b0f39882` (verified in `auth.users` + `public.profiles`)

> **For agentic workers:** implement task-by-task using superpowers:executing-plans (recommended) or subagent-driven-development. Steps use checkbox (`- [ ]`) syntax. Do not execute Phase 2 (the migration) without the human partner's approval of this plan and the exact SQL below.

## Goal

Make a mess `FULL` iff it has ≥1 related room and every related room is `full` (no `capacity_room` count requirement), and rename the target owner's 5 dummy Mess and 25 dummy Room records to apartment-style Tower names, preserving all IDs, relationships, and unrelated data.

## Architecture

Two self-contained changes in one versioned migration file, executed in a single transaction:
1. **Function rewrite:** `update_mess_capacity_status()` (rooms I/U/D) and `update_all_mess_capacity_status()` (mess UPDATE) recompute `mess.status_capacity` as `full` only when `count(rooms) > 0 AND count(rooms) = count(full rooms)`, else `available`. `update_all_mess_capacity_status` mutates only `NEW` (no `UPDATE mess`), preserving the existing non-recursive trigger chain.
2. **Idempotent data rename:** 5 messes → Tower H/G/F/E/D; 25 rooms → `Tower X - Unit 501..505`, scoped to `user_id = <owner>` and gated on current `DormFlow%` names so re-runs are no-ops.

A small idempotent backfill sets all target-owner mess `status_capacity` per the new rule (verified: current statuses already conform, so this is a no-op today).

## Tech Stack

PostgreSQL 15 (Supabase), PL/pgSQL triggers/functions, Drizzle ORM schema (runtime types unchanged — no schema.ts edit), Next.js server actions (unchanged).

## Spec

`docs/reports/analysis/04-mess-capacity-audit.md`

## Global Constraints

- Read-only until this plan is approved; the migration is the only data mutation.
- Scope: target owner only (`8dd14601-b837-45a6-b77a-24e2b0f39882`); never touch other users' rows, profiles, auth.users, or RLS policies.
- Preserve every record ID, `mees_id`/`user_id`/`roomId` relationship, and all unrelated columns.
- Re-runnable / idempotent; no `TRUNCATE`, `DELETE`, `DROP`, or schema changes.
- Do not replay stale Drizzle migrations `0000`/`0001`; add a new reviewable migration file instead.
- Frontend stays JS/JSX; no `.tsx` added; no new dependencies.

## Review Focus (input classes / failure modes not all covered by task tests)

1. Mess with ≥1 room but not all full → must be `available` (rule's core).
2. Mess with zero rooms → `available` (no rooms to be full).
3. Room reassignment between messes → both old and new mess re-evaluated (recursion safety).
4. Adding a non-full room to a previously-full mess → mess flips to `available`.
5. Rename uniqueness: no collision on `mess.name` / `rooms.name`; re-run is a no-op.
6. Unrelated users' rows and counts must be unchanged.

## Migration (exact SQL to be reviewed before execution)

New file: `src/db/migrations/0002_mess_capacity_and_rename.sql`

```sql
-- DormFlow: mess capacity rule = "all related rooms full" + rename target-owner dummy records.
-- Idempotent; scoped to user_id = 8dd14601-b837-45a6-b77a-24e2b0f39882; run in one transaction.

-- 1) Rewrite mess-capacity trigger functions (all-rooms-full rule).

CREATE OR REPLACE FUNCTION public.update_mess_capacity_status()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    affected_mess_id bigint;
    total_rooms integer;
    full_rooms integer;
BEGIN
    IF TG_OP = 'DELETE' THEN
        affected_mess_id := OLD."mees_id";
    ELSE
        affected_mess_id := NEW."mees_id";
    END IF;

    IF affected_mess_id IS NULL THEN
        RETURN COALESCE(NEW, OLD);
    END IF;

    SELECT count(*) INTO total_rooms
    FROM public.rooms
    WHERE "mees_id" = affected_mess_id;

    SELECT count(*) INTO full_rooms
    FROM public.rooms
    WHERE "mees_id" = affected_mess_id
      AND status_capacity = 'full';

    IF total_rooms > 0 AND total_rooms = full_rooms THEN
        UPDATE public.mess
        SET status_capacity = 'full'::capacity
        WHERE id = affected_mess_id;
    ELSE
        UPDATE public.mess
        SET status_capacity = 'available'::capacity
        WHERE id = affected_mess_id;
    END IF;

    -- Re-evaluate the previous mess when a room moves between messes.
    IF TG_OP = 'UPDATE'
       AND OLD."mees_id" IS DISTINCT FROM NEW."mees_id"
       AND OLD."mees_id" IS NOT NULL THEN
        SELECT count(*) INTO total_rooms
        FROM public.rooms
        WHERE "mees_id" = OLD."mees_id";

        SELECT count(*) INTO full_rooms
        FROM public.rooms
        WHERE "mees_id" = OLD."mees_id"
          AND status_capacity = 'full';

        IF total_rooms > 0 AND total_rooms = full_rooms THEN
            UPDATE public.mess
            SET status_capacity = 'full'::capacity
            WHERE id = OLD."mees_id";
        ELSE
            UPDATE public.mess
            SET status_capacity = 'available'::capacity
            WHERE id = OLD."mees_id";
        END IF;
    END IF;

    RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE OR REPLACE FUNCTION public.update_all_mess_capacity_status()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
    total_rooms integer;
    full_rooms integer;
BEGIN
    SELECT count(*) INTO total_rooms
    FROM public.rooms
    WHERE "mees_id" = NEW.id;

    SELECT count(*) INTO full_rooms
    FROM public.rooms
    WHERE "mees_id" = NEW.id
      AND status_capacity = 'full';

    IF total_rooms > 0 AND total_rooms = full_rooms THEN
        NEW.status_capacity := 'full'::capacity;
    ELSE
        NEW.status_capacity := 'available'::capacity;
    END IF;

    RETURN NEW;
END;
$$;

-- 2) Backfill mess status_capacity under the new rule (idempotent no-op today).
UPDATE public.mess m
SET status_capacity = CASE
    WHEN NOT EXISTS (SELECT 1 FROM public.rooms r WHERE r."mees_id" = m.id)
         OR EXISTS (SELECT 1 FROM public.rooms r WHERE r."mees_id" = m.id AND r.status_capacity <> 'full')
    THEN 'available'::capacity
    ELSE 'full'::capacity
END
WHERE m.user_id = '8dd14601-b837-45a6-b77a-24e2b0f39882'::uuid;

-- 3) Rename 5 dummy messes (Tower H/G/F/E/D), gated on verified id + current DormFlow name.
WITH mess_map(id, old_name, new_name) AS (
    VALUES
        (297, 'DormFlow Cendana',  'Tower H'),
        (298, 'DormFlow Mahoni',   'Tower G'),
        (299, 'DormFlow Akasia',   'Tower F'),
        (300, 'DormFlow Beringin', 'Tower E'),
        (301, 'DormFlow Meranti',  'Tower D')
)
UPDATE public.mess m
SET name = mm.new_name
FROM mess_map mm
WHERE m.id = mm.id
  AND m.name = mm.old_name
  AND m.user_id = '8dd14601-b837-45a6-b77a-24e2b0f39882'::uuid;

-- 4) Rename 25 dummy rooms (Tower X - Unit 501..505), gated on verified id + current DormFlow name.
WITH room_map(id, old_name, new_name) AS (
    VALUES
        (309, 'DormFlow Cendana - Room 01',   'Tower H - Unit 501'),
        (310, 'DormFlow Cendana - Room 02',   'Tower H - Unit 502'),
        (311, 'DormFlow Cendana - Room 03',   'Tower H - Unit 503'),
        (312, 'DormFlow Cendana - Room 04',   'Tower H - Unit 504'),
        (313, 'DormFlow Cendana - Room 05',   'Tower H - Unit 505'),
        (314, 'DormFlow Mahoni - Room 01',    'Tower G - Unit 501'),
        (315, 'DormFlow Mahoni - Room 02',    'Tower G - Unit 502'),
        (316, 'DormFlow Mahoni - Room 03',    'Tower G - Unit 503'),
        (317, 'DormFlow Mahoni - Room 04',    'Tower G - Unit 504'),
        (318, 'DormFlow Mahoni - Room 05',    'Tower G - Unit 505'),
        (319, 'DormFlow Akasia - Room 01',    'Tower F - Unit 501'),
        (320, 'DormFlow Akasia - Room 02',    'Tower F - Unit 502'),
        (321, 'DormFlow Akasia - Room 03',    'Tower F - Unit 503'),
        (322, 'DormFlow Akasia - Room 04',    'Tower F - Unit 504'),
        (323, 'DormFlow Akasia - Room 05',    'Tower F - Unit 505'),
        (324, 'DormFlow Beringin - Room 01',  'Tower E - Unit 501'),
        (325, 'DormFlow Beringin - Room 02',  'Tower E - Unit 502'),
        (326, 'DormFlow Beringin - Room 03',  'Tower E - Unit 503'),
        (327, 'DormFlow Beringin - Room 04',  'Tower E - Unit 504'),
        (328, 'DormFlow Beringin - Room 05',  'Tower E - Unit 505'),
        (329, 'DormFlow Meranti - Room 01',   'Tower D - Unit 501'),
        (330, 'DormFlow Meranti - Room 02',   'Tower D - Unit 502'),
        (331, 'DormFlow Meranti - Room 03',   'Tower D - Unit 503'),
        (332, 'DormFlow Meranti - Room 04',   'Tower D - Unit 504'),
        (333, 'DormFlow Meranti - Room 05',   'Tower D - Unit 505')
)
UPDATE public.rooms r
SET name = rm.new_name
FROM room_map rm
WHERE r.id = rm.id
  AND r.name = rm.old_name
  AND r.user_id = '8dd14601-b837-45a6-b77a-24e2b0f39882'::uuid;
```

## Tasks

### Task 1: Create the migration file

**Files:**
- Create: `src/db/migrations/0002_mess_capacity_and_rename.sql`

**Interfaces:** none (standalone SQL; read by Task 2)

- [ ] **Step 1:** Write `src/db/migrations/0002_mess_capacity_and_rename.sql` with the exact SQL above.

- [ ] **Step 2:** Review the SQL against the audit (function logic, rename mapping, owner scoping, idempotency gates). Confirm no `TRUNCATE`/`DELETE`/`DROP`, no other users' rows, no schema.ts change.

- [ ] **Step 3:** Commit the migration file (review artifact). `git add src/db/migrations/0002_mess_capacity_and_rename.sql && git commit -m "docs: add mess capacity rule and rename migration (pending approval)"`

### Task 2: Get approval to execute the migration

No code change. Present the audit + plan + exact SQL to the human partner and wait for explicit approval to run the migration on the live Supabase project. Record the approval in the ledger.

- [ ] **Step 1:** Share `docs/reports/analysis/04-mess-capacity-audit.md` and this plan; highlight the exact SQL and the irreversible rename.

- [ ] **Step 2:** Wait for explicit approval. Do not run the migration until approved.

### Task 3: Execute the migration (read-only verification first, then run)

**Files:** none (live DB via `supabase` CLI or a read-only confirmation + `supabase db query`/`psql`)

**Interfaces:** consumes the SQL from Task 1

- [ ] **Step 1:** Confirm database access path. `supabase` CLI v3.5.0 is installed but unlinked; no `.mcp.json`. If `supabase db query` cannot reach the project, run a read-only `SELECT` confirmation of current state first (counts, names, statuses) using the repo's `DATABASE_URL` without printing secrets, then apply the migration SQL via `supabase db query` / `psql` against the linked project.

- [ ] **Step 2:** Run the migration SQL in a single transaction against the live project (target owner only). Capture exit status and any error.

- [ ] **Step 3:** Confirm the migration applied cleanly (0 errors; functions replaced; rows renamed).

- [ ] **Step 4:** Commit nothing for the DB change itself (data lives in Supabase, not git). Record the applied migration + timestamp in the ledger.

### Task 4: Verify the migration outcome

**Files:** none (read-only checks + optional write tests rolled back)

**Interfaces:** none

- [ ] **Step 1:** Read-only counts: `mess = 5`, `rooms = 25`, `employes = 199` for the target owner; unchanged from pre-migration.

- [ ] **Step 2:** Read-only rename check: mess names are Tower H/G/F/E/D; room names are `Tower X - Unit 501..505`; all IDs, `mees_id`, `user_id`, `roomId` relationships unchanged; no other users' rows touched.

- [ ] **Step 3:** Read-only capacity check: Cendana/Mahoni/Akasia/Beringin = `full`; Meranti = `available` (matches new rule).

- [ ] **Step 4:** Trigger behavior tests (each write wrapped and rolled back, or run against a scratch copy if available):
  - All rooms full, fewer rooms than `capacity_room` → mess `full`.
  - One room not full → mess `available`.
  - Add a non-full room to a full mess → mess flips to `available`.
  - Reassign a room between messes → both messes re-evaluated, no recursion error.
  - Zero-room mess → `available`.

- [ ] **Step 5:** Re-run idempotency: re-applying the rename portion changes no rows (names already Tower; `DormFlow%` gate no longer matches).

- [ ] **Step 6:** Run repo checks: `npx tsc --noEmit`, `npm run lint`, `npm run build`. Confirm no build/typebreak (SQL change is server-side; frontend untouched).

- [ ] **Step 7:** Write `docs/reports/testing/01-mess-capacity-test-report.md` with pass/fail/blocked per check and exact results.

- [ ] **Step 8:** Final `git status`/`git diff` review: confirm only the new migration file + docs are added; no secrets, no unrelated changes.

## Rollback

- Function rewrite: the migration is `CREATE OR REPLACE`; rollback = re-create the prior function bodies (documented in the audit) if a regression appears. The prior logic (`count >= capacity_room`) is recoverable from `02-database-audit.md` §6.
- Rename: idempotent and gated; to revert names, run the inverse mapping (Tower → DormFlow) scoped to the same owner/ids. Record before/after names in the test report.
- Data lives in Supabase (not git); no git rollback needed for the migration execution itself, only the migration file can be reverted in git before approval/execution.

## Intentionally untouched

- `update_room_capacity_status()`, `trigger_update_room_capacity`, `trigger_room_capacity_change` (room logic unchanged).
- `handle_new_user()` trigger.
- RLS policies, `profiles`, `auth.users`, other users' rows.
- Stale Drizzle migrations `0000`/`0001`; `src/db/schema.ts`; `seed.ts`; `apply-indexes.ts`.
- All application action code (`mess-actions.ts`, `rooms-actions.ts`, `employee-actions.ts`).
