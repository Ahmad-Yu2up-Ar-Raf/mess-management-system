# Roadmap

**Status:** proposal. Estimates are indicative, not a commitment.
**Last verified:** 16 December 2026.

> **Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**
>
> Person-weeks are effort estimates, not price, SLA, or a delivery promise. Dates depend on decisions that are still open.

---

## 1. Priority principles

1. Secure data and access before adding features.
2. Finish the core domain before advanced UI.
3. Do not make a vendor or integration a pilot prerequisite.
4. Every phase has a testable outcome and a rollback path.
5. Unapproved features stay labeled as proposals.
6. Prefer stabilizing the running app over a rewrite until the data shows otherwise.

---

## 2. Phases

| Phase | Focus | Main outcome | Indicative effort | Depends on |
| --- | --- | --- | --- | --- |
| F0 | Stabilization and baseline | Authorization fixed, data baseline, tested backup, basic audit log | 3–4 pw | Scope approval |
| F1 | Core domain (pilot) | Tower, unit, bedroom, bed, resident, assignment, transfer, move-out, occupancy report, minimum roles | 10–14 pw | F0, hierarchy decision, floor-plan data |
| F2 | Operations | Facilities, rules, room leaders, duty schedules, maintenance, media, import | 8–12 pw | F1, operating policies |
| F3 | Experience | Interactive floor plan, drag-and-drop board, resident portal | 4–8 pw | F1, design and accessibility |
| F4 | Communication | WhatsApp notifications, reminders, analytics | 4–6 pw | F2, vendor and privacy approval |
| F5 | Integration and hosting | Employee sync, hosting evaluation/move, SSO/MFA | 6–10 pw | HR API, hosting decision, IT team |

**Total indicative effort:** 35–54 person-weeks for the full scope. With two full-time developers, roughly 18–27 effective working weeks, excluding approvals and user acceptance testing.

**Verified current state:** none of F0–F5 is implemented. The running app has only `profiles`, `mess`, `rooms`, and `employes`.

---

## 3. Phase details

### F0 — Stabilization and baseline (3–4 pw)

Workstreams:

1. **Authorization:** scope every query and action by owner/unit; remove reliance on the `postgres` role; close permissive INSERT policies; add permission checks.
2. **Baseline:** capture the live schema; write `0003_baseline.sql`; never replay `0000`/`0001`.
3. **Backup and restore:** verify a restore into staging; document the runbook.
4. **Audit:** add `audit_logs` and record critical writes.
5. **Hygiene:** remove the dead `/dashboard/inventory` link or implement it; fix cache tag usage; add a minimal smoke test.

Exit criteria:

- An unauthorized user cannot read or write another owner's data, proven by test.
- A staging restore succeeds and is recorded.
- The baseline applies cleanly and matches live.
- Audit rows are written for create/update/delete of core records.

**Does not include:** accommodation domain tables, UI redesign, integrations.

### F1 — Core domain, pilot (10–14 pw)

Workstreams:

1. **Schema:** `app_users`, `roles`, `user_role_scopes`, `towers`, `units`, `leases`, `bedrooms`, `beds`, `residents`, `assignments`, `audit_logs`.
2. **Backfill:** map `mess`, `rooms`, `employes`; mark unknown placements `needs_review`.
3. **Assignment service:** assign, transfer, move-out, extend; row locks; partial unique indexes; conflict codes.
4. **Capacity:** derived occupancy views; no stored `status_capacity`.
5. **UI:** tower/unit/bedroom/bed CRUD, resident list and detail, assignment dialogs, occupancy report.
6. **Roles:** Super Admin, Operations Admin, Auditor (minimum); scoped area/unit admin if confirmed.
7. **Validation:** Zod schemas shared where practical; server-authoritative.
8. **Tests:** assignment invariants, duplicate prevention, scope isolation, one end-to-end flow.

Exit criteria:

- A resident can be assigned, transferred, and moved out with full history.
- A second active assignment for the same resident or bed is rejected with `409`.
- Occupancy counts match the database.
- An out-of-scope user receives `404`/`403`, not data.
- Pilot users complete acceptance on real data.

**Explicitly excluded:** imports, floor plan, drag-and-drop, WhatsApp, HR sync, hosting move, full resident portal.

### F2 — Operations (8–12 pw)

- Facilities per unit/bedroom/bed, condition tracking.
- Unit rules with effective dates.
- Room leader appointment and history.
- Duty schedules.
- Maintenance tickets, transitions, attachments.
- Media upload and lifecycle.
- CSV/XLSX import with preview, validation, and error download.

Exit criteria:

- A maintenance ticket can be opened, assigned, resolved, and closed with photos.
- Import commits valid rows only and reports invalid ones.
- Rules and facilities display on the unit detail page.
- Media deletion follows the grace period and audit.

### F3 — Experience (4–8 pw)

- Interactive SVG floor plan with zoom/pan.
- Drag-and-drop assignment board with confirmation and keyboard alternative.
- Resident portal for own room, rules, schedule, and problem reporting.

Exit criteria:

- Every drag-and-drop action has a keyboard-accessible equivalent.
- The floor plan is usable on a tablet and does not rely on color alone.
- A resident sees only their own data.

### F4 — Communication (4–6 pw)

- Notification outbox and worker.
- Assignment, move-in, move-out, and lease-expiry reminders.
- Optional WhatsApp provider integration.
- Analytics for occupancy trends and upcoming exits.

Exit criteria:

- Notifications survive provider failure and retry.
- Opt-out is honored.
- Message templates contain no unnecessary personal data.

### F5 — Integration and hosting (6–10 pw)

- HR employee sync with conflict queue.
- Hosting evaluation and, if approved, migration.
- SSO/MFA if required.
- Operational runbooks and monitoring.

Exit criteria:

- Sync is idempotent and leaves assignments untouched.
- Conflicts require human resolution.
- Hosting migration has a tested rollback.
- Monitoring and alerts are live.

---

## 4. Dependencies

```mermaid
flowchart LR
    G0["G0 scope, hierarchy, roles"] --> F0["F0 stabilize + baseline"]
    F0 --> F1["F1 core domain pilot"]
    F1 --> F2["F2 operations"]
    F1 --> F3["F3 experience"]
    F2 --> F4["F4 communication"]
    F1 --> F5["F5 integration + hosting"]
    F5 --> G5["G5 continue or stop"]
    F4 --> G5
    F3 --> G5
```

Rules:

- F0 cannot start without G0.
- F1 cannot start without an approved hierarchy and a floor-plan source.
- F2, F3, and F5 can run in parallel once F1 is stable, but not with the same two people at full speed.
- F4 depends on F2 because reminders reference operational data.
- Hosting migration must not overlap with the pilot cutover.

---

## 5. Schedule feasibility

**User-provided target (not approved):** development starts 21 December 2026 and finishes at the end of January 2027.

Arithmetic:

- 21 December 2026 → end of January 2027 ≈ **6 weeks**.
- Two full-time developers ≈ **12 person-weeks**.
- That capacity covers **F0 plus part of F1**.

### Scenario A — limited pilot by end of January

Possible only if all of these hold:

1. Hierarchy, roles, and gender policy are approved by **19 December 2026**.
2. Floor-plan and resident data arrive in week 1.
3. One product owner can decide within 1–2 days.
4. No hosting migration during the pilot.
5. Acceptance testing with real data starts in week 5.
6. The team is not pulled onto other work.

If any condition fails, the end-of-January target is not realistic.

### Scenario B — staged MVP (recommended)

| Milestone | Content | Indicative timing |
| --- | --- | --- |
| M0 | F0 complete, baseline and restore tested | End of January 2027 |
| M1 | F1 pilot complete and accepted | End of February 2027 |
| M2 | F2 operations | End of April 2027 |
| M3 | F3 experience | End of May 2027 |
| M4 | F4/F5 communication and integration | End of June–July 2027 |

These dates are illustrations based on assumptions, not commitments.

### Recommendation

Commit to the limited end-of-January pilot only if the Scenario A conditions are met. Otherwise commit to **M0 at the end of January** and **the pilot at the end of February**. Do not promise the full feature set by the end of January.

---

## 6. Approval gates

| Gate | When | What must be approved | If not approved |
| --- | --- | --- | --- |
| G0 | Before 21 December 2026 | Pilot scope, hierarchy, roles, success measures, decision owner | Development does not start |
| G1 | Week 1 | Floor-plan and resident data, personal-data basis | Pilot scope reduced |
| G2 | Weeks 2–3 | Schema and migration rehearsal in staging, backup/restore test | Migration postponed |
| G3 | Weeks 4–5 | User acceptance result and security review | Pilot not launched |
| G4 | End of January 2027 | Pilot launch and rollback plan | Stay in staging |
| G5 | After pilot | Continue to F2 or stop | Project stops or changes |

---

## 7. Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Slow decisions | Work stalls | Name a decision owner and deadlines |
| Incomplete floor-plan data | Migration delayed | Survey units; mark unclear data |
| Scope creep | Target missed | Lock the pilot list |
| Team split across projects | Capacity drops | Protect allocation |
| Migration failure | Data loss | Backup, staging, rollback |
| Late acceptance testing | Launch delayed | Schedule it from week 1 |
| Vendor not approved | Feature delayed | Keep it out of the pilot |
| Permission model changed late | Rework | Approve roles and scopes before F1 |
| Credential exposure | Security incident | Rotate, review logs, restrict access |

---

## 8. Definition of done

For every phase:

- Code, migrations, and documentation agree.
- Validation exists on the server and client.
- Critical actions are audited.
- Main-flow tests pass.
- Accessibility is checked.
- No cross-owner or cross-scope data leak.
- Backup before migration and a restore test are recorded.
- User documentation is updated.
- A rollback plan exists.
- Operational users accept the result.

---

## 9. Immediate next steps

Before writing feature code:

1. Approve or reject the hierarchy and the pilot scope.
2. Confirm the minimum role set and scope model.
3. Confirm the gender and stay-duration policies.
4. Decide whether legacy history is reconstructed.
5. Provide floor-plan and resident data.
6. Confirm the pilot hosting and infrastructure owner.
7. Rotate any credential that was ever exposed.
8. Baseline the live schema and test a restore.

---

## 10. Open decisions

1. Keep Next.js or move to React/Vite + Laravel?
2. Auth provider and session strategy.
3. Hosting model, owner, and region.
4. Database provider and data residency.
5. Media provider, budget, and retention.
6. WhatsApp provider and budget.
7. Whether residents get accounts.
8. SSO/MFA requirement.
9. RPO/RTO and retention.
10. Pilot acceptance owner and date.

---

## 11. Links

- Business roadmap: [06-roadmap-dan-estimasi.md](../proposal/06-roadmap-dan-estimasi.md)
- Requirements: [01-prd.md](01-prd.md)
- Roles: [02-roles-permissions.md](02-roles-permissions.md)
- Architecture: [04-architecture.md](04-architecture.md)
- Migration: [08-migration-seed.md](08-migration-seed.md)
- API: [06-api-contracts.md](06-api-contracts.md)
- Design: [11-design-system.md](11-design-system.md)
