# Documentation Index — Floor

**Status:** documentation map. The proposal is not approved.
**Last verified:** 16 December 2026.

> **Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**
>
> Live code and schema win over every document. Proposals are not approval to build.

---

## 1. Canonical sets

| Directory                         | Language   | Audience                          | Purpose                                                                      |
| --------------------------------- | ---------- | --------------------------------- | ---------------------------------------------------------------------------- |
| [`proposal/`](proposal/README.md) | Indonesian | Management, HR, operations        | What is proposed, why, and what must be decided                              |
| [`context/`](context/README.md)   | English    | Developers, architects, AI agents | How the system works now and how the proposed system is expected to be built |

Read the proposal for business intent. Read the context for implementation detail. If they disagree, live code wins for the current state, the proposal wins for business intent, and the context wins for technical design.

---

## 2. Authority order

1. **Live code and schema** — `src/db/schema.ts`, `src/db/relations.ts`, migrations, runtime behaviour.
2. **`docs/context/`** — technical truth for the proposal and target design.
3. **`docs/proposal/`** — business intent, scope, and decisions requested.
4. **Superseded stubs and historical material** — never current instruction.

`docs/reports/`, `docs/plan/`, and `docs/dump/` are historical evidence. They may describe earlier states or abandoned plans.

---

## 3. Reading paths

**Management:** proposal [01](proposal/01-ringkasan-eksekutif.md) → [02](proposal/02-peran-dan-alur.md) → [03](proposal/03-fitur.md) → [06](proposal/06-roadmap-dan-estimasi.md) → [07](proposal/07-outline-presentasi.md) → [08](proposal/08-pertanyaan-konfirmasi.md).

**Developer:** context [00](context/00-product-context.md) → [01](context/01-prd.md) → [03](context/03-user-flows.md) → [04](context/04-architecture.md) → [05](context/05-tech-decisions.md) → [07](context/07-database.md) → [06](context/06-api-contracts.md).

**Migration work:** context [07](context/07-database.md) → [08](context/08-migration-seed.md) → [12](context/12-roadmap.md).

**Design work:** context [11](context/11-design-system.md) and `src/styles/Airtable.css`.

---

## 4. Superseded indexes

These files remain so old links resolve. They are short English stubs, not canonical content:

| Stub                                              | Now lives in                                                   |
| ------------------------------------------------- | -------------------------------------------------------------- |
| [`PRD.md`](PRD.md)                                | [context/01-prd.md](context/01-prd.md)                         |
| [`ARCHITECTURE.md`](ARCHITECTURE.md)              | [context/04-architecture.md](context/04-architecture.md)       |
| [`DATABASE.md`](DATABASE.md)                      | [context/07-database.md](context/07-database.md)               |
| [`API_CONTRACTS.md`](API_CONTRACTS.md)            | [context/06-api-contracts.md](context/06-api-contracts.md)     |
| [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md)            | [context/11-design-system.md](context/11-design-system.md)     |
| [`MEDIA_CLOUDINARY.md`](MEDIA_CLOUDINARY.md)      | [context/10-media-lifecycle.md](context/10-media-lifecycle.md) |
| [`ROADMAP_TASKS.md`](ROADMAP_TASKS.md)            | [context/12-roadmap.md](context/12-roadmap.md)                 |
| [`01`–`07`](01-consep-dan-ringkasan-eksekutif.md) | [proposal/](proposal/README.md)                                |

Git history preserves the earlier Indonesian revisions.

---

## 5. Rules

- Do not implement from a proposal without explicit instruction.
- Do not replay migrations `0000`/`0001`.
- Do not run `db:seed` or write queries against production without approval.
- Do not put credentials, tokens, or `.env` values in any document.
- Keep one fact in one place and link to it.
- Update the **Last verified** date when the baseline changes.
- Mark every material claim as verified, proposal, or needs confirmation.

---

## 6. Maintenance

| Change               | Update                                                                            |
| -------------------- | --------------------------------------------------------------------------------- |
| Schema or migration  | [context/07-database.md](context/07-database.md), then this index if links change |
| Approved feature     | Its context document and the relevant proposal page                               |
| New company decision | The document that owns the decision; record owner and date                        |
| Rejected proposal    | Mark it rejected; keep the reasoning                                              |
| New document         | Add it to the relevant directory README and this index                            |

---

## 7. Links

- Company-facing proposal: [proposal/README.md](proposal/README.md)
- Developer context: [context/README.md](context/README.md)
- Repository guidance: [../AGENTS.md](../AGENTS.md)
- Project entry point: [../README.md](../README.md)
