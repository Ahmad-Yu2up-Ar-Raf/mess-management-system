# Room → Mess Dropdown — Fresh Reproduction and Data Reconciliation

**Project:** Floor Management System (`C:\Dev\Web\Floor-management-system`)  
**Supabase project:** `yicpeyjzorlypminlpec` (credentials redacted)  
**Date:** 2026-12-08  
**Mode:** read-only diagnosis plus an unauthenticated browser redirect check. No application code, schema, or production row was changed.  
**Task source:** `docs/TASK.md`  
**Current HEAD:** `c1a4c8d` (`feat: add room eligibility verification script and queries`)

## Executive summary

The previous fix is present in the current checkout and is behaving correctly. The live database contradicts the reported precondition:

- The target owner has **5 Messes**.
- **Four** of them (`Tower H/G/F/E`) have `capacity_room = 5` and **5 rooms**. They are at their configured room limit.
- **One** (`Tower D`) has `capacity_room = 6` and **5 rooms**. It has one free room slot.
- All five are active.
- The eligibility predicate therefore returns only `Tower D`.

The reported statement “each has `capacity_room = 6` and 5 rooms” is not true in the live project. There is no `rooms_max` column in the public schema; the actual column is `capacity_room` and the UI label is “Capacity Room.”

Showing `Tower H/G/F/E` in the Room form would require either changing `capacity_room` to `6` (a production data change) or weakening the room-limit rule (which would permit overfilling). Neither is a safe code fix. The observed dropdown is correct for the current data.

**Severity:** high user-facing support impact/confusion; no security, data-loss, or server-validation defect reproduced. The current behavior is the designed behavior for four Messes at their room limit.

## Fresh read-only evidence

Aggregate counts:

| Scope                                               | Messes | Rooms | Employees |
| --------------------------------------------------- | -----: | ----: | --------: |
| Whole project                                       |      6 |    26 |       203 |
| Target owner `8dd14601-b837-45a6-b77a-24e2b0f39882` |      5 |    25 |       199 |

Target-owner Mess rows:

|  ID | Name    | Status | `capacity_room` | Rooms | Full rooms | `status_capacity` | Eligible for a new room? |
| --: | ------- | ------ | --------------: | ----: | ---------: | ----------------- | ------------------------ |
| 297 | Tower H | active |               5 |     5 |          5 | full              | No — at room limit       |
| 298 | Tower G | active |               5 |     5 |          5 | full              | No — at room limit       |
| 299 | Tower F | active |               5 |     5 |          5 | full              | No — at room limit       |
| 300 | Tower E | active |               5 |     5 |          5 | full              | No — at room limit       |
| 301 | Tower D | active |               6 |     5 |          4 | available         | Yes — 5 < 6              |

The sixth Mess (`id = 312`, “Gedung H”, active, `capacity_room = 8`, 1 room) belongs to a different owner and is correctly outside this owner's choices.

Fresh evaluation of the exact current predicate (`assignableMessWhere(targetOwner)`) returned:

```json
[
  {
    "id": 301,
    "name": "Tower D",
    "capacityRoom": 6,
    "statusCapacity": "available"
  }
]
```

A read-only SQL simulation of the same rule, with the four rows temporarily represented as `capacity_room = 6` (no write), returned all five Messes. The same simulation with all five at `capacity_room = 5` returned zero. This confirms the rule itself works; the live values decide the result.

### Discrepancy resolution

The 5-vs-6 Mess count and the 5-vs-26 room count are **scope differences, not data changes**: the target owner has 5 Messes/25 rooms, while the whole project has 6/26 because of the unrelated “Gedung H” Mess. The user's “5 Messes, 5 rooms each” is correct for the target owner. The single incorrect claim is that all five have `capacity_room = 6`; four have 5.

| Claim                                                   | Fresh result                                           | Conclusion                                                                             |
| ------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| 5 target Messes, each `capacity_room = 6`, each 5 rooms | 5 target Messes; four at 5, one at 6; each has 5 rooms | The 5-Mess/5-room part is correct for the owner; the “each 6” part is stale/incorrect. |
| Earlier audit: 6 Messes, 26 rooms                       | 6 Messes, 26 rooms                                     | Current for the whole project. The sixth Mess is outside the target owner.             |
| No `rooms_max` field                                    | Only `capacity_room` exists in `public`                | Use `capacity_room`; the form label is “Capacity Room.”                                |

## Code path and previous-fix verification

The current path is:

1. `src/app/dashboard/rooms/page.tsx` parses `perPageAvailable`/`available` and calls `messAvailable({ user, searchInput })` (lines 96–99), then passes the result through `FeatureFlagsProvider` (lines 131–134).
2. `src/queries/rooms/data-table-rooms-queris.ts` `messAvailable()` uses `assignableMessWhere(user.id)` (lines 174–229), with a 60-second cache tagged `user-${id}`, `mess`, and `user-mess`.
3. `src/queries/rooms/room-eligibility.ts` defines the rule (lines 13–21):
   - owned by the signed-in user,
   - `status = 'active'`,
   - `capacity_room IS NULL` or `(select count(*) from rooms where rooms.mees_id = mess.id) < capacity_room`.
   - `status_capacity` is deliberately ignored.
4. `src/components/ui/core/dashboard/main/table/feature-flags-provider.tsx` passes the data to `CreateRoom` (lines 95–103).
5. `src/components/ui/core/dashboard/main/table/rooms/room-form.tsx` renders the eligible options and paginates 3 at a time with “Load More” (lines 69–79, 260–319).
6. `src/components/ui/core/dashboard/main/table/rooms/room-update-sheet.tsx` appends the current Mess to the options when it is no longer assignable (lines 77–83), so editing a room keeps its current Mess visible.
7. `src/lib/action/rooms-actions.ts` enforces the rule server-side:
   - `createRoom()` calls `assertRoomSlotAvailable(tx, user.id, input.mess)` inside the insert transaction (line 47).
   - `updateRoom()` skips that assertion when `current.meesId === input.mess`; changing to another Mess asserts the new destination (lines 103–106).
8. `assertRoomSlotAvailable()` locks the Mess row with `SELECT … FOR UPDATE`, checks ownership/active status, counts rooms, and rejects a full Mess (lines 28–52).

Commit `c1a4c8d` contains all of the query, predicate, server action, form/update-sheet, and verification-script changes. The working tree has no uncommitted source changes; only the user's `docs/TASK.md` modification and untracked `docs/SESSION.md` exist.

### Why the symptom did not change after the previous fix

The old filter excluded `Tower H/G/F/E` because `status_capacity = 'full'`. The new filter excludes them because `5 rooms >= capacity_room 5`. Both rules produce the same visible result for these four rows. The rules only diverge when a Mess has `status_capacity = 'full'` **and** a free room slot — for example, the same four rows after `capacity_room` is raised to 6. The previous fix is therefore correct but cannot make at-limit Messes appear.

### Running instance

Port 3000 is served by `next dev --turbopack` (parent PID `62452`, child PID `9540`), not a stale `next start` build. The current checkout is the code being compiled. A `.next/BUILD_ID` from an earlier production build exists, but the active process is the dev server. The fresh predicate query above is independent of that browser process and reflects the current source and live data.

## Reproduction attempt

- `agent-browser` opened `http://localhost:3000/dashboard/rooms` in an isolated session.
- The app redirected to `http://localhost:3000/sign-in?redirect=%2Fdashboard%2Frooms`, showing the normal Email/Google sign-in screen.
- No authorized session was available. `docs/SESSION.md` was not read, copied, or used. Authenticated create/update form QA is therefore **blocked**, not failed.
- Screenshot: `docs/reports/testing/screenshots/07-room-dropdown-auth-redirect.png`.

The unauthenticated redirect does not exercise the dropdown, but the exact eligibility query was run directly against the same live project and returned only `Tower D`, matching the user's observation.

## Root cause

**Data/expectation mismatch, not a code defect.** The four non-Tower-D Messes are at their configured room limit of 5. The user expected a limit of 6. The application correctly hides Messes that have no free room slot.

## Remediation options (not executed)

1. **If 6 is the intended physical limit for the four Messes:** update only their `capacity_room` values to 6, using the existing Mess edit sheet or the Supabase table editor. Do not set `status_capacity` manually; the database trigger recalculates it. After the update, the Room form will offer all five (the first page shows 3; use “Load More” for the remaining 2).
2. **If 5 is the intended limit:** no change is needed. Document that `Tower H/G/F/E` are full and only `Tower D` can accept another room.
3. **Do not** change the eligibility rule to include at-limit Messes. That would allow a sixth room in a 5-room Mess and break the server-side guard.
4. **Do not** change production data merely to make the UI show five. The data change is valid only if 6 is the real physical capacity.

## Residual risks and limitations

- Authenticated browser QA (create form, update form, current-Mess retention) is blocked by the lack of a permitted session.
- The focused test uses a transaction that is rolled back; it still advances database sequences for its temporary fixtures.
- The 60-second `messAvailable` cache can briefly show stale choices after a direct Supabase edit. App-side Mess updates revalidate the relevant tags; direct DB edits should wait for the cache window or force a refresh.
- The form paginates 3 eligible Messes at a time. Five eligible Messes are available after one “Load More,” not all in the first view.
- **Secondary hazard, not reproduced:** the Mess table's inline Status action calls `updateMess()` with `capacityRoom: row.original.capacityRoom` (`src/components/ui/core/dashboard/main/table/mess/mess-table-columns.tsx`, lines 446–451). If the table row is stale after a direct Supabase edit, toggling status could write the old `capacity_room` back. This does not explain the current 5/5 state by itself, but it is the first place to check if a newly entered 6 keeps reverting. A separate fix would be a status-only partial update; it is outside this diagnosis.
- No production rows were changed and no secrets were read or written.
