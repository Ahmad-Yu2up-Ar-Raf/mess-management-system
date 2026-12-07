# Room → Mess Assignment Fix — Implementation Plan

**Feature:** allow room creation under a Mess that is at full employee capacity but still below its room limit; reject room-limit overflow server-side  
**Date:** 2026-12-07  
**Spec source:** `docs/reports/analysis/06-room-mess-assignment-audit.md`  
**Scope:** room form eligibility, shared server-side rule, create/update actions, focused verification  
**Schema migration:** none required

## Goal

Make the room form offer every Mess that can accept a room, and enforce the same rule on the server:

```
eligible = mess.user_id = current user
        AND mess.status = 'active'
        AND (mess.capacity_room IS NULL OR room_count < mess.capacity_room)
```

`mess.status_capacity` is ignored. The room's current Mess remains visible when editing, and keeping it is always allowed.

## Architecture

1. **One shared predicate** — `assignableMessWhere(userId)` in a new `src/queries/rooms/room-eligibility.ts` is used by `messAvailable()` for both the page query and `totalCount`, so the dropdown and pagination cannot diverge.
2. **One shared server check** — `assertRoomSlotAvailable(tx, userId, messId)` locks the Mess row (`SELECT … FOR UPDATE`), verifies ownership/active status, counts related rooms, and throws a user-facing error at the limit. It runs inside the same transaction as the insert/update.
3. **Thin action wiring** — `createRoom()` calls the check before insert; `updateRoom()` locks and reads the current room first, then checks the destination only when it changes.
4. **Edit visibility** — the update sheet appends the room's current Mess to the option list when the query no longer returns it. The form prop type narrows to `Pick<Mess, "id" | "name">`, which is all the form renders.

No migration: `capacity_room` and `rooms.mees_id` already exist, and the live trigger already computes occupancy status correctly.

## Files and exact changes

### 1. `src/queries/rooms/room-eligibility.ts` (new)

```ts
import { and, count, eq, isNull, lt, or, sql } from "drizzle-orm";

import { db } from "@/db";
import { mess, rooms } from "@/db/schema";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export function assignableMessWhere(userId: string) {
  const roomCount = sql<number>`(select count(*)::int from ${rooms} where ${rooms.meesId} = ${mess.id})`;
  return and(
    eq(mess.userId, userId),
    eq(mess.status, "active"),
    or(isNull(mess.capacityRoom), lt(roomCount, mess.capacityRoom)),
  );
}

export async function assertRoomSlotAvailable(tx: Tx, userId: string, messId: number) {
  const [target] = await tx
    .select({ id: mess.id, status: mess.status, capacityRoom: mess.capacityRoom })
    .from(mess)
    .where(and(eq(mess.id, messId), eq(mess.userId, userId)))
    .for("update");

  if (!target) throw new Error("Mess not found.");
  if (target.status !== "active") throw new Error("This mess is not active.");

  const [row] = await tx
    .select({ value: count() })
    .from(rooms)
    .where(eq(rooms.meesId, messId));
  const roomCount = row?.value ?? 0;

  if (target.capacityRoom !== null && roomCount >= target.capacityRoom) {
    throw new Error(`This mess has reached its room limit (${target.capacityRoom} rooms).`);
  }
}
```

### 2. `src/queries/rooms/data-table-rooms-queris.ts`

- Import `assignableMessWhere`.
- Replace:
  ```ts
  const MainWhere = and(userFilter, eq(mess.status, "active"), eq(mess.statusCapacity, "available"))
  ```
  with:
  ```ts
  const MainWhere = assignableMessWhere(user!.id);
  ```
- Keep the search filter on top of `MainWhere`; keep `totalCount` on `MainWhere`.
- `userFilter` becomes unused in this function and is removed.

### 3. `src/lib/action/rooms-actions.ts`

- Import `assertRoomSlotAvailable`.
- `createRoom()`:
  - `const user = await getUser(); if (!user) return { data: null, error: "You must be signed in to create a room." };`
  - Wrap the check and insert in `db.transaction(async (tx) => { await assertRoomSlotAvailable(tx, user.id, input.mess); await tx.insert(rooms)... })`.
  - Use `tx`, not `db`, for the insert.
- `updateRoom()`:
  - Same auth guard.
  - Wrap in `db.transaction`.
  - Lock/read the current room scoped to `rooms.userId`; throw `"Room not found."` if absent.
  - Only if `current.meesId !== input.mess`, call `assertRoomSlotAvailable(tx, user.id, input.mess)`.
  - Update with `tx`, preserving the existing `returning(...).then(takeFirstOrThrow)`.
- Keep `revalidateEmployeeTags(user.id)` and the existing return shape.
- No change to delete/export actions.

### 4. `src/components/ui/core/dashboard/main/table/rooms/room-form.tsx`

- Change `availableMess: Mess[]` to `availableMess: Array<Pick<Mess, "id" | "name">>`.
- No rendering logic changes; the form only uses `id` and `name`.

### 5. `src/components/ui/core/dashboard/main/table/rooms/room-update-sheet.tsx`

- Change the `task` prop to `RoomsColumType | null` (the only caller passes a `RoomsColumType`; it extends `Rooms`).
- Compute:
  ```ts
  const messOptions = React.useMemo(() => {
    if (!task?.mess || availableMess.some((m) => m.id === task.mess.id)) return availableMess;
    return [...availableMess, task.mess];
  }, [availableMess, task]);
  ```
- Pass `messOptions` to both `TaskForm` instances.
- Keep `totalCount` unchanged; the merged list is never smaller than the server list, so "Load More" remains correct.

### 6. `scripts/verify-room-eligibility.ts` (new) + `package.json`

Add `"test:room-eligibility": "tsx scripts/verify-room-eligibility.ts"`.

The script runs one transaction and always rolls back:

1. Pick an existing `profiles.id` read-only (no hard-coded user ID).
2. Create a Mess (`capacityRoom: 2`, `statusCapacity: "full"`) + 1 room → `assignableMessWhere` finds it; `assertRoomSlotAvailable` passes. This is the reported "full but has a slot" case.
3. Add a second room → `assignableMessWhere` excludes it; `assertRoomSlotAvailable` throws the room-limit error.
4. Create a Mess with `capacityRoom: null` + 0 rooms → eligible.
5. Create an inactive Mess → excluded and rejected.
6. Query with a random UUID → not found.
7. Roll back; print PASS/FAIL per check and exit non-zero on failure.

This covers the shared rule and the server check without requiring auth. It does not exercise the Next.js action wrapper or a real browser; those are covered by QA or reported as blocked.

## Task list

- [ ] **Task 1 — Shared rule:** add `room-eligibility.ts` with `assignableMessWhere` and `assertRoomSlotAvailable`.
- [ ] **Task 2 — Query fix:** use `assignableMessWhere` in `messAvailable` for data and `totalCount`; remove the `statusCapacity` filter.
- [ ] **Task 3 — Server enforcement:** add auth guards and transactional checks to `createRoom` / `updateRoom`.
- [ ] **Task 4 — Edit UX:** append the current Mess in the update sheet; narrow the form prop type.
- [ ] **Task 5 — Focused check:** add the rollback script and npm command; run it.
- [ ] **Task 6 — Static checks:** `npx tsc --noEmit`, `npm run lint`, `npm run build`.
- [ ] **Task 7 — Browser QA:** use `@agent-browser` if an authorized session is available. Verify:
  - full employee capacity + free room slot → Mess appears and creation succeeds;
  - room limit reached → Mess absent, direct server call rejected;
  - edit keeps the current Mess visible and allows an unchanged save;
  - existing validation, auth redirect, and error toasts still work.
- [ ] **Task 8 — Report:** write `docs/reports/testing/03-room-mess-assignment-test-report.md`; inspect `git diff` and changed Markdown for secrets/unintended edits.

## QA data strategy

- **Preferred:** sign in with an authorized test account and use the app UI. Do not read, repeat, or reuse any credential found in repository docs or prior messages.
- **If no authorized session exists:** report browser QA as blocked. Do not fabricate results. The transactional script plus static checks still verify the rule and the server boundary.
- **If a live data mutation is needed** to create the "full + free slot" state, use a scoped, reversible change (for example, raise one test Mess's `capacity_room` by 1, create the room, then remove the created room and restore the value). Record the before/after values and do not touch other users' rows.
- **Never** run `npm run db:seed`; its final assertion is stale relative to the live all-rooms-full trigger and it would rewrite `capacity_room`.

## Rollback

- Code-only change: revert the files listed above.
- The verification script always rolls back; it leaves no rows.
- Any QA fixture rows created through the UI are deleted through the UI or a scoped SQL delete, and any temporarily changed `capacity_room` is restored to its recorded original value.
- No migration or schema rollback needed.

## Out of scope

- Mess/room trigger rewrites and the stale seed assertion.
- `RoomsAvailable()` employee-assignment behavior.
- RLS policy changes.
- Refactoring unrelated action/query code.

## Risks

- **Transaction typing:** `Parameters<Parameters<typeof db.transaction>[0]>[0]` must compile under the installed Drizzle version; fall back to the explicit `PgTransaction` type if needed.
- **Lock scope:** `FOR UPDATE` serializes app-level creates per Mess. Direct database writes that bypass the action can still race; this is outside the app boundary.
- **Deadlock potential:** moving two rooms in opposite directions between the same pair of Messes can deadlock; Postgres aborts one transaction, which surfaces as an error. Acceptable for this scope.
- **Cache:** room actions already revalidate `user-${userId}`, which is a tag on `messAvailable`; no extra tag is needed.
