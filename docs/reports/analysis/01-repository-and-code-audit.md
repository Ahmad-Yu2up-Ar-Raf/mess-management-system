# Repository & Application Code Audit

**Project:** Floor — Mess Management System  
**Repository:** `C:\Dev\Web\Floor-management-system`  
**Audit date:** 2026-12-04  
**Git baseline:** `main`, HEAD `f7ab194` (2025-08-24), with pre-existing local modifications to `.gitignore` and untracked `docs/`, `skills-lock.json` preserved.

## 1. Method & evidence

Inspected the full application surface under `src/app`, `src/components/ui/core`, `src/components/ui/fragments`, `src/queries`, `src/lib/action`, `src/db`, `src/hooks`, `src/config`, `src/utils`, `middleware.ts`, `next.config.ts`, `package.json`, `package-lock.json`, `drizzle.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `README.md`, `docs/TASK.md`, and `skills-lock.json`.

Commands used for evidence:

```text
git status / git log
npx tsc --noEmit            -> PASS (no diagnostics)
npm run lint                -> PASS with 22 warnings, 0 errors
npm audit --json            -> 27 advisories (4 low, 8 moderate, 13 high, 2 critical)
npm outdated --json         -> extensive minor/major drift
npm config get ignore-scripts -> false
node scripts against live DB -> schema, indexes, policies, triggers, EXPLAIN ANALYZE
```

Skills activated: `supabase`, `supabase-postgres-best-practices`, `agent-browser`. Supporting skills available and used selectively: `next-performance`, `next-dev-loop`, `shadcn`, `tailwindcss`, `frontend-ui-engineering`.

## 2. Verified architecture

- Next.js 15.2.4 App Router, React 19, TypeScript 5, Tailwind CSS 4, Turbopack dev.
- Supabase Auth via `@supabase/ssr` 0.6.1 + `@supabase/supabase-js` 2.49.4.
- Drizzle ORM 0.43.1 over `postgres-js` 3.4.5; one singleton client (`max: 1`).
- TanStack Table 8.21.3 + `nuqs` 2.4.3 for URL state, Recharts 3.0.0, shadcn/Radix primitives, ExcelJS + file-saver.
- Server actions in `src/lib/action/*`; cached read queries in `src/queries/*`.

### Routes

| Route                                                                     | Purpose                   | Guard                              |
| ------------------------------------------------------------------------- | ------------------------- | ---------------------------------- |
| `/`                                                                       | redirect to `/dashboard`  | none                               |
| `/sign-in`, `/sign-up`                                                    | Supabase auth forms       | public                             |
| `/getting_started`                                                        | onboarding stepper        | `getUser()`                        |
| `/dashboard`                                                              | overview metrics/charts   | layout `getUser()` + profile check |
| `/dashboard/mess`, `/dashboard/mess/[id]`, `/[id]/rooms`, `/[id]/employe` | mess list/detail/children | layout guard only                  |
| `/dashboard/rooms`, `/dashboard/rooms/[id]`, `/[id]/employe`              | room list/detail/children | layout guard only                  |
| `/dashboard/employe`                                                      | employee list             | layout guard only                  |
| `/dashboard/analytics`                                                    | analytics                 | layout guard only                  |
| `/api/auth/callback`                                                      | Supabase code exchange    | public                             |
| `/error`                                                                  | error page                | public                             |

### Key data contracts

- `profiles.id` = `auth.users.id`; created by `handle_new_user` trigger.
- `mess.user_id`, `rooms.user_id`, `employes.user_id` reference `profiles.id`.
- `rooms.mees_id` references `mess.id` (misspelling is canonical live schema).
- `employes."roomId"` references `rooms.id` (quoted camelCase is canonical live schema).
- Enums: `status(active,not-active)`, `capacity(full,available)`, `gender(male,female)`, `mess_type(male,female,mixture)`, `role(supervisor,operator,engineer,mechanic,technician,driver,HRD,other)`, `bussines_do(Animation,Analytics,Mining,Other)`.

## 3. End-to-end flow trace and root causes

### 3.1 Sign-in → `/dashboard` → `/getting_started`

Path:

1. `src/app/page.tsx` redirects to `/dashboard`.
2. `middleware.ts` → `src/utils/supabase/middleware.ts` creates a Supabase SSR client and calls `supabase.auth.getUser()` on **every matched request**.
3. `src/app/dashboard/layout.tsx` calls `getUser()` again (new client + network call), then `getProfiles()`.
4. `getProfiles()` (`src/queries/getUser.ts`) opens `db.transaction`, runs one `SELECT ... LIMIT 1`, wrapped in `unstable_cache` with `revalidate: 60`.
5. If `profiles.name` is null, layout redirects to `/getting_started`.
6. `/getting_started` calls `getUser()` again.
7. Every dashboard page calls `getUser()` again.

Findings:

- **Redundant auth round-trips.** Each `getUser()` is a remote Auth request (~250–400 ms observed). The same request can execute it in middleware, layout, page and detail layout.
- **Dead middleware branch.** `/protected` no longer exists; authenticated `/` is redirected to `/protected`, causing a dead route. Unauthenticated `/` still reaches the page redirect.
- **Unnecessary transaction.** `getProfiles` wraps a single-row read in `BEGIN/COMMIT`, adding round-trips.
- **Cache key misuse.** Revalidation calls in `welcome.ts` target cache _keys_ (`user-profiles-data-*`, `profile-*`) instead of tags; only `profile` / `user-profile` / `user-*` are real tags.
- **Sequential waterfall.** `getUser` → profile check are inherently sequential; the second and later `getUser` calls are avoidable.
- **Debug logging in production path.** `console.log` of form data and DB result in `updateProfile`, and multiple logs in `stepper.tsx` and table components.

Measured baseline (warm, no cookies, `localhost:3000`, 5-run samples): `/dashboard` 1.34–1.42 s, `/dashboard/mess` 1.20–1.32 s, `/dashboard/employe` 1.36–1.51 s, `/sign-in` 0.41–0.53 s. These are client-observed totals including auth round-trip.

### 3.2 `/getting_started` "Complete Setup"

`src/components/ui/core/auth/component/stepper.tsx` → `updateProfile` in `src/lib/action/welcome.ts`:

1. `unstable_noStore()`.
2. `getUser()` remote Auth call.
3. `db.update(profiles)` remote DB call, returning full row.
4. Four `revalidateTag` calls (two ineffective keys).
5. Client shows success; user clicks a link to `/dashboard`, causing another full auth/profile chain.

Findings: no transaction is needed; the action is network-bound (auth RTT + DB RTT). It is not pathologically slow by itself, but it is on the critical path after a slow sign-in and a second full dashboard boot. Debug logs expose submitted profile data to server logs.

### 3.3 Master data queries

- Tables call `unstable_cache` with `revalidate: 1` for list queries, so cache hits only within the same second; every navigation/filter hits Postgres.
- `getMess`, `getRooms`, `getEmploye` each run count and data queries inside `db.transaction`, but the counts are cheap; the transaction adds round-trips.
- `getMess`/`getRooms` employee/room count subqueries include `.limit(30)` before `GROUP BY`, silently truncating aggregates once a user has more than 30 rooms/messes.
- `RoomsAvailable` and `messAvailable` resolve before the table promise is created; minor waterfall.
- `getroomsCapacityCounts` builds `const rooms = Room` then `.from(rooms)`; works but obscures the table.
- `getCountsByDate` (`src/queries/dashboard-queris.ts`) selects `dateSql` (employee alias) while grouping/ordering by `dateSqlmess` and `dateSqlroom` for the mess and room series. This produces mislabeled/incorrect chart dates and is a correctness bug.
- Room export total count is unscoped (`from(Room)` without `where`), so it reports global room count.
- Numerous unused variables (`status_capacityFull`, `whereRoomsFull`, `whereMessFull`) and unused imports remain.
- `unstable_cache` key arrays sometimes include interpolated object arrays / undefined; e.g. `getMessStatusCounts` key includes constant strings, but user ID is in the first part, so scoping is preserved.
- Cache tags are fragmented: mutations call 6–7 `revalidateTag`s, including tags not used by the relevant caches.

### 3.4 CRUD actions — authorization gap (high severity)

All mutations connect through `DATABASE_URL` as the Postgres `postgres` role. This bypasses RLS. The actions then filter only by primary key:

- `updateMess` / `deleteMess` / `deleteMesss`: `.where(eq(mess.id, id))` / `inArray(mess.id, ids)` — **no `user_id` predicate**.
- `updateRoom` / `deleteRoom` / `deleteRooms`: same.
- `updateEmploye` / `deleteEmploye` / `deleteEmployes`: same.
- `updateMesss`, `updateRooms`, `updateEmployes`: bulk updates are likewise unscoped.
- `create*` trusts `getUser()` and does not throw when `user` is null; `user?.id!` would insert `undefined`.
- RLS is not a backstop because the Drizzle role is `postgres`.

Any authenticated user who can invoke a server action with another tenant's numeric ID can read/update/delete that row. Fix: require a user, scope every mutation by `user_id`, and verify row counts.

### 3.5 RLS and database access

- Live RLS policies scope select/update/delete by `(select auth.uid()) = user_id` (good pattern).
- Duplicate permissive INSERT policies (`true` for authenticated + `auth.uid() = user_id` for public) mean inserts are effectively unscoped for authenticated clients. This only affects direct Supabase client access, not Drizzle, but should be tightened in a later security migration with approval.
- `profiles` UPDATE has `USING (auth.uid() = id)` and no explicit `WITH CHECK`; PostgreSQL reuses `USING` as the check, so this is acceptable.
- No indexes exist beyond primary keys and unique name/email constraints. Missing indexes on `user_id`, `mees_id`, `"roomId"`, status, capacity, gender, role and `created_at` are acceptable at 1–200 rows but become the main DB cost at scale, especially because triggers count rows on every mutation.

### 3.6 Other defects found

- `src/app/dashboard/rooms/page.tsx` renders a 404 while unauthenticated (observed); once authenticated the route exists. Verify after auth.
- `aria-orientation` on `<ol>` is invalid (`jsx-a11y/role-supports-aria-props`).
- Several effect dependency warnings; some can cause stale closures (table export, form search reset).
- `src/lib/export.ts` imports ExcelJS and file-saver; exports are client-generated. ExcelJS 4.4.0 pulls vulnerable `uuid@8`.
- No tests or test script exist.
- `.env.example` is absent although README references it.

## 4. Documentation discrepancies

| Claim                                                       | Reality                                                                                            |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Next.js 14+                                                 | Next.js 15.2.4                                                                                     |
| `app/`, `components/`, `lib/`, `drizzle/`, `types/` at root | Code lives under `src/`; migrations under `src/db/migrations`                                      |
| `npm run db:generate`, `db:migrate`, `db:seed`              | Not defined in `package.json`                                                                      |
| Tailwind config at `tailwind.config.js`                     | No such file; Tailwind 4 via PostCSS/CSS config                                                    |
| `.env.example` exists                                       | Absent                                                                                             |
| Setup uses migrations                                       | Live DB has no `beds` table; migrations 0000/0001 still create it, so migration history is drifted |
| "Real-time sync"                                            | No realtime subscriptions; data refreshes through server cache/revalidation only                   |

## 5. Files inspected (exact)

`middleware.ts`, `next.config.ts`, `package.json`, `tsconfig.json`, `eslint.config.mjs`, `drizzle.config.ts`, `README.md`, `docs/TASK.md`, `skills-lock.json`; `src/app/{page,layout,error,getting_started}` and all dashboard/auth/api route files; `src/db/{index,schema,utils}.ts`, migrations; `src/queries/**` (user, getUser, dashboard, mess, rooms, employee, exports); `src/lib/action/{mess-actions,rooms-actions,employee-actions,welcome,auth-actions}.ts`; `src/components/ui/core/**` (auth stepper, layout, tables, detail, report); `src/components/ui/fragments/data-table/**`; `src/hooks/**`; `src/config/**`; `src/lib/validations/**`; `src/lib/{export,unstable-cache,filter-columns,parsers,data-table}.ts`; `src/utils/supabase/**`.

## 6. Assumptions and constraints

- The live project is treated as a shared/production-like environment. Seed writes are limited to new, deterministically named records owned by the target user; no updates/deletes of existing rows.
- RLS policy changes and destructive SQL require explicit approval and are not part of the default implementation.
- Auth credentials for browser QA of protected routes are not present in the repository; QA of protected flows requires an authorized test session (blocker to be reported if unavailable).
- `docs/dump` is git-ignored and is not part of the application source.
