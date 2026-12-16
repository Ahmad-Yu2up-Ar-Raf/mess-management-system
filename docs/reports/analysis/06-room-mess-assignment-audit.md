# Room → Mess Assignment Eligibility Audit

**Project:** Floor Management System (`C:\Dev\Web\Floor-management-system`)  
**Supabase project:** `yicpeyjzorlypminlpec` (credentials redacted)  
**Date:** 2026-12-07  
**Mode:** read-only discovery. No application code, schema, or data was changed during this audit.  
**Task source:** `docs/TASK.md`

## Executive summary

The room form hides a Mess when `mess.status_capacity = 'available'` is false. That field is **employee-occupancy status**, not room-slot availability. Live database functions now set it to `full` when every related room is full, regardless of `capacity_room`. The correct eligibility rule is:

> A Mess may accept a room when `count(rooms) < capacity_room` (or `capacity_room IS NULL`), the Mess is `active`, and it belongs to the signed-in user. `status_capacity` must not participate.

The dropdown bug is in `messAvailable()` in `src/queries/rooms/data-table-rooms-queris.ts`. Server actions have **no** eligibility or Mess-ownership check at all, so fixing only the dropdown would leave a bypass.

**Live state today:** Tower H/G/F/E have `capacity_room = 5`, 5 rooms, all full → `status_capacity = full` and the room limit is also reached. Tower D has `capacity_room = 6`, 5 rooms, 4 full → `available` with one free slot. No current Mess simultaneously shows "full employee capacity + free room slot", but the state is reachable and is exactly what the reported bug describes (e.g. raising a full Mess's `capacity_room` from 5 to 6 leaves it `full` while a room slot opens).

## Reported symptom and path

1. `src/app/dashboard/rooms/page.tsx` and `src/app/dashboard/mess/[id]/rooms/page.tsx` call `messAvailable()` and pass the result through `FeatureFlagsProvider` → `TasksTable` → create/update sheets.
2. `messAvailable()` filters `eq(mess.statusCapacity, "available")`.
3. `room-form.tsx` renders only the supplied `availableMess` array.
4. A Mess whose rooms are all full (employee capacity `full`) but whose room count is below `capacity_room` never reaches the form, so the user sees "No mess available" or cannot select it.

## Definitions verified from schema and live functions

| Field                   | Meaning                                                                                                                                                          | Source                                                                          |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `mess.capacity_room`    | Configured room limit (`rooms_max` equivalent). Nullable; default 30. Null means no configured limit.                                                            | `src/db/schema.ts`                                                              |
| `mess.capacity_employe` | Configured employee capacity (informational; not used for room assignment).                                                                                      | `src/db/schema.ts`                                                              |
| `mess.status_capacity`  | Aggregate occupancy status: `full` iff the Mess has ≥1 room and **every** room is `full`; otherwise `available`. It does **not** mean the room limit is reached. | `src/db/migrations/0002_mess_capacity_and_rename.sql`; live functions confirmed |
| `rooms.status_capacity` | Per-room employee occupancy (`full` when occupied to room capacity).                                                                                             | `src/db/schema.ts`; room trigger                                                |
| `count(rooms)`          | Actual number of rooms linked through `rooms.mees_id`.                                                                                                           | `src/db/schema.ts`                                                              |

Live function check (2026-12-07): both `update_mess_capacity_status()` and `update_all_mess_capacity_status()` use the all-rooms-full rule.

## Root cause

`src/queries/rooms/data-table-rooms-queris.ts`, `messAvailable()`:

```ts
const MainWhere = and(
  userFilter,
  eq(mess.status, "active"),
  eq(mess.statusCapacity, "available"),
);
```

This conflates employee occupancy with room-slot availability. The same `MainWhere` is used for `totalCount`, so pagination also undercounts.

## Server-side gap

`src/lib/action/rooms-actions.ts`:

- `createRoom()` inserts `meesId: input.mess` with the current user's ID but never verifies that the Mess belongs to the user, is active, or has a free room slot.
- `updateRoom()` filters the room by `rooms.userId` but does not validate the destination Mess ownership or room limit.
- The Drizzle connection uses `DATABASE_URL` (database owner), so Postgres RLS does not protect these actions. Application-level checks are the only enforcement.

The UI filter alone is therefore insufficient: a crafted request could attach a room to another user's Mess or exceed `capacity_room`.

## Edit-flow gap

`UpdateTaskSheet` receives the same filtered `availableMess` list. If a room's current Mess is at its room limit, the form's trigger falls back to "Mess not found" and the current Mess is absent from the options. Keeping the current Mess must remain possible even when it is no longer an eligible _destination_.

## Edge cases

| Case                                         | Required behavior                                                |
| -------------------------------------------- | ---------------------------------------------------------------- |
| Mess has no rooms, `capacity_room > 0`       | Selectable and creatable.                                        |
| All rooms full, room count < `capacity_room` | Selectable and creatable (the reported bug).                     |
| Room count = `capacity_room`                 | Not offered; server rejects creation and moving another room in. |
| `capacity_room IS NULL`                      | Treat as no configured limit; selectable and creatable.          |
| `capacity_room = 0`                          | Not offered; server rejects.                                     |
| Mess `status = 'not-active'`                 | Not offered for new assignment; server rejects.                  |
| Edit keeps the same Mess                     | Allowed even if the Mess is at its limit or inactive.            |
| Edit moves to another Mess                   | Destination must pass ownership, active, and room-limit checks.  |
| Two creates race for the last slot           | Server must serialize on the Mess row and allow only one.        |
| Unauthenticated caller                       | Server returns an explicit error, not a null-reference crash.    |

## Live evidence (read-only, 2026-12-07)

| Mess    | capacity_room | rooms | full rooms | status_capacity | Room slot? |
| ------- | ------------- | ----- | ---------- | --------------- | ---------- |
| Tower H | 5             | 5     | 5          | full            | no         |
| Tower G | 5             | 5     | 5          | full            | no         |
| Tower F | 5             | 5     | 5          | full            | no         |
| Tower E | 5             | 5     | 5          | full            | no         |
| Tower D | 6             | 5     | 4          | available       | yes (1)    |

This confirms the two dimensions are independent: Tower H is `full` because every room is full, while Tower D is `available` because one room is not full. Neither value answers "does this Mess have a free room slot?".

## Risks and observations

- **Seed drift (pre-existing, out of scope):** `src/db/seed.ts` writes `capacityRoom: 10` and then asserts all seeded Messes are `available`. Under the live all-rooms-full trigger, a run with all rooms full would produce `full` and the seed's final verification would throw. Do not run `db:seed` during this task; it is unrelated to the room-assignment fix.
- **No schema change needed.** `capacity_room` and the room relation already exist; a migration would be unnecessary.
- **Concurrency:** counting rooms then inserting without a lock allows two requests to claim the same last slot. A transaction with `SELECT … FOR UPDATE` on the Mess row closes this.
- **Pagination consistency:** the eligibility predicate must be applied to both the page query and `totalCount`.
- **Cache freshness:** `messAvailable()` is cached under `user-${userId}`; room actions already revalidate that tag, so no extra invalidation is required.
- **Nullable `capacity_room`:** treat null as "no configured limit" rather than coercing to the default 30 at read time, because a row may have been intentionally left null.

## Affected files

| File                                                                      | Role                                                                            |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `src/queries/rooms/data-table-rooms-queris.ts`                            | Fix eligibility predicate and `totalCount`.                                     |
| `src/lib/action/rooms-actions.ts`                                         | Enforce ownership, active status, room limit, and concurrency on create/update. |
| `src/queries/rooms/room-eligibility.ts` (new)                             | Shared, testable server-side slot check used inside the action transaction.     |
| `src/components/ui/core/dashboard/main/table/rooms/room-form.tsx`         | Narrow the Mess option prop type to what the form actually renders.             |
| `src/components/ui/core/dashboard/main/table/rooms/room-update-sheet.tsx` | Keep the room's current Mess visible when editing.                              |
| `scripts/verify-room-eligibility.ts` (new)                                | Focused transactional check for the shared rule.                                |
| `package.json`                                                            | Add the verification script command.                                            |

## Assumptions

- `capacity_room IS NULL` means no configured room limit. This is the least surprising interpretation and avoids inventing a default at read time.
- "Active" Messes only are assignable, matching the current UI filter.
- A room already assigned to a Mess may stay there even if the Mess is now full or inactive; only new assignments are gated.
- The live all-rooms-full trigger semantics are intentional (established by migration `0002` and confirmed in the live database).

## Out of scope

- Rewriting the Mess/room capacity triggers.
- Fixing the stale seed expectations or re-seeding data.
- Changing `RoomsAvailable()` for employee assignment (different domain; not part of this bug).
- RLS policy cleanup or credential rotation (credentials were not read or repeated).
- Any schema migration.

## Verification plan

1. `messAvailable()` returns a Mess with `status_capacity = 'full'` when its room count is below `capacity_room`.
2. It excludes a Mess whose room count equals `capacity_room`.
3. It includes zero-room Messes and `capacity_room IS NULL` Messes.
4. `createRoom()` rejects a full/inactive/foreign Mess server-side.
5. `updateRoom()` allows keeping the current Mess and rejects an ineligible destination.
6. Concurrent creates cannot exceed the limit (row lock).
7. `npx tsc --noEmit`, `npm run lint`, `npm run build`.
8. Browser QA for create/reject/edit flows if authorized credentials are available; otherwise report the blocker explicitly.
