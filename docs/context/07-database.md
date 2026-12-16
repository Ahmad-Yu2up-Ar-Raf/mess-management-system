# Database

**Status:** the current-state section is verified; the target model is a proposal.
**Last verified:** 16 December 2026.

> **Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**
>
> The target schema is conceptual. It is not a migration and must not be applied without approval.

---

## 1. Current schema (verified)

Source: `src/db/schema.ts`, `src/db/relations.ts`, migration files, and read-only audit. Four tables exist in the live database: `profiles`, `mess`, `rooms`, `employes`.

### 1.1 `profiles`

| Column | Type | Null | Default | Note |
| --- | --- | --- | --- | --- |
| `id` | `uuid` | no | — | PK; equals `auth.users.id` |
| `username` | `text` | yes | — | Display handle |
| `email` | `text` | yes | — | Unique |
| `avatar_url` | `text` | yes | — | |
| `created_at` | `timestamptz` | no | `now() AT TIME ZONE 'utc'` | |
| `bussines_do` | `bussines_do` | yes | — | Enum: Animation, Analytics, Mining, Other |
| `role` | `role` | yes | — | **Job role, not an application role** |
| `bussines_name` | `text` | yes | — | |
| `bussines_location` | `text` | yes | — | |
| `name` | `text` | yes | — | Used by onboarding check |

### 1.2 `mess`

| Column | Type | Null | Default | Note |
| --- | --- | --- | --- | --- |
| `id` | `bigint` identity | no | — | PK |
| `user_id` | `uuid` | no | — | FK → `profiles.id`, `ON DELETE CASCADE` |
| `name` | `text` | no | — | Unique globally |
| `location` | `text` | yes | — | |
| `capacity_room` | `bigint` | yes | `30` | Maximum number of rooms |
| `type` | `mess_type` | no | `mixture` | male / female / mixture |
| `deskripcion` | `text` | yes | — | Misspelling preserved in the live schema |
| `created_at` | `timestamptz` | no | `now()` | |
| `status` | `status` | no | `active` | active / not-active |
| `status_capacity` | `capacity` | no | `available` | full / available; maintained by trigger |
| `capacity_employe` | `bigint` | yes | — | Informational |

### 1.3 `rooms`

| Column | Type | Null | Default | Note |
| --- | --- | --- | --- | --- |
| `id` | `bigint` identity | no | — | PK |
| `user_id` | `uuid` | no | — | FK → `profiles.id`, `ON DELETE CASCADE` |
| `mees_id` | `bigint` | no | — | FK → `mess.id`, `ON DELETE CASCADE`; misspelling is canonical |
| `name` | `text` | no | — | Unique globally |
| `capacity` | `bigint` | yes | `6` | Allowed occupant count |
| `deskripcion` | `text` | yes | — | |
| `created_at` | `timestamptz` | no | `now()` | |
| `status` | `status` | no | `active` | active / not-active |
| `status_capacity` | `capacity` | no | `available` | full / available; maintained by trigger |
| `type` | `mess_type` | no | `mixture` | male / female / mixture |

### 1.4 `employes`

| Column | Type | Null | Default | Note |
| --- | --- | --- | --- | --- |
| `id` | `bigint` identity | no | — | PK |
| `user_id` | `uuid` | no | — | FK → `profiles.id`, `ON DELETE CASCADE` |
| `name` | `text` | no | — | Unique globally |
| `birth` | `date` | yes | — | |
| `phone` | `text` | yes | — | Personal data |
| `nik` | `bigint` | yes | — | Personal data |
| `address` | `text` | yes | — | Personal data |
| `email` | `text` | yes | — | Personal data |
| `created_at` | `timestamptz` | no | `now()` | |
| `gender` | `gender` | no | `male` | male / female |
| `role` | `role` | no | `other` | Job role |
| `status` | `status` | no | `active` | active / not-active |
| `roomId` | `bigint` | yes | — | FK → `rooms.id`, `ON DELETE SET NULL`; camelCase is canonical |

### 1.5 Enums

| Enum | Values |
| --- | --- |
| `status` | `active`, `not-active` |
| `capacity` | `full`, `available` |
| `gender` | `male`, `female` |
| `mess_type` | `male`, `female`, `mixture` |
| `role` | `supervisor`, `operator`, `engineer`, `mechanic`, `technician`, `driver`, `HRD`, `other` |
| `bussines_do` | `Animation`, `Analytics`, `Mining`, `Other` |

### 1.6 Relations and delete behaviour

```text
profiles 1 ──< mess 1 ──< rooms 1 ──< employes
   1             1           1            1
 (id)        (user_id)    (mees_id)    ("roomId")
```

- `mess.user_id`, `rooms.user_id`, `employes.user_id` → `profiles.id` `ON DELETE CASCADE`.
- `rooms.mees_id` → `mess.id` `ON DELETE CASCADE`.
- `employes."roomId"` → `rooms.id` `ON DELETE SET NULL`.
- Names on `mess`, `rooms`, and `employes` are globally unique, not unique per owner.

**Verified risks:** deleting a profile cascades through all owned accommodation data; deleting a room silently erases the unit reference on residents with no history. The target model must archive instead and use `RESTRICT` where history exists.

### 1.7 Triggers

| Trigger | Event | Behaviour |
| --- | --- | --- |
| `trigger_update_room_capacity` | `employes` insert/update/delete | Counts employees in the room; sets `full` when count ≥ `rooms.capacity` |
| `trigger_update_mess_capacity` | `rooms` insert/update/delete | Counts rooms; sets `full` when every room is full (after migration `0002`) |
| `trigger_room_capacity_change` | `rooms` update | Recomputes room status when capacity changes |
| `trigger_mess_capacity_change` | `mess` update | Recomputes mess status when capacity changes |
| `handle_new_user` | `auth.users` insert | Creates a `profiles` row |

**Verified limitations:**

- The room counter includes inactive employees.
- There is no bed concept, so capacity cannot be mapped to physical beds.
- Stored capacity status can drift if data changes outside the triggers.
- Triggers count rows on every mutation; without supporting indexes, cost grows with data.

### 1.8 RLS and application access

- RLS is enabled on `profiles`, `mess`, `rooms`, and `employes`.
- SELECT/UPDATE/DELETE policies use `auth.uid() = user_id`; `profiles` uses `auth.uid() = id`.
- `mess`, `rooms`, and `employes` each have **two permissive INSERT policies**: one `true` for `authenticated`, one `auth.uid() = user_id` for `public`. Permissive policies are OR-ed, so the second policy does not effectively restrict `user_id`.
- Drizzle connects as the `postgres` role, which **bypasses RLS**. Authorization therefore depends entirely on application code.

**Proposal:** use a non-superuser application role, keep RLS as a second layer, and scope every query by owner or unit scope.

### 1.9 Migration drift

- `0000` and `0001` create `beds` and `employes.bed`, which do not exist in the live database.
- `schema.ts` does not contain `beds`; runtime matches live, but migration history does not.
- `0002` is idempotent and fixes the mess capacity rule.
- There is no Drizzle journal entry that can serve as a live baseline.

**Rule:** never replay `0000`/`0001`. Create a new baseline from the live schema. Details: [08-migration-seed.md](08-migration-seed.md).

---

## 2. Proposed model

### 2.1 Hierarchy

```text
Tower 1 ──< Unit 1 ──< Bedroom 1 ──< Bed
                 │           │
                 │           └──< Bedroom leader
                 ├──< Lease
                 ├──< Facility
                 └──< Maintenance ticket

Resident 1 ──< Assignment >── 1 Bed
```

**Assumptions that need company confirmation:**

- A unit usually has at most two bedrooms.
- A bedroom holds at most four residents.
- Beds may be bunked.
- Every unit belongs to a tower.
- The company leases each unit for a defined period.

### 2.2 ERD

```mermaid
erDiagram
    APP_USERS {
        uuid id PK
        text email UK
        text full_name
        text status
        timestamptz created_at
    }
    ROLES {
        text code PK
        text name
        text description
    }
    USER_ROLE_SCOPES {
        bigint id PK
        uuid user_id FK
        text role_code FK
        bigint tower_id FK
        bigint unit_id FK
        date valid_from
        date valid_to
    }
    TOWERS {
        bigint id PK
        uuid owner_id FK
        text code
        text name
        text address
        text status
    }
    LEASES {
        bigint id PK
        bigint unit_id FK
        text lease_number
        date start_date
        date end_date
        text status
        text contract_url
    }
    UNITS {
        bigint id PK
        bigint tower_id FK
        uuid owner_id FK
        text code
        text name
        integer floor
        text unit_number
        text status
        text gender_policy
        integer max_bedrooms
    }
    BEDROOMS {
        bigint id PK
        bigint unit_id FK
        text code
        text name
        integer max_occupants
        text status
    }
    BEDS {
        bigint id PK
        bigint bedroom_id FK
        text code
        text bunk_position
        text status
    }
    RESIDENTS {
        bigint id PK
        uuid owner_id FK
        text external_id
        text full_name
        text nik
        text email
        text phone
        date birth_date
        text gender
        text employment_type
        text job_role
        text status
        date joined_at
        date ended_at
    }
    ASSIGNMENTS {
        bigint id PK
        bigint resident_id FK
        bigint bed_id FK
        uuid assigned_by FK
        date started_at
        date planned_end_at
        date ended_at
        text end_reason
        text status
        text notes
    }
    AUDIT_LOGS {
        bigint id PK
        uuid actor_id FK
        text entity_type
        bigint entity_id
        text action
        jsonb before_data
        jsonb after_data
        timestamptz created_at
    }
    FACILITIES {
        bigint id PK
        bigint unit_id FK
        bigint bedroom_id FK
        text name
        text category
        integer quantity
        text condition
        text notes
    }
    MAINTENANCE_TICKETS {
        bigint id PK
        bigint unit_id FK
        bigint bedroom_id FK
        bigint bed_id FK
        bigint facility_id FK
        text title
        text description
        text priority
        text status
        uuid reported_by FK
        uuid assigned_to FK
        timestamptz opened_at
        timestamptz resolved_at
    }
    MAINTENANCE_ATTACHMENTS {
        bigint id PK
        bigint ticket_id FK
        bigint media_asset_id FK
        text caption
    }
    MEDIA_ASSETS {
        bigint id PK
        uuid owner_id FK
        text entity_type
        bigint entity_id
        text cloudinary_public_id UK
        text secure_url
        text resource_type
        text access_mode
        text status
        timestamptz created_at
        timestamptz deleted_at
    }
    UNIT_RULES {
        bigint id PK
        bigint unit_id FK
        bigint tower_id FK
        text title
        text body
        date effective_from
        date effective_to
        boolean is_active
    }
    DUTY_SCHEDULES {
        bigint id PK
        bigint unit_id FK
        bigint bedroom_id FK
        bigint resident_id FK
        date duty_date
        text task
        text status
        uuid created_by FK
    }
    BEDROOM_LEADERS {
        bigint id PK
        bigint bedroom_id FK
        bigint resident_id FK
        date started_at
        date ended_at
    }
    IMPORT_BATCHES {
        bigint id PK
        uuid owner_id FK
        text type
        text filename
        text status
        integer total_rows
        integer valid_rows
        integer error_rows
        text idempotency_key UK
        timestamptz created_at
        timestamptz committed_at
    }
    IMPORT_ROW_ERRORS {
        bigint id PK
        bigint batch_id FK
        integer row_number
        text column_name
        text error_code
        text message
        jsonb raw_data
    }
    INTEGRATION_SYNC_RUNS {
        bigint id PK
        text source
        text status
        timestamptz started_at
        timestamptz finished_at
        jsonb stats
        text error_message
    }
    INTEGRATION_CONFLICTS {
        bigint id PK
        text external_id
        text field_name
        text local_value
        text remote_value
        text status
        text resolution
        uuid resolved_by FK
        timestamptz created_at
    }
    NOTIFICATION_OUTBOX {
        bigint id PK
        text channel
        text recipient
        text template
        jsonb payload
        text status
        integer attempts
        timestamptz scheduled_at
        timestamptz sent_at
    }

    APP_USERS ||--o{ USER_ROLE_SCOPES : has
    ROLES ||--o{ USER_ROLE_SCOPES : grants
    APP_USERS ||--o{ TOWERS : owns
    APP_USERS ||--o{ UNITS : owns
    APP_USERS ||--o{ RESIDENTS : owns
    APP_USERS ||--o{ ASSIGNMENTS : assigns
    APP_USERS ||--o{ AUDIT_LOGS : acts
    APP_USERS ||--o{ IMPORT_BATCHES : creates
    TOWERS ||--o{ UNITS : contains
    TOWERS ||--o{ USER_ROLE_SCOPES : scopes
    UNITS ||--o{ USER_ROLE_SCOPES : scopes
    UNITS ||--o{ BEDROOMS : contains
    UNITS ||--o{ LEASES : leased_by
    UNITS ||--o{ FACILITIES : has
    UNITS ||--o{ MAINTENANCE_TICKETS : has
    UNITS ||--o{ UNIT_RULES : governed_by
    UNITS ||--o{ DUTY_SCHEDULES : schedules
    BEDROOMS ||--o{ BEDS : contains
    BEDROOMS ||--o{ FACILITIES : has
    BEDROOMS ||--o{ MAINTENANCE_TICKETS : has
    BEDROOMS ||--o{ DUTY_SCHEDULES : schedules
    BEDROOMS ||--o{ BEDROOM_LEADERS : led_by
    BEDS ||--o{ ASSIGNMENTS : assigned_to
    BEDS ||--o{ MAINTENANCE_TICKETS : has
    RESIDENTS ||--o{ ASSIGNMENTS : receives
    RESIDENTS ||--o{ BEDROOM_LEADERS : leads
    RESIDENTS ||--o{ DUTY_SCHEDULES : performs
    FACILITIES ||--o{ MAINTENANCE_TICKETS : reported_on
    MAINTENANCE_TICKETS ||--o{ MAINTENANCE_ATTACHMENTS : has
    MEDIA_ASSETS ||--o{ MAINTENANCE_ATTACHMENTS : used_by
    IMPORT_BATCHES ||--o{ IMPORT_ROW_ERRORS : reports
```

> `audit_logs`, `media_assets`, and `notification_outbox` use polymorphic references (`entity_type` + `entity_id`). There is no direct foreign key; the application validates the pair.

### 2.3 Tables and purpose

| Table | Purpose | Phase |
| --- | --- | --- |
| `app_users`, `roles`, `user_role_scopes` | Separate login identity, application role, and scope | MVP |
| `towers` | Physical building; replaces `mess` as the top grouping | MVP |
| `units` | Leased apartment; replaces `rooms` | MVP |
| `leases` | Lease period and expiry warning | MVP |
| `bedrooms` | Sleeping room inside a unit | MVP |
| `beds` | Physical sleeping slot; basis for capacity | MVP |
| `residents` | Employee/intern master data, separate from login | MVP |
| `assignments` | Placement history and transfers | MVP |
| `audit_logs` | Trace of critical changes | MVP |
| `facilities` | Unit/bedroom/bed assets and condition | Phase 2 |
| `maintenance_tickets`, `maintenance_attachments` | Damage reports and evidence | Phase 2 |
| `media_assets` | Cloudinary metadata and lifecycle | Phase 2 |
| `unit_rules` | Occupancy rules with effective dates | Phase 2 |
| `duty_schedules` | Chore and responsibility schedule | Phase 3 |
| `bedroom_leaders` | Room leader appointments | Phase 2 |
| `import_batches`, `import_row_errors` | Previewed import and row errors | Phase 2 |
| `integration_sync_runs`, `integration_conflicts` | HR sync runs and conflict review | Phase 4 |
| `notification_outbox` | Durable in-app/WhatsApp notification queue | Phase 3 |

### 2.4 Conventions for new tables

- `snake_case` names; plural table names; `id` bigint identity unless enumeration is a risk.
- `created_at` and `updated_at` as `timestamptz`, stored UTC.
- Archive with `status = 'archived'` or `archived_at`; never hard-delete records with history.
- `owner_id` on aggregate roots for scoping, even when a role scope also applies.
- Foreign keys explicit about delete behaviour; history tables use `RESTRICT`.
- Money is out of scope for the pilot.

---

## 3. Capacity and occupancy

### 3.1 Definitions

- **Active bed** = `beds.status = 'active'` inside an active bedroom and unit.
- **Active assignment** = `assignments.status = 'active'` and `ended_at IS NULL`.
- **Open assignment** = `assignments.status IN ('scheduled', 'active')` and `ended_at IS NULL`. The uniqueness rules below apply to open assignments, so a bed or resident cannot be reserved twice.
- **Occupancy** = count of active assignments only; `scheduled` assignments do not count as occupied.
- **Unit capacity** = count of active beds across the unit's bedrooms.
- **Bedroom capacity** = count of active beds in that bedroom.

### 3.2 Derived status

Do not store capacity status as the source of truth. Derive it:

```sql
-- Proposal, not a final migration
CREATE VIEW v_bedroom_occupancy AS
SELECT
  b.id AS bedroom_id,
  b.unit_id,
  COALESCE(beds.bed_count, 0) AS bed_count,
  COALESCE(occupied.occupant_count, 0) AS occupant_count
FROM bedrooms b
LEFT JOIN (
  SELECT bedroom_id, COUNT(*) AS bed_count
  FROM beds
  WHERE status = 'active'
  GROUP BY bedroom_id
) AS beds ON beds.bedroom_id = b.id
LEFT JOIN (
  SELECT bed.bedroom_id, COUNT(*) AS occupant_count
  FROM assignments a
  JOIN beds bed ON bed.id = a.bed_id
  WHERE a.status = 'active' AND a.ended_at IS NULL
  GROUP BY bed.bedroom_id
) AS occupied ON occupied.bedroom_id = b.id;

CREATE VIEW v_unit_occupancy AS
SELECT
  u.id AS unit_id,
  u.tower_id,
  COALESCE(SUM(bo.bed_count), 0) AS bed_count,
  COALESCE(SUM(bo.occupant_count), 0) AS occupant_count,
  COALESCE(SUM(bo.bed_count), 0) - COALESCE(SUM(bo.occupant_count), 0) AS available_beds
FROM units u
LEFT JOIN v_bedroom_occupancy bo ON bo.unit_id = u.id
GROUP BY u.id, u.tower_id;
```

Display states:

- `full` when `bed_count > 0` and `available_beds = 0`.
- `available` when `available_beds > 0`.
- `maintenance` when the unit or bedroom is out of service.
- `empty` when no active bed exists.

### 3.3 Key constraints

```sql
-- One open assignment (scheduled or active) per resident
CREATE UNIQUE INDEX uq_open_assignment_per_resident
  ON assignments (resident_id)
  WHERE status IN ('scheduled', 'active') AND ended_at IS NULL;

-- One open assignment (scheduled or active) per bed
CREATE UNIQUE INDEX uq_open_assignment_per_bed
  ON assignments (bed_id)
  WHERE status IN ('scheduled', 'active') AND ended_at IS NULL;

-- Consistent dates
ALTER TABLE assignments
  ADD CONSTRAINT chk_assignment_dates
  CHECK (ended_at IS NULL OR ended_at >= started_at);

ALTER TABLE assignments
  ADD CONSTRAINT chk_assignment_planned_end
  CHECK (planned_end_at IS NULL OR planned_end_at >= started_at);

-- One active leader per bedroom
CREATE UNIQUE INDEX uq_active_leader_per_bedroom
  ON bedroom_leaders (bedroom_id)
  WHERE ended_at IS NULL;
```

**Note:** partial unique indexes are the last line of defence. The application must still lock rows (`SELECT ... FOR UPDATE`) and return `409` with a useful message.

### 3.4 Database-level business rules

1. An assignment may only target an active bed in a unit with an active lease, unless policy says otherwise.
2. Assignments must not overlap for the same resident or bed.
3. A bed, bedroom, or unit with an active assignment cannot be hard-deleted.
4. Deactivating a resident does not delete assignments; assignments must be closed with a reason.
5. Reducing capacity below current occupancy must be rejected.
6. Gender policy is validated in the application and, where practical, by trigger or constraint.
7. Assignment changes, deletions, and role changes are written to `audit_logs`.

---

## 4. Assignment history

### 4.1 Lifecycle

```text
scheduled → active → transferred   (old assignment ends, new one starts)
                   ├→ completed    (ended_at set, end_reason recorded)
                   └→ cancelled    (before start)
```

`expired` is **not** a stored status. An overdue assignment keeps `status = 'active'` and is derived by comparing `planned_end_at` with the current date (BR-09: warning only, no automatic move-out).

Statuses are defined in [03-user-flows.md](03-user-flows.md).

### 4.2 Transaction operations

**Assign:**

1. Lock the target bed (`SELECT ... FOR UPDATE`).
2. Verify bed active, unit active, lease active.
3. Verify resident active and without an open (scheduled or active) assignment.
4. Verify gender/unit policy.
5. Insert the active assignment.
6. Write the audit record.
7. Commit.

**Transfer:**

1. Lock the current assignment and the target bed.
2. Close the old assignment (`ended_at`, `status = 'transferred'`, `end_reason`).
3. Insert the new assignment.
4. Write the audit record with `from_bed_id` and `to_bed_id`.
5. Commit; roll back everything on failure.

**Move-out:**

1. Lock the active assignment.
2. Set `ended_at`, `status = 'completed'`, `end_reason`.
3. Write the audit record.
4. Never delete the assignment.

### 4.3 Dates and timezone

- Business dates (`started_at`, `ended_at`, `planned_end_at`) use `date` in Asia/Jakarta.
- Audit timestamps use `timestamptz` in UTC.
- Same-day moves are allowed; order is determined by `created_at` and the audit log.
- Backdating requires an explicit permission and reason, and must not create a second active assignment.

---

## 5. Indexes

| Table | Proposed index | Reason |
| --- | --- | --- |
| `towers` | `(owner_id)`, `(owner_id, code)` | Owner filter and code lookup |
| `units` | `(tower_id)`, `(owner_id)`, `(owner_id, status)` | Units per tower |
| `bedrooms` | `(unit_id)` | Bedrooms per unit |
| `beds` | `(bedroom_id)`, `(bedroom_id, status)` | Occupancy |
| `leases` | `(unit_id, status)`, `(end_date)` | Lease expiry |
| `residents` | `(owner_id, status)`, `(owner_id, external_id)`, `(owner_id, nik)` | Search and duplicates |
| `assignments` | `(resident_id, ended_at)`, `(bed_id, ended_at)`, `(status, planned_end_at)` | History and expiry |
| `maintenance_tickets` | `(unit_id, status)`, `(status, priority)` | Work queue |
| `media_assets` | `(entity_type, entity_id)`, `(status)` | Lifecycle |
| `audit_logs` | `(entity_type, entity_id)`, `(actor_id, created_at)` | Audit queries |
| `notification_outbox` | `(status, scheduled_at)` | Worker polling |

**Verified current state:** there are no supporting indexes beyond primary keys and unique constraints for the current triggers.

**Rules:** measure with `EXPLAIN (ANALYZE, BUFFERS)` before adding indexes; use keyset pagination for large lists; every query carries an owner or scope predicate.

---

## 6. Backup and recovery

**Verified current state:** the database is hosted on Supabase. Backup retention and PITR depend on the selected plan; there is no documented restore runbook and no scheduled restore test.

**Proposal:**

| Aspect | Proposal | Note |
| --- | --- | --- |
| Full backup | Daily | Stored separately from the database |
| WAL/PITR | If available | Point-in-time recovery |
| Retention | Set by management | Must satisfy audit and privacy needs |
| Restore test | Before go-live and after major changes | Record the result |
| Pre-migration backup | Mandatory | Dump plus checksum |
| Encryption | In transit and at rest | |
| Access | IT only | Least privilege |
| Runbook | Written and rehearsed | Steps, contacts, verification |

**Needs company confirmation:** RPO, RTO, retention, provider, region, and data residency. Do not invent numbers.

---

## 7. Data protection

- **PII:** name, NIK, email, phone, address, birth date, photos.
- Restrict display by permission; log access to sensitive records.
- TLS in transit; encryption at rest according to provider capability.
- The application role must not be `postgres`; separate read and write roles where practical.
- RLS is a second layer, never the only control.
- Do not store PII in logs.
- Retention and deletion policy: **needs company confirmation**.
- Media classification: [10-media-lifecycle.md](10-media-lifecycle.md).

---

## 8. Open questions

1. Does tower → unit → bedroom → bed match the actual sites?
2. How many towers, units, bedrooms, and beds exist?
3. Are there units outside a tower?
4. Does "mess" always mean a unit, or sometimes a building?
5. What is the gender policy for units and bedrooms?
6. Who manages leases, and for how long?
7. Is legacy history reconstructed, or does history start at go-live?
8. What are the RPO/RTO and retention targets?
9. Who may archive or delete records?
10. Will the database stay on Supabase, move to Neon, or run on-premises?
11. How is a bed identified physically (code, room map, bunk position)?
12. Can one resident hold more than one bed for a special reason?

---

## 9. Links

- Product context: [00-product-context.md](00-product-context.md)
- Requirements: [01-prd.md](01-prd.md)
- Flows: [03-user-flows.md](03-user-flows.md)
- Architecture: [04-architecture.md](04-architecture.md)
- Migration and seed: [08-migration-seed.md](08-migration-seed.md)
- API: [06-api-contracts.md](06-api-contracts.md)
- Media: [10-media-lifecycle.md](10-media-lifecycle.md)
- Proposal, business view: [04-model-data.md](../proposal/04-model-data.md)
