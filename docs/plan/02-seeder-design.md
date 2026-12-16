# Seeder Design Specification

**Target:** `8dd14601-b837-45a6-b77a-24e2b0f39882` (verified in `auth.users` and `public.profiles`)  
**Location:** `src/db/seed.ts`, run via `npm run db:seed`  
**Mode:** additive, idempotent, non-destructive

## Verified schema contract

| Table      | Required                                                | Notes                                                                                                       |
| ---------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `mess`     | `user_id`, `name`; unique `name`                        | `capacity_room` default 30, `capacity_employe`, `type`, `status`, `status_capacity`                         |
| `rooms`    | `user_id`, `mees_id` → `mess.id`, `name`; unique `name` | `capacity` default 6; `type` mirrors occupancy policy                                                       |
| `employes` | `user_id`, `name`; unique `name`                        | `"roomId"` → `rooms.id` (nullable), `gender`, `role`, `status`, `birth`, `nik`, `phone`, `email`, `address` |

Triggers recalculate `rooms.status_capacity` from employee count vs `rooms.capacity`, and `mess.status_capacity` from room count vs `mess.capacity_room`.

## Target volume

- 5 new mess halls, ownership target, each with `capacity_room = 10`.
- 5 rooms per mess = 25 new rooms, `capacity = 8`, `type` matching mess type.
- 8 employees per room = 200 new employees.
- Existing data is preserved: "Rajawali" mess, its 3 rooms (one with capacity 6), and 1 employee remain.
- Expected totals after seed: `mess = 6`, `rooms = 28`, `employes = 201`.

## Deterministic keys

All synthetic names use a stable, unlikely-to-collide prefix and index:

- Mess: `Floor <Name>` e.g. `Floor Cendana`, `Floor Mahoni`, `Floor Akasia`, `Floor Beringin`, `Floor Meranti`.
- Room: `<MessName> - Room <NN>` e.g. `Floor Cendana - Room 01`.
- Employee: `Floor Employee <001>` ... `<200>`.

`onConflictDoUpdate` targets the existing unique `name` constraints, so reruns update the same rows. Before writing, the seeder scans for any synthetic name owned by a different `user_id` and aborts if found.

## Data shape

| Mess     | Type    | Rooms | Occupancy |
| -------- | ------- | ----- | --------- |
| Cendana  | male    | 5     | 8/8 each  |
| Mahoni   | female  | 5     | 8/8 each  |
| Akasia   | mixture | 5     | 8/8 each  |
| Beringin | male    | 5     | 8/8 each  |
| Meranti  | female  | 5     | 8/8 each  |

- Room `type`: mess type for male/female; `mixture` for Akasia.
- Employees: gender follows room type (mixture alternates), diverse roles across all enum values, status ~85% active, realistic Indonesian names, `nik` 16-digit numeric, `phone` `+62...`, unique emails, birth dates 1985–2003, addresses, `created_at` spread over the last 18 months so line charts have multiple dates.
- `nik` must stay within JS safe integer range: use 15-digit values below `9007199254740991` (16-digit NIKs can exceed `Number.MAX_SAFE_INTEGER`; the column is `bigint` mapped as number). Document this constraint.
- No NULLs in required columns; no placeholder strings like "TBD".

## Algorithm

1. Load `.env` via `dotenv/config`; require `DATABASE_URL` (never print it).
2. Select the owner profile; abort if missing.
3. Preflight collision scan for all planned names; abort on foreign ownership.
4. Upsert 5 mess rows, returning IDs; assert owner.
5. Upsert 25 rooms, one batch per mess or one `values([...]).onConflictDoUpdate`; assert `mees_id` belongs to the seeded mess.
6. Upsert 200 employees in deterministic batches; set `"roomId"` to the seeded room ID.
7. Verify:
   - counts by `user_id` and name prefix;
   - each seeded room has exactly 8 employees;
   - each seeded room `status_capacity = full` (8 >= capacity 8);
   - each seeded mess has 5 rooms and `status_capacity = available` (5 < 10);
   - all rows owned by target.
8. Print a summary table (names only, no secrets). Exit non-zero on assertion failure.

## SQL shape (Drizzle)

```ts
await db
  .insert(mess)
  .values(rows)
  .onConflictDoUpdate({
    target: mess.name,
    set: {
      userId,
      location,
      capacityRoom,
      type,
      deskripcion,
      status,
      capacityEmploye,
    },
  })
  .returning({ id: mess.id, name: mess.name });
```

Use `returning()` for IDs, build a `Map<name, id>`, and keep batches ≤ 50 rows for the 200 employees.

## Safety

- No `TRUNCATE`, `DELETE`, `DROP`, or schema changes.
- No writes to `profiles`/`auth.users`.
- Conflicting foreign-owned names abort the run.
- Re-run must be a no-op in row counts; `updated_at`-style churn is absent (no such column), so only intended columns are updated.
- The script is safe for the shared dev/test Supabase project; it is additive.
