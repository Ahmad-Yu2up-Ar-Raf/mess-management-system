# Room → Mess Dropdown — Remediation Plan

**Project:** DormFlow Management System (`C:\Dev\Web\dormflow-management-system`)  
**Date:** 2026-12-08  
**Basis:** `docs/reports/analysis/07-room-mess-dropdown-reproduction.md`  
**Decision:** **No application code change.** The previous fix is present and correct. The reported symptom is caused by four Messes being at their configured `capacity_room = 5` limit, not by a query/cache/UI/server-validation defect.

## Objective

Make the Room form's Mess choices match the real physical room limits without weakening ownership, active-status, or room-slot enforcement. The immediate task is to reconcile the four `capacity_room` values if, and only if, 6 is the intended physical limit. Production data will not be changed in this task.

## Current state

- Target owner: `8dd14601-b837-45a6-b77a-24e2b0f39882`
- 5 active Messes, each with 5 rooms.
- `Tower H/G/F/E`: `capacity_room = 5` → at limit; correctly hidden.
- `Tower D`: `capacity_room = 6` → one free slot; correctly shown.
- Whole project: 6 Messes, 26 rooms, 203 employees; target owner: 5 Messes, 25 rooms, 199 employees.
- No `rooms_max` column exists; use `capacity_room`.
- Port 3000 is `next dev --turbopack` (current checkout), not a stale production server.

## Safety rules

- Do not change `status_capacity` manually. The database trigger recalculates it from room occupancy.
- Do not change the four rows merely to make the screenshot show five choices. Change them only if 6 is the true physical room limit.
- Do not weaken `assignableMessWhere()` or `assertRoomSlotAvailable()`.
- Do not use `docs/SESSION.md` credentials.
- Back up/export the four rows before any write. Use a transaction and verify before commit.
- Preserve `docs/TASK.md`; it is the user's modified file.

## Proposed remediation (execute only after confirming 6 is intended)

### 1. Read-only pre-check

```sql
select id, name, status, capacity_room, status_capacity
from public.mess
where user_id = '8dd14601-b837-45a6-b77a-24e2b0f39882'
order by id;

select m.id, m.name, m.capacity_room,
       (select count(*) from public.rooms r where r.mees_id = m.id) as room_count
from public.mess m
where m.user_id = '8dd14601-b837-45a6-b77a-24e2b0f39882'
order by m.id;
```

Expected: four rows at `5/5`, one at `6/5`. If the four rows are 5/5 and 6 is not the intended limit, stop.

### 2. Preferred path: existing Mess edit sheet

Use the app's Mess edit sheet for `Tower H/G/F/E`, set **Capacity Room** to `6`, and save. This path calls `updateMess()`, which updates `capacity_room` and revalidates the `mess` and `user-${userId}` cache tags. The trigger recalculates `status_capacity`; do not edit that field.

### 3. Alternative path: Supabase table editor

Edit the four rows' `capacity_room` to `6`, save, then reload `/dashboard/rooms`. Direct database edits do not invalidate the Next.js cache immediately; allow up to 60 seconds or restart/refresh the dev session before checking the form.

### 4. Proposed SQL (only after backup; not run in this task)

```sql
begin;

update public.mess
set capacity_room = 6
where user_id = '8dd14601-b837-45a6-b77a-24e2b0f39882'
  and id in (297, 298, 299, 300)
  and capacity_room = 5;

select id, name, capacity_room, status, status_capacity
from public.mess
where user_id = '8dd14601-b837-45a6-b77a-24e2b0f39882'
order by id;

-- Commit only after the select shows 297–300 at capacity_room = 6 and all five at 5 rooms.
-- commit;
-- rollback;
```

Do not run the `update` until the physical limit decision is confirmed. The rows keep their current rooms and relationships.

## Acceptance criteria

1. `assignableMessWhere(targetOwner)` returns all five target Messes only when all five have `capacity_room = 6` and 5 rooms.
2. With the four rows still at 5, it returns only `Tower D`.
3. A Mess at `room_count >= capacity_room` is rejected by both the form query and `assertRoomSlotAvailable()`.
4. `capacity_room IS NULL` remains unlimited.
5. Inactive Messes and other owners' Messes remain excluded.
6. Editing a room keeps its current Mess selectable even when that Mess is at its limit; the server skips the new-Mess assertion when the Mess is unchanged.
7. The form shows 3 eligible Messes initially and the remaining 2 after one “Load More” (existing pagination), or the user decides separately to increase the page size.
8. No production data is changed as part of this task.

## Verification plan

- `npm run test:room-eligibility` — focused transactional rule check (9/9 passed on 2026-12-08).
- `npx tsc --noEmit` — passed.
- `npm run lint` — passed with pre-existing warnings only.
- `npm run build` in an isolated checkout — passed (15/15 static pages, middleware).
- Read-only live predicate query — currently returns only `Tower D`.
- `@agent-browser` on port 3000 — unauthenticated redirect confirmed; authenticated create/update form QA remains blocked without a permitted session.
- After any data correction, repeat the read-only predicate and the form check; do not treat a cached result as proof.

## Out of scope

- Changing the eligibility definition to show at-limit Messes.
- Mutating `status_capacity`.
- Increasing `perPageAvailable` or changing “Load More” behavior without a separate UX decision.
- Reverting or rewriting the committed fix `c1a4c8d`.
- Touching the unrelated sixth Mess (`id = 312`, “Gedung H”, different owner).
- Fixing the separate stale-row hazard in the Mess table's inline Status action without reproduction. If a newly entered `capacity_room` keeps reverting, check `src/components/ui/core/dashboard/main/table/mess/mess-table-columns.tsx` lines 446–451; that path sends the row's current `capacityRoom` with a status change. A status-only partial update would be the follow-up fix.
