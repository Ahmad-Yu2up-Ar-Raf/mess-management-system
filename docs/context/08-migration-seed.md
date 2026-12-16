# Migration and Seed

**Status:** proposal. No migration in this document has been written or applied.
**Last verified:** 16 December 2026.

> **Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**
>
> **Do not run** `db:seed`, migrations, or any write against production without explicit approval and a verified backup.

---

## 1. Principles

1. **Never replay `0000`/`0001`.** They create objects that do not exist in the live database.
2. **Baseline from live, not from history.** Capture the real schema first.
3. **Expand → backfill → verify → contract.** Add new structures, fill them, prove them, then remove old ones.
4. **No history loss.** Legacy rows stay available until acceptance.
5. **Rehearse on a copy.** Staging runs the full migration and rollback before production.
6. **Idempotent steps.** Re-running a step must not duplicate data or fail halfway.
7. **One writer at a time.** Freeze writes or use a compatibility window during cutover.

---

## 2. Verified baseline

| Item | State |
| --- | --- |
| Live tables | `profiles`, `mess`, `rooms`, `employes` |
| `0000` / `0001` | Create `beds` and `employes.bed` that are absent from live; **do not replay** |
| `0002` | Idempotent; fixes mess capacity status |
| Drizzle journal | No entry that can serve as a live baseline |
| `package.json` scripts | `db:indexes`, `db:seed`, `test:room-eligibility`; no `db:generate` or `db:migrate` |
| Backup | Provider-managed; retention and PITR depend on the Supabase plan (**needs confirmation**) |
| Restore runbook | Not documented in the repository |

**Rule:** the next migration is a new baseline that reflects live. Treat `0000`–`0002` as historical artifacts.

---

## 3. Target sequence

### Phase 0 — Baseline and safety net

1. Take a schema-only dump and a full logical backup of live.
2. Record row counts for `profiles`, `mess`, `rooms`, `employes`.
3. Create `0003_baseline.sql` that matches live exactly (tables, enums, constraints, triggers, policies, indexes).
4. Mark `0000`/`0001` as historical in migration notes; never include them in the new chain.
5. Restore the backup into staging and verify counts and triggers.
6. Record the baseline commit and checksum.

**Exit criteria:** staging matches live; the baseline applies cleanly to an empty database and to a live copy.

### Phase 1 — Expand

Create the new tables without touching legacy tables:

- `app_users`, `roles`, `user_role_scopes`
- `towers`, `units`, `leases`, `bedrooms`, `beds`
- `residents`, `assignments`, `audit_logs`
- supporting tables for the approved phase (facilities, maintenance, media, rules, imports)

Add nullable legacy keys to new tables for traceability:

- `towers.legacy_mess_id`
- `units.legacy_room_id`
- `residents.legacy_employee_id`
- `assignments.legacy_employee_id` (optional, for initial placement)

Create compatibility views for the old application if it must keep reading during the transition. Design each view against the final column list; do not copy the old table definition blindly. A view is a projection, not a second source of truth, and it must be removed in Phase 4.

At minimum, the view layer must preserve the old identifiers (`mess.id`, `rooms.id`, `employes.id`) so existing links and exports keep working during the transition.

**Exit criteria:** new tables exist, legacy tables unchanged, old application still works.

### Phase 2 — Backfill

| Legacy | Target | Rule |
| --- | --- | --- |
| `mess` | `towers` | Only if the row represents a building; otherwise it may be a unit — **needs confirmation** |
| `rooms` | `units` | One row per leased apartment; carry `mees_id` as `legacy_mess_id` |
| `employes` | `residents` | Preserve name, NIK, contact, gender, job role, status, dates |
| `employes.roomId` | `assignments` | Only after bedrooms and beds exist; otherwise mark `needs_review` |
| `rooms.capacity` | derived capacity | Do not create beds from a capacity number; use the confirmed floor plan |
| `profiles` | `app_users` | Login identity stays separate from resident data |

Backfill order:

1. `app_users` and `roles` from `profiles` plus the approved role mapping.
2. `towers` from `mess`, with a decision recorded per row.
3. `units` from `rooms`, preserving `legacy_room_id`.
4. `residents` from `employes`, preserving `legacy_employee_id`.
5. `bedrooms` and `beds` from the confirmed room map.
6. `leases` from contract data, if available.
7. `assignments` from `employes.roomId` only where a bed is known.
8. `audit_logs` entry recording the migration actor and batch.

**Data quality checks before commit:**

```sql
-- Row-count parity
SELECT 'mess' AS source, count(*) FROM mess
UNION ALL SELECT 'rooms', count(*) FROM rooms
UNION ALL SELECT 'employes', count(*) FROM employes;

-- Every legacy row mapped once
SELECT count(*) FROM employes e
LEFT JOIN residents r ON r.legacy_employee_id = e.id
WHERE r.id IS NULL;

-- No duplicate active assignment per resident
SELECT resident_id, count(*) FROM assignments
WHERE status = 'active' AND ended_at IS NULL
GROUP BY resident_id HAVING count(*) > 1;

-- No duplicate active assignment per bed
SELECT bed_id, count(*) FROM assignments
WHERE status = 'active' AND ended_at IS NULL
GROUP BY bed_id HAVING count(*) > 1;

-- Assignment targets an active bed
SELECT a.id FROM assignments a
JOIN beds b ON b.id = a.bed_id
WHERE a.status = 'active' AND b.status <> 'active';

-- Residents without a placement decision
SELECT id, full_name FROM residents
WHERE legacy_employee_id IS NOT NULL
  AND id NOT IN (SELECT resident_id FROM assignments);
```

**Exit criteria:** counts reconcile; every unmapped row has an explicit `needs_review` reason; no duplicate active assignment.

### Phase 3 — Compatibility and cutover

1. New application writes to new tables.
2. Old application becomes read-only, or both run behind a flag with one writer.
3. Run both read paths on a sample and compare results.
4. Freeze writes for the final delta, or use a short dual-write window with reconciliation.
5. Switch reads, then writes; keep legacy tables for a defined stability window.
6. Record acceptance sign-off.

### Phase 4 — Contract

Only after the stability window and a fresh backup:

1. Drop compatibility views.
2. Drop legacy columns and tables, or move them to an archive schema.
3. Remove legacy mapping columns from new tables.
4. Update `schema.ts`, relations, docs, and seed scripts.
5. Re-run verification queries and a restore test.

**Needs company confirmation:** stability window length and who signs off on dropping legacy data.

---

## 4. Rollback

| Stage | Rollback |
| --- | --- |
| Phase 0 | Discard the baseline branch; no live change |
| Phase 1 | Drop new tables and views; legacy untouched |
| Phase 2 | Truncate new tables and re-run from the backup; legacy untouched |
| Phase 3 | Switch the application back to legacy reads; keep new tables for diagnosis |
| Phase 4 | Restore from the pre-contract backup; contract is one-way without it |

Rules:

- Take a backup immediately before Phase 2 and Phase 4.
- Keep migration scripts forward-only and idempotent; write a separate, reviewed rollback script for destructive steps.
- Never rely on “undo” in production without a tested restore.
- Record the exact backup identifier in the change ticket.

---

## 5. Seed policy

### 5.1 Current seed (verified)

`npm run db:seed` runs `src/db/seed.ts`:

- Requires `DATABASE_URL` and an existing profile with a hard-coded owner UUID; it throws if the profile is missing.
- Upserts five `Floor ` messes, five rooms per mess, and eight employees per room (200 employees) for that owner.
- Uses `onConflictDoUpdate`; re-running is intended to converge, not duplicate.
- Reports totals, occupancy per room, and capacity status.

**This is a write.** Do not run it against production. It assumes a known owner profile and demo data.

### 5.2 Proposed seed rules

1. Seed only local and staging; production starts empty or from a controlled import.
2. Use deterministic identifiers so tests can assert exact counts.
3. Keep demo data clearly prefixed and scoped to a demo owner.
4. Never seed real personal data; generate synthetic names, NIKs, and phone numbers.
5. Separate reference data (roles, permissions) from demo data.
6. Make the seed idempotent and safe to re-run.
7. Fail loudly if the target environment is production.

**Proposal:** add `SEED_ENV` or an explicit confirmation flag before any destructive seed step. Do not add it until implementation is approved.

---

## 6. Cutover checklist

- [ ] Backup verified by restore, not just by exit code.
- [ ] Row counts and checksums recorded.
- [ ] New schema applied to staging and production.
- [ ] Backfill completed and reconciled.
- [ ] Duplicate-active-assignment checks return zero rows.
- [ ] Every legacy resident has a placement or a `needs_review` reason.
- [ ] Old application read-only or stopped.
- [ ] New application smoke-tested on real scopes.
- [ ] Audit log records the migration actor.
- [ ] Rollback command and owner documented.
- [ ] Acceptance sign-off recorded.
- [ ] Legacy tables retained for the agreed window.

---

## 7. Open questions

1. Does each `mess` row map to a tower or to a unit?
2. Where does the bedroom/bed floor plan come from, and who confirms it?
3. Is legacy stay history reconstructed, or does history start at go-live?
4. Does an empty `employes.roomId` mean “not placed” or “data lost”?
5. Are there residents occupying units without a formal record?
6. Are there leased units that are currently unused?
7. How long are legacy tables retained after cutover?
8. Who approves the production migration window?
9. What are the RPO/RTO and backup retention targets?
10. Will the target database remain on Supabase, move to Neon, or run on-premises?

---

## 8. Links

- Database model: [07-database.md](07-database.md)
- Architecture and rollout: [04-architecture.md](04-architecture.md)
- API: [06-api-contracts.md](06-api-contracts.md)
- Roadmap: [12-roadmap.md](12-roadmap.md)
- Business view: [04-model-data.md](../proposal/04-model-data.md)
- Business roadmap: [06-roadmap-dan-estimasi.md](../proposal/06-roadmap-dan-estimasi.md)
