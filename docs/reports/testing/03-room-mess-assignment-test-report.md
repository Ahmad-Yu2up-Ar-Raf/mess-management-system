# Room → Mess Assignment Fix — Test Report

**Project:** DormFlow Management System (`C:\Dev\Web\dormflow-management-system`)  
**Stack:** Next.js 15.5.29 App Router, Drizzle ORM, Supabase (PostgreSQL), JSX frontend  
**Date:** 2026-12-07  
**Scope:** Room creation/update eligibility when a Mess is at full employee capacity but still has a free room slot  
**Verification mode:** transactional rollback script + static checks + unauthenticated browser checks; authenticated browser QA blocked (no authorized session)

## Summary

The reported bug is fixed at both boundaries:

- The room form now offers a Mess when it is owned by the signed-in user, active, and below `capacity_room` — regardless of `status_capacity`.
- `createRoom()` and `updateRoom()` enforce the same rule inside a transaction, with a `SELECT … FOR UPDATE` lock on the Mess row.
- Editing a room keeps its current Mess visible even when that Mess is no longer an eligible destination.

The shared rule passed 9/9 transactional checks. Type-check, lint, and production build pass. Authenticated UI flows (create under a full-but-free-slot Mess, room-limit rejection in the form, unchanged edit save) could not be exercised because the app supports only magic-link/Google sign-in and no authorized test session was available. No exposed credentials were read, repeated, or reused.

## Verification results

| # | Check | Result | Detail |
|---|-------|--------|--------|
| 1 | Full employee capacity + free room slot is offered | PASS | Transactional fixture with `status_capacity = full`, `capacity_room = 2`, 1 room |
| 2 | Server check allows that same Mess | PASS | `assertRoomSlotAvailable()` returned without error |
| 3 | Mess at its room limit is not offered | PASS | Fixture with 2/2 rooms excluded from `assignableMessWhere()` |
| 4 | Server check rejects a Mess at its room limit | PASS | Throws `This mess has reached its room limit (2 rooms).` |
| 5 | Mess with `capacity_room IS NULL` is offered | PASS | Null treated as “no configured limit” |
| 6 | Server check allows `capacity_room IS NULL` | PASS | Returned without error |
| 7 | Inactive Mess is not offered | PASS | `status = not-active` excluded |
| 8 | Server check rejects an inactive Mess | PASS | Throws `This mess is not active.` |
| 9 | Another user's Mess is rejected | PASS | Throws `Mess not found.` |
| 10 | Transaction leaves no fixture rows | PASS | Live DB unchanged: 6 Messes, 26 rooms, 0 `QA %` rows |
| 11 | `npx tsc --noEmit` | PASS | exit 0 |
| 12 | `npm run lint` | PASS | exit 0; warnings only, none introduced by this change |
| 13 | `npm run build` | PASS | exit 0; 15/15 static pages generated |
| 14 | Unauthenticated sign-in page renders at 390×844 and 1440×900 | PASS | `http://localhost:3001/sign-in`; screenshots `screenshots/06-sign-in-390.png`, `screenshots/06-sign-in-1440.png` |
| 15 | Protected route redirects unauthenticated users | PASS | `/dashboard` → `http://localhost:3001/sign-in?redirect=%2Fdashboard` at both widths; screenshots `screenshots/06-protected-redirect-390.png`, `screenshots/06-protected-redirect-1440.png` |
| 16 | No console errors or 4xx/5xx requests on sign-in | PASS | Console empty; 20 requests captured, none 4xx/5xx |
| 17 | Authenticated create under full-capacity/free-slot Mess | BLOCKED | No authorized session; magic-link/Google-only auth |
| 18 | Authenticated room-limit rejection through the UI | BLOCKED | Server rule verified by script; action wrapper not browser-tested |
| 19 | Edit keeps current Mess visible and unchanged save succeeds | BLOCKED | Code path implemented and reviewed; not exercised in a browser |
| 20 | Concurrent creates for the last slot | NOT EXERCISED | Row lock is in place; no parallel-request test was run |
| 21 | No secrets in changed Markdown/docs | PASS | No connection strings, JWTs, or API keys matched in the docs changed by this task |

## Exact commands and output

```text
npm run test:room-eligibility
PASS  full employee capacity + free room slot is offered
PASS  server check allows full employee capacity + free room slot
PASS  mess at its room limit is not offered
PASS  server check rejects a mess at its room limit
PASS  mess with no configured room limit is offered
PASS  server check allows a mess with no configured room limit
PASS  inactive mess is not offered
PASS  server check rejects an inactive mess
PASS  server check rejects another user's mess
All room eligibility checks passed (transaction rolled back).
```

```text
npx tsc --noEmit   → exit 0
npm run lint       → exit 0 (warnings only)
npm run build      → exit 0, 15/15 static pages
```

Read-only DB count after the rollback script:

```text
{"messes":6,"rooms":26,"qa_messes":0,"qa_rooms":0}
```

## Browser QA

The app was served with `npm start -- -p 3001`. Unauthenticated checks passed at 390×844 and 1440×900:

- `/sign-in` rendered without console errors and with no 4xx/5xx requests.
- `/dashboard` redirected to `http://localhost:3001/sign-in?redirect=%2Fdashboard` at both widths.

Authenticated checks could not be performed: sign-in is limited to magic link or Google OAuth and no authorized test account/session was available. Per the task constraints, credentials found in repository documentation or prior messages were not used. The create, reject, edit, and error-toast flows therefore remain **blocked**, not failed.

## Build note

An initial rebuild while `next start` was still serving the same `.next` directory failed with:

```text
Invariant: no direct app page entry found for /_not-found
```

After stopping the production server, a clean `npm run build` passed. This was contention over the build output directory, not a source-code failure.

## Changes verified

| File | Change |
|------|--------|
| `src/queries/rooms/room-eligibility.ts` | New shared `assignableMessWhere()` and transactional `assertRoomSlotAvailable()` |
| `src/queries/rooms/data-table-rooms-queris.ts` | `messAvailable()` now uses `assignableMessWhere()`; `statusCapacity` filter removed |
| `src/lib/action/rooms-actions.ts` | Auth guards; transactional create/update; ownership, active-status, room-limit, and row-lock checks |
| `src/components/ui/core/dashboard/main/table/rooms/room-form.tsx` | Mess option prop narrowed to `Pick<Mess, "id" \| "name">` |
| `src/components/ui/core/dashboard/main/table/rooms/room-update-sheet.tsx` | Appends the room's current Mess when it is missing from the eligible options |
| `scripts/verify-room-eligibility.ts` | Rollback verification for the shared rule and server check |
| `package.json` | Added `test:room-eligibility` |

No schema migration, no new dependency, no `.tsx` conversion, and no change to unrelated tables or actions.

## Limitations and follow-up

- Authenticated end-to-end QA is still required. Recommended cases: create a room under a Mess with `status_capacity = full` and a free slot; verify a Mess at `capacity_room` is absent and a direct action call is rejected; edit a room without changing its Mess; edit a room to an ineligible Mess; confirm validation and error toasts.
- Concurrency was not load-tested. The row lock closes the app-level race, but direct database writes that bypass the action can still race.
- `npm run db:seed` remains unsafe for QA: it writes `capacityRoom: 10` and asserts seeded Messes are `available`, which conflicts with the live all-rooms-full trigger. It was not run.
- `docs/TASK.md` was already modified before this task and was not edited. If credentials were previously exposed in repository docs or chat, rotate them; this task did not read or reuse them.
