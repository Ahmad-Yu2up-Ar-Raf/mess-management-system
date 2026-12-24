# Developer and Agent Context — Floor

**Status:** planning context. **Not approval to implement.**
**Last verified:** 16 December 2026.
**Audience:** developers, architects, and AI agents working on the repository.

---

## 1. What this directory is

`docs/context/` is the canonical English reference for **what the proposed system must do and how it is expected to be built**. It is written so a developer or an agent can plan work without re-reading the entire repository.

It is **not**:

- proof that a feature exists;
- approval to change code, schema, dependencies, or data;
- a substitute for reading the live code when implementing;
- a commitment to dates, vendors, or budgets.

The company-facing proposal lives in [`../proposal/`](../proposal/README.md) and is written in Indonesian. If the two disagree, live code wins for the current state, the proposal wins for business intent, and this directory wins for technical design. Fix whichever document is wrong and note the reason.

---

## 2. Authority order

When sources conflict, use this order:

1. **Live code and schema** — `src/db/schema.ts`, `src/db/relations.ts`, migrations, and runtime behaviour.
2. **These context documents** — for the proposed product and architecture.
3. **The Indonesian proposal** — for business intent, scope, and decisions requested.
4. **`docs/reports/` and `docs/plan/`** — historical evidence and past plans. Never treat them as current instruction.

If code contradicts a context document, **code wins** for the current state. Fix the document and note the reason. If the proposal contradicts a context document, fix the context document.

---

## 3. Status labels

Every material statement must carry one of these labels:

| Label                          | Meaning                                                                          |
| ------------------------------ | -------------------------------------------------------------------------------- |
| **Verified current state**     | Proven by repository files or a read-only audit.                                 |
| **Proposal**                   | Recommended design that is not approved.                                         |
| **Needs company confirmation** | A policy, vendor, cost, legal, or ownership decision the author must not invent. |

An unlabelled number is an illustration, not a commitment.

---

## 4. Document map

| Document                                           | Covers                                                                          | Canonical for                 |
| -------------------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------- |
| [00-product-context.md](00-product-context.md)     | Terminology, verified current state, stakeholders, constraints                  | Vocabulary and baseline facts |
| [01-prd.md](01-prd.md)                             | Goals, requirements, business rules, edge cases, NFRs, MVP, acceptance criteria | Product requirements          |
| [02-roles-permissions.md](02-roles-permissions.md) | Roles, scopes, permission matrix, enforcement                                   | Authorization model           |
| [03-user-flows.md](03-user-flows.md)               | End-to-end flows, state transitions, failure paths                              | Behaviour                     |
| [04-architecture.md](04-architecture.md)           | Current and proposed architecture, auth, state, errors, hosting, security       | System design                 |
| [05-tech-decisions.md](05-tech-decisions.md)       | Proposed stack, alternatives, tradeoffs, unresolved choices                     | Technology decisions          |
| [06-api-contracts.md](06-api-contracts.md)         | Conventions, endpoints, payloads, error format, idempotency                     | API contract                  |
| [07-database.md](07-database.md)                   | Verified schema, proposed ERD, constraints, indexes                             | Data model                    |
| [08-migration-seed.md](08-migration-seed.md)       | Baseline, expand/backfill/contract, seed strategy, rollback                     | Data migration                |
| [09-integrations.md](09-integrations.md)           | Employee API, email notifications, boundaries                                              | External integrations         |
| [10-media-lifecycle.md](10-media-lifecycle.md)     | Upload, access, transforms, orphan handling                                     | Media                         |
| [11-design-system.md](11-design-system.md)         | Airtable tokens, components, accessibility                                      | Visual design                 |
| [12-roadmap.md](12-roadmap.md)                     | Phases, tasks, dependencies, gates, estimates                                   | Delivery plan                 |

---

## 5. Verified baseline in one table

| Area       | Verified current state                                                                                         |
| ---------- | -------------------------------------------------------------------------------------------------------------- |
| Framework  | Next.js `15.5.29` App Router, React `19.3.1`, TypeScript `5`                                                   |
| UI         | Tailwind CSS `4.3.5`, Radix/shadcn components, lucide-react                                                    |
| Data       | Supabase PostgreSQL, Drizzle ORM `0.45.4`, driver `postgres` `3.4.5`                                           |
| Auth       | Supabase Auth (`@supabase/ssr` `0.12.7`)                                                                       |
| Validation | Zod `4.6.7`, `nuqs` `2.10.3`                                                                                   |
| Tables     | `profiles`, `mess`, `rooms`, `employes`                                                                        |
| API        | No public REST API; one auth callback route                                                                    |
| Gaps       | No bedrooms, beds, assignment history, leases, facilities, maintenance, imports, media, audit log, integration |
| Security   | RLS enabled but bypassed by the `postgres` connection role                                                     |

Details and evidence: [00-product-context.md](00-product-context.md).

---

## 6. Rules for agents working in this repository

1. **Read before writing.** Confirm the current state in code; do not assume a proposal exists.
2. **Do not implement from this directory without explicit instruction.** These documents are planning context.
3. **Do not replay migrations `0000` and `0001`.** They create tables that do not exist live.
4. **Do not run `db:seed`, migrations, or write queries without permission.**
5. **Never read, copy, or print credentials.** If a secret is found in Markdown, report its location and redact it; do not reproduce the value.
6. **Keep terminology consistent.** Use tower, unit, bedroom, bed, resident, assignment, lease.
7. **Do not invent company policy, costs, SLAs, dates, or API details.**
8. **Only change what the task asks for.** Preserve uncommitted user work.
9. **Mark proposals as proposals.** A document is not an approval.

---

## 7. Canonical vs superseded

The former Indonesian canonical files (`docs/PRD.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API_CONTRACTS.md`, `DESIGN_SYSTEM.md`, `MEDIA_CLOUDINARY.md`, `ROADMAP_TASKS.md`) and the numbered summaries (`docs/01`–`07`) are now **superseded indexes**. Replacement content lives in this directory and the Indonesian proposal. The stubs remain in place so existing links resolve; git history preserves earlier revisions.

Historical material in `docs/reports/`, `docs/plan/`, and `docs/dump/` is intentionally unchanged.

---

## 8. Maintenance

- Update the **Last verified** date when the baseline changes.
- When code changes the schema, update [07-database.md](07-database.md) first.
- When a proposal becomes approved, change its label and record the approval owner and date.
- When a proposal is rejected, move it to a "Rejected" note rather than deleting the reasoning.
- Keep each fact in one place and link to it; do not copy tables between documents.
