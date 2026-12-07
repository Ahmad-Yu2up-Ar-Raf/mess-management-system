# QA Test Plan

**Target:** `http://localhost:3000` (fallback `3001` only if 3000 is occupied by a stale process; document the port)  
**Tool:** `agent-browser` skill / CLI, Chromium, desktop 1440×900 and mobile 390×844  
**Data:** seeded owner `8dd14601-b837-45a6-b77a-24e2b0f39882`, expected 6 mess / 28 rooms / 201 employees after seed  
**Credentials:** none available to this session. Protected flows are `blocked` unless an already authenticated browser profile is present or the user supplies an authorized test session. Never create/reset a user, never bypass auth.

## Evidence capture

For every run:

1. Start the app from the repo with the documented command; confirm the served build is this workspace (check a known seeded value).
2. Open one browser tab; record console messages, page errors, and failed/4xx/5xx network requests.
3. Take screenshots for desktop and mobile at each major route.
4. Log request timings for `/sign-in`, `/dashboard`, `/dashboard/mess`, `/dashboard/rooms`, `/dashboard/employe` (median of 3 warm loads).
5. Record pass/fail/blocked with the exact route and observed behavior.

## Cases

### Public & auth

| ID | Case | Expected |
| --- | --- | --- |
| A1 | `/` unauthenticated | redirect to `/sign-in` (no 404 `/protected`) |
| A2 | `/` authenticated | redirect to `/dashboard` |
| A3 | `/sign-in` render | form visible, no console errors, labels present |
| A4 | Invalid sign-in | validation/error message, no uncaught exception |
| A5 | Valid sign-in | session cookie set, `/dashboard` reachable |
| A6 | Session persistence | reload/next navigation keeps session |
| A7 | Sign-out | session cleared, protected route redirects to `/sign-in` |
| A8 | `/dashboard` unauthenticated | redirect to `/sign-in` |
| A9 | `/getting_started` unauthenticated | redirect to `/sign-in` |

### Onboarding

| ID | Case | Expected |
| --- | --- | --- |
| O1 | Step 1 render | prefilled fields, no hydration warning |
| O2 | Step navigation | forward/back preserves values |
| O3 | Validation | required/invalid fields block submit with message |
| O4 | Step 2/3 "Complete Setup" | action returns quickly, profile persists, redirect to `/dashboard` |
| O5 | Refresh after submit | profile data remains |
| O6 | Re-submit | idempotent update, no duplicate profile |

### Dashboard

| ID | Case | Expected |
| --- | --- | --- |
| D1 | `/dashboard` overview | totals match DB (6 mess / 28 rooms / 201 employees for target) |
| D2 | Charts | bar/pie/line render seeded series; no empty placeholders |
| D3 | Date filter | URL updates, charts/table update, no full-page stall |
| D4 | Loading/empty states | skeletons or empty messages render correctly |
| D5 | Mobile layout | no overflow, charts readable |

### Mess

| ID | Case | Expected |
| --- | --- | --- |
| M1 | list | seeded rows visible, count/pagination correct |
| M2 | search | filters rows, URL state sync |
| M3 | multi-column filters | combined filters apply, reset works |
| M4 | sort/pagination | stable order, no duplicate/missing rows |
| M5 | detail | metrics/charts match mess rooms/employees |
| M6 | create | new row persists, table refreshes, tags valid |
| M7 | edit | changes persist and re-render |
| M8 | delete | row removed; related rooms/employees handled by FK/trigger |
| M9 | Excel export | file downloads, opens, contains scoped rows |

### Rooms

| ID | Case | Expected |
| --- | --- | --- |
| R1 | list/filter/sort | seeded rooms visible, filters correct |
| R2 | capacity status | 8/8 rooms show `full`; existing 1/6 room shows `available` |
| R3 | detail | employees and charts match |
| R4 | create/edit/delete | persists, capacity trigger recalculates |
| R5 | export | file downloads; total count matches scoped rows |
| R6 | assign/remove employee | trigger updates room/mess status |

### Employees

| ID | Case | Expected |
| --- | --- | --- |
| E1 | list/filter/sort | 201 target rows, filters by status/gender/role |
| E2 | assignment | room/mess selection persists and displays |
| E3 | create/edit/delete | persists; room occupancy trigger updates |
| E4 | export | file downloads with scoped rows |
| E5 | validation | unique name/email and required fields enforced |

### Error & accessibility

| ID | Case | Expected |
| --- | --- | --- |
| X1 | unknown route | not-found page, no 500 |
| X2 | forced server error | `/error` page renders, no stack leak |
| X3 | keyboard nav | tab order, focus visible, dialogs trap/escape |
| X4 | labels | form controls have accessible names |
| X5 | reduced motion | no essential motion; `prefers-reduced-motion` respected |
| X6 | console/hydration | zero errors/mismatches |
| X7 | network | zero unexpected 4xx/5xx |

## Acceptance thresholds

- All public/auth-independent cases pass.
- Protected cases: pass if an authorized session is available; otherwise mark `blocked` with the exact reason.
- No new console errors, hydration warnings, or 5xx responses on tested routes.
- Median warm route time documented before vs after; no regression > 10%.
- Exports produce valid `.xlsx` files with header + scoped row count.

## Defect handling

For each failure: capture console/network evidence, identify the root cause in the relevant query/action/component, fix within scope, re-run the case and a smoke test of adjacent flows. Do not hide blocked cases behind "zero errors".

## Report output

Write `docs/reports/testing/01-e2e-qa-report.md` with:

- environment, port, commit, build mode;
- test case table with `pass` / `fail` / `blocked` and notes;
- console/network/hydration summary;
- before/after timings;
- defects found and fixes applied;
- residual risks and unblocked next steps.
