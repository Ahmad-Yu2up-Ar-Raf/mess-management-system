# Mess Capacity & Rename Audit

**Project:** Floor Management System (`C:\Dev\web\Floor-management-system`)  
**Supabase project ref:** `yicpeyjzorlypminlpec` (credentials redacted)  
**PostgreSQL:** 15.8  
**Target owner:** `8dd14601-b837-45a6-b77a-24e2b0f39882`  
**Audit mode:** read-only introspection via a temporary `tsx` script using the repo's `DATABASE_URL` (script run once, then deleted; no secrets printed or saved)  
**Date:** 2026-12-04

## Scope

Audit the mess/room capacity-status logic and the target user's existing dummy Mess and Room records, ahead of two changes:

1. Rewrite mess capacity-status so a mess is `FULL` iff it has ≥1 related room AND every related room is `full` (do **not** require room count == `mess.capacity_room`).
2. Rename the target user's dummy Mess and Room records to apartment-style names (`Tower H`, `Tower G`, …; rooms `Tower H - Unit 505` = floor 5, unit 05).

## Ground truth (live, verified)

| Table             | Rows (target owner) | Notes                                        |
| ----------------- | ------------------- | -------------------------------------------- |
| `public.profiles` | 1                   | target owner exists; name populated          |
| `public.mess`     | 5                   | all Floor-prefixed; `capacity_room=5` each   |
| `public.rooms`    | 25                  | 5 per mess; `capacity=8` each                |
| `public.employes` | 199                 | one short of the 200 the seed design targets |

The older `docs/reports/analysis/02-database-audit.md` reported 1 mess ("Rajawali") / 3 rooms / 1 employee; that Rajawali data is **absent** in the current live state. Live state = the 5 Floor messes + 25 Floor rooms + 199 employees. Counts are confirmed, not assumed.

### Mess rows (target owner)

| id  | name           | capacity_room | statusCapacity | type    |
| --- | -------------- | ------------- | -------------- | ------- |
| 297 | Floor Cendana  | 5             | full           | male    |
| 298 | Floor Mahoni   | 5             | full           | female  |
| 299 | Floor Akasia   | 5             | full           | mixture |
| 300 | Floor Beringin | 5             | full           | male    |
| 301 | Floor Meranti  | 5             | available      | female  |

### Rooms per mess (5 each)

| mess     | rooms (names)                           | all full? |
| -------- | --------------------------------------- | --------- |
| Cendana  | Room 01..05                             | yes       |
| Mahoni   | Room 01..05                             | yes       |
| Akasia   | Room 01..05                             | yes       |
| Beringin | Room 01..05                             | yes       |
| Meranti  | Room 01..04 full, Room 05 **available** | no        |

### Current capacity logic (verified from function definitions)

Five triggers/functions exist:

| #   | Trigger                        | Table/events     | Function                             | Updates mess capacity? |
| --- | ------------------------------ | ---------------- | ------------------------------------ | ---------------------- |
| 1   | `trigger_update_room_capacity` | `employes` I/U/D | `update_room_capacity_status()`      | No (room only)         |
| 2   | `trigger_update_mess_capacity` | `rooms` I/U/D    | `update_mess_capacity_status()`      | **Yes**                |
| 3   | `trigger_room_capacity_change` | `rooms` UPDATE   | `update_all_rooms_capacity_status()` | No (room only)         |
| 4   | `trigger_mess_capacity_change` | `mess` UPDATE    | `update_all_mess_capacity_status()`  | **Yes**                |
| 5   | `handle_new_user`              | `auth.users` I   | `handle_new_user()`                  | No                     |

The two mess-capacity functions both use the **same incorrect rule**: `COUNT(rooms) >= mess.capacity_room → full, else available`. Under the new requirement this must become: `COUNT(rooms) > 0 AND COUNT(rooms) = COUNT(full rooms) → full, else available`.

### Why current logic is wrong

- New rule: a mess with `capacity_room=10` but only 5 rooms, all `full`, must be `FULL`. Current rule: `5 >= 10` false → `available`. **Wrong.**
- New rule: if any related room is `available`, the mess must NOT be `full`. Current rule ignores per-room status entirely. **Wrong.**
- Zero-room mess: new rule → not full (no rooms to be full). Current rule: `0 >= capacity_room` false → `available` (coincidentally correct for zero, but for the wrong reason).

### Current state vs new rule (for reference only — both agree today)

| mess     | full rooms | total rooms | new rule result | current result |
| -------- | ---------- | ----------- | --------------- | -------------- |
| Cendana  | 5          | 5           | full            | full           |
| Mahoni   | 5          | 5           | full            | full           |
| Akasia   | 5          | 5           | full            | full           |
| Beringin | 5          | 5           | full            | full           |
| Meranti  | 4          | 5           | available       | available      |

Today they agree, but the **rule** must be fixed so future states (room adds/removes/reassigns, capacity changes) evaluate correctly.

## Constraints & relationships (live)

- PKs on all 4 tables; unique on `mess.name`, `rooms.name`, `employes.name`, `profiles.email`.
- FKs: `rooms.mees_id → mess.id` (cascade), `employes."roomId" → rooms.id` (set null), all `user_id → profiles.id` (cascade).
- RLS enabled on all tables; Drizzle connection uses `postgres` superuser (RLS bypassed server-side), so authorization is enforced in app actions via `eq(table.userId, user.id)`.
- Duplicate permissive INSERT policies exist on mess/rooms/employes (pre-existing security finding; out of scope for this task, left untouched).

## Risks

- **Recursion:** `update_mess_capacity_status` issues `UPDATE mess`. That fires `trigger_mess_capacity_change` → `update_all_mess_capacity_status`, which only mutates `NEW` (a BEFORE trigger returning `NEW`) and issues **no** further UPDATE. So no infinite loop. The rewrite must preserve this (no `UPDATE mess` inside `update_all_mess_capacity_status`).
- **Room move (UPDATE changing `mees_id`):** both the old and new mess must be re-evaluated. The rewrite preserves the existing dual-mess handling.
- **Rename uniqueness:** `mess.name` and `rooms.name` are unique. New Tower names must not collide with each other or any existing name. Mapping must be deterministic and applied within one transaction.
- **Irreversible data change:** the rename alters existing rows. Execute only after user approval of the exact mapping.
- **Seed drift:** 199 employees (not 200); Rajawali data absent. Out of scope to re-seed; report the gap.

## Files/objects touched by this task

| File / Object                                               | Change                                                                                                                                                   |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/db/migrations/0002_mess_capacity_and_rename.sql` (new) | Recreate `update_mess_capacity_status()` and `update_all_mess_capacity_status()` with the all-rooms-full rule; rename 5 messes + 25 rooms to Tower names |
| Live DB functions/triggers                                  | updated via the migration                                                                                                                                |
| Live `mess`/`rooms` rows (target owner only)                | renamed                                                                                                                                                  |

## Intentionally untouched

- `update_room_capacity_status()` / `trigger_update_room_capacity` / `trigger_room_capacity_change` (room logic unchanged; not part of the request)
- `handle_new_user()` trigger
- RLS policies, profiles, auth.users, other users' rows
- Stale Drizzle migrations `0000`/`0001` (not replayed; schema drift documented previously)
- Seed scripts, indexes, application action code

## Verification steps (Phase 3)

After the migration runs, verify read-only:

1. `SELECT` mess statuses → Cendana/Mahoni/Akasia/Beringin = `full`, Meranti = `available`.
2. Rename applied exactly (5 Tower messes, 25 `Tower X - Unit 5xx` rooms), IDs and `mees_id`/`user_id` unchanged.
3. Row counts unchanged: 5 mess / 25 rooms / 199 employes.
4. Trigger behavior tests (read-only WHERE possible; any write test must be rolled back or use a scratch copy):
   - All rooms full, fewer rooms than `capacity_room` → mess `full`.
   - One room not full → mess `available`.
   - Add a non-full room to a full mess → mess flips to `available`.
   - Reassign a room between messes → both messes re-evaluated.
   - Zero-room mess → `available`.
