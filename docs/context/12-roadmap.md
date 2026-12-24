# Roadmap

**Status:** proposal. Estimates and dates are indicative, not a commitment.
**Last verified:** 23 December 2026.
**Method source:** [`FINNAL_ROADMAP_METHOD.md`](../../FINNAL_ROADMAP_METHOD.md).

> **Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**
>
> Person-weeks are effort estimates, not price, SLA, or a delivery promise. Dates depend on approval, data availability, and team allocation; they remain open until confirmed.

---

## 1. Priority principles

1. Secure data and access before adding features.
2. Finish the core domain before advanced UI.
3. Do not make a vendor or integration a prerequisite for the limited pilot.
4. Every phase has a testable outcome and a rollback path.
5. Unapproved features stay labeled as proposals.
6. Prefer stabilizing the running app over a rewrite until the data shows otherwise.

---

## 2. Method: Hybrid Stage-Gate with weekly Agile sprints

**Proposal.** The project uses a **Hybrid Stage-Gate** approach with **weekly Agile sprints**:

- Concept, limited-pilot scope, and key decisions are agreed before development starts.
- Development proceeds in weekly sprints during January, with testing during development.
- February covers system testing, user acceptance testing (UAT), and security checks.
- Production deployment happens only after testing, UAT, and a recorded go/no-go approval.
- The concept presentation is for explaining the proposal and requesting approval; a product demo is not required because the system has not been built.

Acceptance-gate wording in this document follows `FINNAL_ROADMAP_METHOD.md`.

---

## 3. Phases

| Phase | Focus | Main outcome | Indicative effort | Depends on |
| --- | --- | --- | --- | --- |
| F0 | Stabilization and baseline | Authorization fixed, data baseline, tested backup, basic audit log | 3–4 pw | Scope approval |
| F1 | Core domain (limited pilot) | Tower, unit, bedroom, bed, resident, assignment, transfer, move-out, occupancy report, minimum roles | 10–14 pw | F0, hierarchy decision, floor-plan data |
| F2 | Operations | Facilities, rules, room leaders, duty schedules, maintenance, media, import | 8–12 pw | F1, operating policies |
| F3 | Experience | Interactive floor plan, drag-and-drop board, resident portal | 4–8 pw | F1, design and accessibility |
| F4 | Communication | Email notifications via Resend (proposed), reminders, analytics | 4–6 pw | F2, vendor and privacy approval |
| F5 | Integration and hosting | Employee sync, hosting evaluation/move, SSO/MFA | 6–10 pw | HR API, hosting decision, IT team |

**Total indicative effort:** 35–54 person-weeks for the full scope. This full scope is **not** the January target.

**Verified current state:** none of F0–F5 is implemented. The running app has only `profiles`, `mess`, `rooms`, and `employes`.

**January scope note:** F0 (3–4 pw) plus F1 (10–14 pw) is very tight for January. To protect the end-of-January staging milestone, January is limited to the agreed priority flow for the limited pilot; interactive floor plan, drag-and-drop board, WhatsApp, HR integration, and media are deferred unless explicitly approved for the pilot.

---

## 4. Phase details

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

### F1 — Core domain, limited pilot (10–14 pw)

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
- Designated pilot users complete acceptance on approved staging data.

**Explicitly excluded from January limited-pilot scope unless separately approved:** imports, floor plan, drag-and-drop board, WhatsApp, HR sync, hosting migration, full resident portal.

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
- Optional Resend email provider integration.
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

## 5. Proposed schedule (indicative, from the method)

All dates are **Proposal** (indicative) and depend on approval, data availability, and team allocation.

| Stage | Indicative time | Activity / output |
| --- | --- | --- |
| 1. Concept and documents | December 2026 | Problem, solution concept, candidate users, features, data overview, roadmap, risks, open questions. **Output:** proposal documents and presentation materials. |
| 2. Concept presentation and approval | 28–30 December 2026 | Explain concept to management/client and ask for a decision to proceed; identify decision owner and data providers. No product demo needed. |
| 3. Kickoff and scope setting | 4–6 January 2027 | After approval: lock pilot features, deferred features, owners, communication, decision schedule. **Output:** agreed pilot scope and initial backlog. |
| 4. Requirements confirmation and technical design | 4–8 January 2027 | Confirm location hierarchy, roles/access, placement rules, available data, app/database approach. Unresolved items are blockers, not assumptions. **Output:** pilot requirements and acceptance criteria. |
| 5. Sprint 0: preparation and foundation | 11–15 January 2027 | Development/staging environment, test plan, live database check, backup/restore plan, baseline and security fixes. **Output:** working foundation. |
| 6. Sprint 1: core data and location | 18–22 January 2027 | Build agreed pilot parts such as tower/unit/bedroom/bed and resident data plus validation; test each part during development. **Output:** first flow testable in development/staging. |
| 7. Sprint 2: placement and history | 25–29 January 2027 | Build next priority flow such as placement, duplicate-placement prevention, transfer or move-out within scope, and basic occupancy report; code review and testing. **Output:** pilot candidate in staging. |
| 8. Staging deploy and test preparation | Around 29 January 2027 | Deploy candidate to staging; prepare test accounts/roles and approved data; draft test scenarios. **Not a production deploy.** |
| 9. System testing and fixes | 1–5 February 2027 | End-to-end tests covering locations, residents, placement, transfer/move-out if in scope, reports, validation, conflicts, error handling. Log bugs, fix, retest. |
| 10. UAT and security check | 8–12 February 2027 | Designated users test work scenarios in staging. Check scoped access, data privacy, backup/restore, rollback plan. **Output:** acceptance or blocker list. |
| 11. Go/no-go decision and production deploy | Around 15–17 February 2027 | Deploy only if UAT is accepted, critical issues are closed, backup is verified, and business and technical owners approve. If not ready, delay and fix in staging. |
| 12. Post-deploy monitoring and closure | 18–26 February 2027 | Monitor issues, confirm data and access, handle pilot bugs, document results, decide whether to continue or adjust. |

### Schedule boundaries

- End of January means the **limited-pilot candidate is complete and available in staging**, not in production.
- **Production deployment happens in February only after system testing, UAT/security, and a recorded go/no-go approval.**
- January scope is the agreed priority limited-pilot scope, not the full F0–F5 roadmap.
- No production database change, seed, or migration without approval and a verified backup; never replay migrations `0000` or `0001`.
- If UAT or go/no-go conditions are not met, the release stays in staging; dates shift accordingly.

---

## 6. Dependencies and gates

```mermaid
flowchart LR
    G0["G0 Concept approval (28-30 Dec)"] --> K["Kickoff and scope (4-6 Jan)"]
    K --> R["Requirements and design (4-8 Jan)"]
    R --> F0["F0 Foundation (Sprint 0, 11-15 Jan)"]
    F0 --> F1["F1 Core domain priority flow (18-29 Jan)"]
    F1 --> S["Staging candidate (~29 Jan)"]
    S --> T["System testing (1-5 Feb)"]
    T --> U["UAT and security (8-12 Feb)"]
    U --> G{"Go/no-go (15-17 Feb)"}
    G -->|accepted| P["Production deploy + monitoring (18-26 Feb)"]
    G -->|not ready| S
    F1 -.->|after limited-pilot evaluation| F2["F2-F5 later phases (separate approval)"]
```

Rules:

- F0 cannot start without approval of direction, scope, hierarchy, and roles.
- F1 cannot start without a decided hierarchy, role/access model, and available floor-plan/resident data.
- F2–F5 are planned after the limited pilot is evaluated; they are not prerequisites for the January limited-pilot candidate.
- Hosting migration must not overlap with the limited-pilot cutover.

### Approval gates

| Gate | Indicative timing | What must be approved or confirmed | If not met |
| --- | --- | --- | --- |
| G0 | 28–30 December 2026 | Direction, limited-pilot scope, hierarchy and roles, decision owner, data providers | Work does not start |
| G1 | 4–6 January 2027 | Locked pilot scope, deferred features, backlog, communication and decision schedule | Kickoff cannot complete |
| G2 | 4–8 January 2027 | Requirements, data availability, technical approach; blockers recorded | Requirements not ready; schedule shifts |
| G3 | Around 29 January 2027 | Pilot candidate in staging, test readiness, staging accounts/data | Do not begin UAT; fix in staging |
| G4 | 8–17 February 2027 | UAT acceptance, security/backup/rollback checks, go/no-go decision | Stay in staging; delay production deploy |
| G5 | 18–26 February 2027 | Pilot results, monitoring issues, closure decision | Decide to continue, adjust, or stop |

---

## 7. Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Slow decisions | Work stalls | Name a decision owner and deadlines |
| Incomplete floor-plan/data | Migration or pilot delayed | Survey units; mark unclear data for review |
| Scope creep | Target missed | Lock the limited-pilot list; defer extras |
| Team split across projects | Capacity drops | Protect allocation |
| Migration failure | Data loss | Backup, staging rehearsal, rollback plan |
| Late acceptance testing | Launch delayed | Schedule UAT and test data prep from week 1 |
| Vendor not approved | Feature delayed | Keep integrations out of the limited pilot |
| Permission model changed late | Rework | Approve roles and scopes before F1 |
| Credential exposure | Security incident | Rotate, review logs, restrict access |
| January effort too tight | Staging milestone slips | Limit January scope to priority flows; do not promise full F0–F5 |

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

Before feature development:

1. Approve or reject the direction and the limited-pilot scope at the concept presentation (28–30 December 2026).
2. Confirm hierarchy, minimum roles, scope model, gender and stay-duration policies.
3. Name the decision owner and data providers.
4. Provide floor-plan and resident data for the agreed pilot area.
5. Hold kickoff and lock scope/backlog (4–6 January 2027).
6. Confirm requirements, available data, and technical approach (4–8 January 2027), recording unresolved items as blockers.
7. Confirm pilot hosting and infrastructure owner.
8. Rotate any credential that was ever exposed.
9. Baseline the live schema and test a restore in staging before any production change.

---

## 10. Open decisions

1. Keep Next.js or move to React/Vite SPA on Cloudflare Workers + Better Auth + Neon?
2. Auth provider and session strategy.
3. Hosting model, owner, and region (Cloudflare Workers preferred, not Pages).
4. Database provider and data residency (Neon vs Supabase vs on-premises).
5. Media provider, budget, and retention (Cloudinary).
6. Email provider (Resend) and budget; domain verification and quota limits.
7. Whether residents get accounts.
8. SSO/MFA requirement.
9. RPO/RTO and retention.
10. Pilot acceptance owner, acceptance criteria, and final target dates.

These remain **Needs company confirmation**; see [`docs/proposal/08-pertanyaan-konfirmasi.md`](../proposal/08-pertanyaan-konfirmasi.md).

---

## 11. Links

- Business roadmap: [06-roadmap-dan-estimasi.md](../proposal/06-roadmap-dan-estimasi.md)
- Roadmap method: [FINNAL_ROADMAP_METHOD.md](../../FINNAL_ROADMAP_METHOD.md)
- Product context: [00-product-context.md](00-product-context.md)
- Requirements: [01-prd.md](01-prd.md)
- Roles: [02-roles-permissions.md](02-roles-permissions.md)
- Architecture: [04-architecture.md](04-architecture.md)
- Migration: [08-migration-seed.md](08-migration-seed.md)
- API: [06-api-contracts.md](06-api-contracts.md)
- Design: [11-design-system.md](11-design-system.md)
