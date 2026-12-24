# Product Context and Terminology

**Status:** planning context. Not approval to implement.
**Last verified:** 16 December 2026.

> **Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**

---

## 1. Product in one paragraph

Floor is a web application for PT Four Best Synergy that manages employee and intern accommodation. **Verified current state:** it records `mess`, `rooms`, and `employes`, with one unit per employee and no history. **Proposal:** extend it into an accommodation management system built on a clear hierarchy — tower → unit → bedroom → bed → resident — with assignment history, scheduled move-in/move-out/transfer, facilities, room leaders, duty schedules, spreadsheet import, an interactive reusable floor plan, drag-and-drop assignment, photo galleries, maintenance tracking, reports, audit, and optional email notifications via Resend (proposed).

**Company status:** the project is a proposal. It has not been approved, budgeted, or scheduled by the company. The claim that the company currently lacks a unified accommodation system is **user-provided and unverified**; do not present it as an audited fact.

**Naming:** the project and repository are known as **DormFlow**; the running application is configured with the name **Floor** (`src/config/index.ts`). "Floor" is the working name in this documentation. The final product name is **Needs company confirmation**.

---

## 2. Domain glossary

Use these terms in new documents and UI copy. The Indonesian equivalents are for the proposal.

| Term | Indonesian | Definition | Do not confuse with |
| --- | --- | --- | --- |
| Tower | Tower/Gedung | Building or block that contains units | `mess` (legacy table; roughly building level) |
| Owner | Pemilik data | Login profile (`profiles`) that currently owns `mess`, `rooms`, and `employes` rows via `user_id` | A resident, lease holder, or building owner |
| Unit | Unit sewaan | Apartment unit leased by the company | Bedroom; legacy `rooms` table |
| Lease | Masa sewa | Period for which the company leases a unit | A resident's stay |
| Bedroom | Kamar tidur | Sleeping room inside a unit | Unit |
| Bed | Tempat tidur | Physical sleeping slot, including bunk positions | Bedroom |
| Resident | Penghuni | Employee, contract worker, or intern placed in accommodation | Login account |
| Assignment | Penempatan | Historical relationship between a resident and a bed | `employes.roomId` |
| Room leader | Pimpinan kamar | Resident appointed to lead a bedroom | Application role |
| Facility | Fasilitas | Asset or amenity attached to a unit, bedroom, or bed | Maintenance ticket |
| Maintenance ticket | Tiket maintenance | Reported defect with status and resolution | Facility record |
| Scope | Wilayah kerja | Tower/unit boundary that limits an admin's access | Global role |
| Application role | Peran aplikasi | Permission set in the application (e.g. Super Admin) | `profiles.role` (job role) |

**Writing rule:** use "unit" for the leased apartment, "bedroom" for the sleeping room, and "bed" for the sleeping slot. Use "mess" and "room" only when referring to legacy table names or old UI labels.

**Known trap:** `rooms` is not a bedroom; it is the leased unit. `mess` is roughly a building. `profiles.role` is a job role, not an authorization role.

---

## 3. Verified current state

### 3.1 Stack

| Layer | Technology | Evidence |
| --- | --- | --- |
| Framework | Next.js `15.5.29` App Router, Turbopack in dev | `package.json` |
| UI | React `19.3.1`, Tailwind CSS `4.3.5`, Radix/shadcn, lucide-react | `package.json` |
| Language | TypeScript `5` | `package.json` |
| Database | Supabase PostgreSQL | `package.json`, `src/db/schema.ts`, `src/db/index.ts` |
| ORM | Drizzle ORM `0.45.4`, Drizzle Kit `0.31.11`, driver `postgres` `3.4.5` | `package.json` |
| Auth | Supabase Auth, `@supabase/ssr` `0.12.7`, `@supabase/supabase-js` `2.120.0` | `package.json` |
| Validation | Zod `4.6.7`, `nuqs` `2.10.3` | `package.json` |
| Tables and charts | TanStack Table `8.21.3`, Recharts `3.11.3`, dnd-kit, ExcelJS `4.4.0` | `package.json` |
| Backend pattern | Server Components + Server Actions; no public REST API | route tree |

### 3.2 Data model

**Verified current state:** four tables.

- `profiles` — login profile; `id` equals `auth.users.id`; `role` is a job role.
- `mess` — building-level grouping; `user_id` owns the row; `name` unique globally.
- `rooms` — leased unit; `mees_id` (misspelled) references `mess.id`; `capacity` defaults to `6`.
- `employes` — resident master data; `"roomId"` references `rooms.id` with `ON DELETE SET NULL`.

Enums: `status` (`active`, `not-active`), `capacity` (`full`, `available`), `gender` (`male`, `female`), `mess_type` (`male`, `female`, `mixture`), `role` (job roles), `bussines_do`.

**Verified gaps:** no bedrooms, beds, leases, assignment history, move-in/out dates, facilities, rules, room leaders, duty schedules, maintenance, media, import batches, audit log, or integration tables.

### 3.3 Capacity behaviour

**Verified current state:** database triggers recompute `status_capacity`.

- Room status becomes `full` when the count of employees in the room reaches `rooms.capacity`.
- Mess status becomes `full` when all its rooms are full (after migration `0002`).
- The room counter includes employees regardless of `status`, so inactive employees still count.
- Status is stored, so it can drift if data changes outside the trigger.

### 3.4 Routes

**Verified current state:**

- `/sign-in`, `/sign-up`, `/getting_started`
- `/dashboard`
- `/dashboard/mess`, `/dashboard/mess/[id]`, `/dashboard/mess/[id]/rooms`, `/dashboard/mess/[id]/employe`
- `/dashboard/rooms`, `/dashboard/rooms/[id]`, `/dashboard/rooms/[id]/employe`
- `/dashboard/employe`
- `/dashboard/analytics`
- `/api/auth/callback`

**Reported defect (read-only audit):** the sidebar contains a link to `/dashboard/inventory`, which has no route.

### 3.5 Security and authorization

**Verified current state:**

- RLS is enabled on `profiles`, `mess`, `rooms`, and `employes`.
- Policies use `auth.uid()` against `user_id` (or `id` for profiles).
- Two permissive INSERT policies exist on `mess`, `rooms`, and `employes`; because permissive policies are OR-ed, the `user_id` restriction is ineffective for inserts.
- The Drizzle connection uses the `postgres` role, which **bypasses RLS**. Authorization therefore depends entirely on application code.
- Some legacy actions used `user!.id` without a null check and did not consistently scope writes by `user_id`.

### 3.6 Migrations

**Verified current state:**

- `0000` and `0001` create `beds` and `employes.bed`, which do not exist in the live database.
- `schema.ts` does not contain `beds`; runtime matches live, but migration history does not.
- `0002` is idempotent and fixes the mess capacity rule.
- There is no Drizzle journal that can serve as a live baseline.

**Rule:** never replay `0000`/`0001`. Create a new baseline from the live schema.

---

## 4. Stakeholders

| Stakeholder | Primary need |
| --- | --- |
| Management | Occupancy, capacity, cost basis, policy decisions |
| HRD / People Operations | Employee data, employment status, stay duration |
| Accommodation admin | Towers, units, residents, assignments |
| Facilities staff | Maintenance, facilities, unit condition |
| Room leader | Duty schedules and condition reports |
| Employee / intern | Own accommodation, rules, schedule |
| IT | Hosting, security, integration, backup |
| Integration service | Read/write limited employee fields; no assignments |

---

## 5. Constraints

**Verified current state:**

- No automated test suite for critical flows.
- No public API contract.
- No backup runbook or structured observability.
- Migration history is drifted.
- The application is live; data loss is unacceptable.

**Proposal:**

- Keep the existing application usable during migration.
- Preserve historical data; archive rather than delete.
- Enforce authorization in the application and add RLS as a second layer.
- Keep the data model portable across hosting options.

---

## 6. Assumptions that must be confirmed

Do not build on these as if approved:

1. A unit generally has at most two bedrooms.
2. A bedroom holds at most four residents.
3. Beds may be bunked.
4. All units are inside a tower.
5. A unit is leased for a defined period.
6. One resident has exactly one active assignment.
7. A resident may exist without a login account.
8. A room leader is a resident of that bedroom.

**Needs company confirmation:** gender policy, maximum stay, extension rules, whether residents get logins, how room leaders are chosen, whether legacy data is reconstructed, employee API availability, email via Resend use, hosting, RPO/RTO, retention, and budget.

---

## 7. Open decisions index

| ID | Decision | Owner | Blocks |
| --- | --- | --- | --- |
| D-01 | Hierarchy and floor plans | Management + operations | Schema, migration, UI |
| D-02 | Gender and stay policy | Management | Assignment rules |
| D-03 | Application roles and scopes | Management | Authorization, UI |
| D-04 | Resident logins | Management + IT | Portal, notifications |
| D-05 | Legacy data reconstruction | Management + HRD | Migration |
| D-06 | Employee API availability | HR/IT | Integration |
| D-07 | Hosting model and owner | IT + management | Deployment, backup |
| D-08 | Email provider (Resend) and budget | Management | Notifications |
| D-09 | RPO/RTO and retention | Management + IT | Backup, privacy |
| D-10 | Pilot scope and target date | Management | Roadmap |

The detailed question lists live in [01-prd.md](01-prd.md) and [12-roadmap.md](12-roadmap.md).

---

## 8. Links

- Requirements: [01-prd.md](01-prd.md)
- Roles: [02-roles-permissions.md](02-roles-permissions.md)
- Database: [07-database.md](07-database.md)
- Design: [11-design-system.md](11-design-system.md)
- Indonesian proposal: [`../proposal/01-ringkasan-eksekutif.md`](../proposal/01-ringkasan-eksekutif.md)
