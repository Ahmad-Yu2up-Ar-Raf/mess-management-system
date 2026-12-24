# AGENTS.md — Floor Repository Guide

This guide applies to agents and contributors in this repository. Read it before changing code, documentation, or data.

---

## 1. What this repository is

Floor is the **running** mess, room, and employee/intern management application for PT Four Best Synergy, built with Next.js, Supabase, and Drizzle ORM. The repository and proposal are also called **DormFlow**; "Floor" is the configured app name (`src/config/index.ts`) and working name in documents. The final product name **needs company confirmation**.

Extending it into a fuller accommodation management system (tower → unit → bedroom → bed, assignment history, maintenance, integrations) is a **proposal** in `docs/` and is **not approved**.

**Current phase:** documentation and analysis. Do not change code, configuration, dependencies, schema, or data without explicit instruction.

**A proposal is not approval.** Do not implement from `docs/proposal/` or `docs/context/` unless the user explicitly asks for implementation.

---

## 2. Discovery before any change

1. Read this file, `docs/README.md`, and the canonical document for the topic.
2. Confirm every current-state claim against live code and schema — do not assume a document is still true.
3. Check `git status --short` first and preserve uncommitted work; never discard or overwrite it.
4. Identify which statements are **Verified current state**, **Proposal**, or **Needs company confirmation** before writing.
5. Prefer editing an existing document over creating a duplicate; link to one canonical source per fact.
6. Do not add dependencies, commands, tables, routes, vendors, or dates that you cannot verify.

---

## 3. Authority order

When sources conflict:

1. **Live code and schema** — `src/db/schema.ts`, `src/db/relations.ts`, migrations, runtime behaviour.
2. **`docs/context/`** — technical requirements and target design.
3. **`docs/proposal/`** — business intent, scope, and decisions requested.
4. **Superseded stubs and historical material** — never current instruction.

If a document contradicts code, **code wins** for the current state. Fix the document and record why.

`docs/reports/`, `docs/plan/`, and `docs/dump/` are historical. Do not treat them as the latest state.

---

## 4. Required labels

Every material claim about the product or data must use one of:

- **Verified current state** — proven by code, migrations, or a read-only audit.
- **Proposal** — a recommendation that is not approved; never write it as final.
- **Needs company confirmation** — a company, vendor, cost, legal, or external API decision.

Indonesian proposal documents use **Kondisi saat ini (terverifikasi)**, **Usulan**, and **Perlu konfirmasi** for the same labels.

Do not invent policies, costs, SLAs, dates, or API details.

---

## 5. Domain glossary

| Term             | Meaning                                                      | Do not confuse with |
| ---------------- | ------------------------------------------------------------ | ------------------- |
| Tower / building | Building that contains units                                 | `mess` today        |
| Unit             | Apartment unit leased by the company                         | `rooms` today       |
| Bedroom          | Sleeping room inside a unit                                  | Unit                |
| Bed              | Physical sleeping slot, including bunks                      | Bedroom             |
| Resident         | Employee, contract worker, or intern placed in accommodation | Login account       |
| Assignment       | Historical resident–bed relationship                         | `employes.roomId`   |
| Lease            | Period for which the company leases a unit                   | A resident's stay   |

Use “tower”, “unit”, “bedroom”, “bed”, “resident”, “assignment”, and “lease” in new English documents. Use “mess” and “room” only for legacy UI labels or legacy table names.

**Unconfirmed assumptions:** a unit usually has at most two bedrooms; a bedroom holds at most four residents; beds may be bunked; every unit belongs to a tower.

---

## 6. Verified facts

- Next.js `15.5.29`, React `19.3.1`, TypeScript `5`, Tailwind CSS `4.3.5`.
- Supabase PostgreSQL + Supabase Auth; Drizzle ORM `0.45.4`, Drizzle Kit `0.31.11`, `postgres` driver.
- Tables: `profiles`, `mess`, `rooms`, `employes`.
- `rooms.mees_id → mess.id`; `employes."roomId" → rooms.id ON DELETE SET NULL`.
- No `bedrooms`, `beds`, assignment history, facilities, maintenance, media, imports, or integrations.
- `profiles.role` is a job role, not application RBAC.
- The Drizzle connection uses the `postgres` role, so RLS is bypassed; authorization must be enforced in the application.
- Migrations `0000`/`0001` create a `beds` table that is absent from live; **never replay them**.
- Active routes: `/dashboard`, `/dashboard/mess`, `/dashboard/mess/[id]`, `/dashboard/rooms`, `/dashboard/rooms/[id]`, `/dashboard/employe`, `/dashboard/analytics`; auth at `/sign-in`, `/sign-up`, `/getting_started`.
- `src/styles/Airtable.css` exists but is not imported by the running app. The active palette is in `src/styles/globals.css` with `--radius: 0.65rem`.

---

## 7. Constraints

- Do not read, copy, or write credentials from `.env` into documents, logs, or answers. If a secret was exposed, recommend rotation and do not reproduce it.
- Do not run `db:seed`, migrations, or data-changing queries without permission.
- Do not delete or overwrite uncommitted user work. If `docs/TASK.md` is absent, do not recreate it without being asked.
- Do not add dependencies for documentation work.
- Do not use `git reset --hard`, `git clean`, or force push without permission.
- Do not claim a cloud diagram, deployment, or verification succeeded without evidence.
- Do not copy GSK branding, colors, or assets. Use them only as design-direction inspiration.
- Keep terminology consistent with the glossary above.
- Mark proposals as proposals; a document is not an approval.

---

## 8. Commands

| Command                         | Purpose                 |
| ------------------------------- | ----------------------- |
| `npm run dev`                   | Development server      |
| `npm run build`                 | Production build        |
| `npm run lint`                  | ESLint                  |
| `npm run db:indexes`            | Apply indexes           |
| `npm run db:seed`               | Seed data (**writes**)  |
| `npm run test:room-eligibility` | Verify room eligibility |

There is no `db:generate` or `db:migrate` script in `package.json`. Do not invent commands.

---

## 9. Structure

```text
src/app/        App Router and routes
src/components/ UI components
src/db/         schema, relations, migrations, seed
src/lib/        actions, auth, validation, export
src/queries/    Read queries
docs/           Proposal, context, stubs, audit, plans
scripts/        Verification scripts
```

---

## 10. Documentation map

| Path                                                                                                                               | Role                                                   |
| ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `docs/README.md`                                                                                                                   | Documentation index and authority order                |
| `docs/proposal/`                                                                                                                   | Indonesian company-facing proposal                     |
| `docs/context/`                                                                                                                    | English developer/agent context                        |
| `docs/PRD.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API_CONTRACTS.md`, `DESIGN_SYSTEM.md`, `MEDIA_CLOUDINARY.md`, `ROADMAP_TASKS.md` | Superseded English index stubs                         |
| `docs/01`–`07`                                                                                                                     | Superseded management summaries; point to the proposal |
| `docs/reports/`                                                                                                                    | Historical audits and test reports                     |
| `docs/plan/`                                                                                                                       | Historical implementation plans                        |

Start at `docs/README.md`. Do not restore old content into the stubs; git history preserves it.

---

## 11. Verification before finishing

1. Re-read the files you changed.
2. Check relative links and file names.
3. Confirm Mermaid blocks are balanced and syntactically plausible.
4. Scan for stale claims: versions, routes, tables, commands.
5. Confirm labels are consistent: verified, proposal, needs confirmation.
6. Run `git status --short` and `git diff --stat`; ensure only intended files changed.
7. Report anything you could not verify.

---

## 12. Open decisions

Do not answer these on the company's behalf:

- Physical hierarchy and floor plan; number of towers, units, bedrooms, and beds.
- Gender policy, maximum stay, and how room leaders are chosen.
- Approved application roles and scopes.
- Whether legacy data history is reconstructed.
- Hosting model (cloud, on-premises, hybrid) and infrastructure owner.
- Availability and contract of the employee API.
- RPO/RTO, retention, SLAs, and vendor budget.
