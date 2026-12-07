# Live Supabase Database Audit

**Project ref:** `yicpeyjzorlypminlpec` (redacted credentials)  
**PostgreSQL:** 15.8  
**Audit mode:** read-only introspection through the local `DATABASE_URL` (direct `5432`, `postgres` role) and shell scripts under the OpenCode temp workspace.  
**Date:** 2026-12-04

## 1. Connection & baseline latency

| Measurement | Result |
| --- | --- |
| TCP/TLS connect + first query | ~300 ms cold |
| `SELECT 1` round-trip | ~22–27 ms median |
| Representative indexed/PK read | 0.03–0.07 ms execution |
| Representative list read (current 1–3 rows) | 0.04–0.07 ms execution |

The dominant cost is network round-trip time to the Supabase region, not CPU/IO. Every sequential query adds ~22–27 ms; every Supabase Auth `getUser()` adds ~250–400 ms. This makes request waterfalls the primary latency cause, not query plans at current data volumes.

## 2. Tables and row counts

| Table | Rows | Notes |
| --- | ---: | --- |
| `public.profiles` | 1 | target owner exists; name populated |
| `public.mess` | 1 | "Rajawali", owner target, `capacity_room=30`, `capacity_employe=8` |
| `public.rooms` | 3 | one room belongs to Rajawali, capacity 6, one occupant |
| `public.employes` | 1 | assigned to the existing room |
| `auth.users` | 3 | target user exists |

`public.beds` exists in the Drizzle migration history but **does not exist live**. The Drizzle `schema.ts` already omits it, so runtime code is consistent with live; only the migration baseline is stale.

## 3. Columns (verified live)

### `profiles`
`id uuid PK`, `username text`, `email text UNIQUE`, `avatar_url text`, `created_at timestamptz NOT NULL DEFAULT (now() AT TIME ZONE 'utc')`, `bussines_do bussines_do`, `role role`, `bussines_name text`, `bussines_location text`, `name text`.

### `mess`
`id bigint PK identity`, `user_id uuid NOT NULL -> profiles.id`, `name text NOT NULL UNIQUE`, `location text`, `capacity_room bigint DEFAULT 30`, `type mess_type NOT NULL DEFAULT mixture`, `deskripcion text`, `created_at timestamptz NOT NULL DEFAULT now()`, `status status NOT NULL DEFAULT active`, `status_capacity capacity NOT NULL DEFAULT available`, `capacity_employe bigint`.

### `rooms`
`id bigint PK identity`, `user_id uuid NOT NULL -> profiles.id`, `mees_id bigint NOT NULL -> mess.id`, `name text NOT NULL UNIQUE`, `capacity bigint DEFAULT 6`, `deskripcion text`, `created_at timestamptz NOT NULL DEFAULT now()`, `status status NOT NULL DEFAULT active`, `status_capacity capacity NOT NULL DEFAULT available`, `type mess_type NOT NULL DEFAULT mixture`.

Note: the brief called this `max_capacity`; the live/canonical column is `capacity`. The code maps `CreateRoomsSchema.capacityEmployee` → `rooms.capacity`.

### `employes`
`id bigint PK identity`, `user_id uuid NOT NULL -> profiles.id`, `name text NOT NULL UNIQUE`, `birth date`, `phone text`, `nik bigint`, `address text`, `email text`, `created_at timestamptz NOT NULL DEFAULT now()`, `gender gender NOT NULL DEFAULT male`, `role role NOT NULL DEFAULT other`, `status status NOT NULL DEFAULT active`, `"roomId" bigint -> rooms.id ON DELETE SET NULL`.

## 4. Constraints

- Primary keys on all four tables.
- Unique: `mess.name`, `rooms.name`, `employes.name`, `profiles.email`.
- Foreign keys: `mess.user_id`, `rooms.user_id`, `employes.user_id` → `profiles.id` (cascade); `rooms.mees_id` → `mess.id` (cascade); `employes."roomId"` → `rooms.id` (set null).
- Nullability as listed above; `user_id` and names are required.

## 5. Indexes

Only primary-key and unique indexes exist:

```text
employes  employes_pkey(id), employes_name_key(name)
mess      mess_pkey(id), mess_name_key(name)
profiles  profiles_pkey(id), profiles_email_key(email)
rooms     rooms_pkey(id), rooms_name_key(name)
```

Missing hot-path indexes: `user_id`, `rooms.mees_id`, `employes."roomId"`, `status`, `status_capacity`, `gender`, `role`, `created_at`. At 200+ rows, list filters and trigger row-counts will sequentially scan; triggers re-count on every employee/room mutation, so `"roomId"` and `mees_id` indexes matter most.

## 6. Triggers and functions

| Trigger | Table/events | Function behavior |
| --- | --- | --- |
| `trigger_update_room_capacity` | `employes` INSERT/UPDATE/DELETE | Counts **all** employees in the affected room; sets `rooms.status_capacity = full` when count ≥ `rooms.capacity`, else `available`. |
| `trigger_update_mess_capacity` | `rooms` INSERT/UPDATE/DELETE | Counts **all** rooms in the affected mess; sets `mess.status_capacity = full` when count ≥ `mess.capacity_room`, else `available`. Also re-evaluates the old mess on room moves. |
| `trigger_room_capacity_change` | `rooms` UPDATE | Recomputes room capacity status when `capacity` changes. |
| `trigger_mess_capacity_change` | `mess` UPDATE | Recomputes mess status from current room count when `capacity_room` changes. |
| `handle_new_user` | `auth.users` INSERT | Inserts a `public.profiles` row from metadata; catches all errors so auth user creation never fails. |

Important seed implications:

- Room capacity is satisfied by **employee count**, regardless of employee `status`.
- Mess capacity is satisfied by **room count**, regardless of room `status_capacity`.
- Inserting 8 employees into a capacity-8 room sets it `full`; inserting 5 rooms into a `capacity_room=5` mess sets it `full`.
- Trigger recomputation is row-local and cheap but index-sensitive.

## 7. Row-Level Security

RLS enabled on all four tables. 18 policies:

- SELECT (authenticated): `(SELECT auth.uid()) = user_id` on mess/rooms/employes; `= id` on profiles.
- UPDATE/DELETE (public): same owner predicate on mess/rooms/employes.
- INSERT: **two permissive policies** on each of mess/rooms/employes:
  - `authenticated` with `true`
  - `public` with `(SELECT auth.uid()) = user_id`
  - Because permissive policies are OR-ed, any authenticated user can insert a row for any `user_id`.
- `profiles` INSERT: `auth.uid() = id`; UPDATE: `USING (auth.uid() = id)` (with-check defaults to the same expression).

The application's Drizzle connection uses the `postgres` superuser role, so RLS is bypassed for all server actions/queries. Authorization must therefore be enforced in every query/action, and the RLS insert policies should be tightened separately with explicit approval.

## 8. Schema drift and migrations

- Repository migrations `0000_heavy_thanos.sql` and `0001_confused_kabuki.sql` create `beds` and an `employes.bed` FK; live has neither.
- No `__drizzle_migrations` history was found in the inspected live schema; applying the checked-in migrations would be unsafe and would try to create a stale schema.
- `src/db/schema.ts` matches the live tables (minus policies/index metadata). It is the source of truth for runtime types.
- Plan: add reviewable, idempotent index SQL outside the stale Drizzle journal rather than replaying 0000/0001. Document the migration baseline as intentionally not replayed.

## 9. Advisors / security review status

MCP tools were not yet available at audit time (global registration requires OAuth + a client restart). Equivalent read-only evidence was gathered directly:

- RLS enabled on all application tables; owner predicates use `(select auth.uid())`.
- Duplicate permissive INSERT policies are the main security finding.
- No `SECURITY DEFINER` function is exposed beyond `handle_new_user` (trigger-only).
- No unexpected extensions were required by the app.
- Supabase performance advisor equivalent: missing FK/filter/sort indexes, listed above.

Post-setup, the same checks will be repeated through Supabase MCP (`list_tables`, `list_migrations`, `get_advisors`) when the client exposes the tools.

## 10. Seed safety assessment

- Target owner `8dd14601-b837-45a6-b77a-24e2b0f39882` exists in `auth.users` and `profiles`; FK inserts are safe.
- Existing data is minimal (1 mess / 3 rooms / 1 employee). Seed will **add** 5 new messes, 25 new rooms and 200 new employees with deterministic names prefixed to avoid the existing unique names.
- No existing rows will be updated or deleted. Re-running uses `ON CONFLICT (name)` scoped to the target owner and skips/aborts on ownership conflicts.
- Expected post-seed totals: `mess=6`, `rooms=28`, `employes=201`, all target-owned. Acceptance minimums (5/25/200) are met.
