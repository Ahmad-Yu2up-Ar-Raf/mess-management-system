# Technology Decisions

**Status:** Proposal. No technology choice in this document is approved.
**Last verified:** 16 December 2026.

> **Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**
>
> Proposed versions are deliberately not pinned here. Pin exact versions at approval time and record them in the repository, not in prose.

---

## 1. Decision summary

| ID | Area | Proposal | Status | Reversal cost |
| --- | --- | --- | --- | --- |
| ADR-01 | Delivery strategy | Stabilize the current app, then extract an API only if a second client needs it | Proposal | Low |
| ADR-02 | Frontend | React + Vite + TypeScript | Proposal | Medium |
| ADR-03 | UI system | Tailwind CSS + shadcn/ui, Kodama Grove theme | Proposal | Low |
| ADR-04 | Routing | React Router | Proposal | Low |
| ADR-05 | Server state | TanStack Query | Proposal | Low |
| ADR-06 | Client state | Zustand for UI state only | Proposal | Low |
| ADR-07 | Forms and validation | TanStack Form + Zod | Proposal | Low |
| ADR-08 | HTTP client | Ky | Proposal | Low |
| ADR-09 | Backend | Laravel API (`/api/v1`) | Proposal | High |
| ADR-10 | Database | PostgreSQL (Neon, Supabase, or on-premises) | Needs confirmation | Medium |
| ADR-11 | Media | Cloudinary signed uploads | Proposal | Medium |
| ADR-12 | Auth | Laravel auth or company identity provider | Needs confirmation | High |
| ADR-13 | Hosting | Managed cloud for pilot | Needs confirmation | Medium |
| ADR-14 | Notifications | Official WhatsApp Cloud API/BSP, optional | Needs confirmation | Low |
| ADR-15 | Import parsing | Server-side CSV/XLSX with preview | Proposal | Low |

---

## 2. The central decision: rewrite or stabilize

### Option A — Keep Next.js + Supabase, fix the foundation (recommended for pilot)

**What it means:** keep Server Components and Server Actions; add application roles, scopes, audit, the new schema, and a thin REST layer only where needed.

**Advantages:**

- No full rewrite; the running application stays usable.
- The team already works in this stack.
- Fastest path to a trustworthy pilot.
- Lower delivery and hiring risk.

**Disadvantages:**

- Server Actions are a weak integration surface for other clients.
- Supabase coupling remains unless the data layer is kept portable.
- The current codebase carries legacy patterns that must be cleaned up.

**Reversal cost:** low. An API can be extracted later without changing the data model.

### Option B — React/Vite frontend + Laravel API (proposed future stack)

**What it means:** separate SPA and API; Laravel owns authorization, domain rules, jobs, and media signing.

**Advantages:**

- Clear API contract; easier to add mobile or partner clients.
- Laravel has mature queues, scheduling, validation, and policy support.
- Frontend and backend can scale and deploy independently.
- Familiar stack for many PHP teams.

**Disadvantages:**

- Rewrites most of the running application.
- Two deployments, two dependency trees, two security surfaces.
- Requires Laravel competency and operational ownership.
- Longer time to first value; higher cost and risk.

**Reversal cost:** high once the rewrite starts.

### Recommendation

**Proposal:** use Option A for the pilot and keep the domain model and API contract portable. Revisit Option B when at least one of these is true:

1. A mobile app or external system needs a stable public API.
2. The company standardizes on Laravel/PHP for in-house systems.
3. The Next.js codebase blocks required authorization or job processing.

Do not run both stacks in production without a migration plan.

---

## 3. Frontend

| Concern | Proposal | Alternatives | Why | Tradeoff |
| --- | --- | --- | --- | --- |
| Framework | React + Vite + TypeScript | Next.js App Router; Remix | Fast SPA builds; simple deployment; team familiarity | No server rendering; SEO irrelevant for an internal app |
| UI | Tailwind + shadcn/ui | MUI; Ant Design; Chakra | Accessible primitives; local ownership; theme tokens | Components must be curated |
| Theme | Kodama Grove (lime on olive, Merriweather, Luma, radius `0.45rem`) | Neutral shadcn theme; corporate palette | Warm, calm operational feel | Lime is high-salience; must be limited to primary actions |
| Routing | React Router | TanStack Router | Mature, familiar | Less type-safe than TanStack Router |
| Server state | TanStack Query | SWR; RTK Query | Cache, retries, invalidation, devtools | Another concept for new developers |
| Client state | Zustand | Redux Toolkit; Context | Small API; UI-only state | Easy to misuse as a server cache |
| Forms | TanStack Form + Zod | React Hook Form + Zod | Consistent validation | Smaller ecosystem than RHF |
| HTTP | Ky | Axios; fetch wrapper | Small, fetch-based, hooks for retry | Fewer plugins than Axios |

**Verified current state:** the running app uses Next.js, React, Tailwind, Radix/shadcn, `nuqs`, TanStack Table, Recharts, and dnd-kit. The proposed frontend is **not implemented**.

---

## 4. Backend

| Concern | Proposal | Alternatives | Why | Tradeoff |
| --- | --- | --- | --- | --- |
| Framework | Laravel | Next.js Server Actions; NestJS; Django | Policies, validation, queues, scheduler, mature ORM | PHP runtime and hiring |
| API style | REST `/api/v1` | GraphQL; tRPC | Simple, cacheable, easy to document | Over/under-fetching |
| Auth | Laravel Sanctum or company IdP | Supabase Auth; Auth0; Keycloak | Fits Laravel; SSO possible | Depends on company identity strategy |
| Jobs | Laravel queue + scheduler | Cron + custom worker | Built-in retries and monitoring | Requires a worker process |
| Validation | Form Requests + shared schema | Ad-hoc validation | Centralized, testable | Duplication with client schema unless shared |

**Needs company confirmation:** whether the company has a standard backend stack, hosting preference, or identity provider.

---

## 5. Database

| Concern | Proposal | Alternatives | Why | Tradeoff |
| --- | --- | --- | --- | --- |
| Engine | PostgreSQL | MySQL; SQL Server | Constraints, partial indexes, window functions | Requires PostgreSQL operations |
| Provider | Neon, Supabase, or on-premises | RDS; self-managed | Portable; managed options | Vendor features differ |
| Access | ORM + migrations | Raw SQL | Maintainable; reviewable | ORM can hide query cost |
| Constraints | Partial unique indexes for active assignments | Application-only checks | Last line of defence | Requires careful migration |

**Needs company confirmation:** provider, region, backup, and data residency.

**Verified current state:** Supabase PostgreSQL; Drizzle ORM; migration history drifted.

---

## 6. Media

| Concern | Proposal | Alternatives | Why | Tradeoff |
| --- | --- | --- | --- | --- |
| Provider | Cloudinary | S3 + CDN; Supabase Storage | Transforms, signed uploads, lifecycle | Cost and vendor dependency |
| Upload | Signed direct upload | Proxy through API | Less server load | More client logic |
| Access | Signed or authenticated delivery | Public URLs | Privacy | More complexity |

**Needs company confirmation:** budget, retention, and whether photos may leave the company network.

Details: [10-media-lifecycle.md](10-media-lifecycle.md).

---

## 7. Notifications

| Concern | Proposal | Alternatives | Why | Tradeoff |
| --- | --- | --- | --- | --- |
| Channel | In-app first; WhatsApp optional | Email; SMS | Cheap, no vendor approval | Lower reach |
| WhatsApp | Official Cloud API or BSP | Unofficial gateway | Compliance and reliability | Cost and approval |
| Delivery | Outbox + retry | Fire-and-forget | Traceability | More infrastructure |

**Needs company confirmation:** provider, budget, templates, and consent basis.

Details: [09-integrations.md](09-integrations.md).

---

## 8. Cross-cutting choices

| Concern | Proposal |
| --- | --- |
| Language | TypeScript on the frontend; PHP on the backend (if Laravel) |
| Dates | Store UTC; display Asia/Jakarta |
| Money | Not applicable in the pilot |
| IDs | UUID for user-facing entities where enumeration is a risk; bigint acceptable internally |
| Pagination | Cursor or page-based, documented per endpoint |
| Versioning | URL version `/api/v1` |
| Feature flags | Only if a feature ships dark; otherwise YAGNI |
| Testing | Unit tests for domain rules; integration tests for API; one end-to-end path per critical flow |
| Accessibility | WCAG 2.2 AA, verified with keyboard and screen reader |

---

## 9. What is explicitly unresolved

1. Keep Next.js or rewrite in React/Vite + Laravel.
2. Auth provider and session strategy.
3. Hosting model, owner, and region.
4. Database provider.
5. Media provider and budget.
6. WhatsApp provider and budget.
7. Whether residents get accounts.
8. SSO/MFA requirement.
9. RPO/RTO and retention.
10. Company standard for backend technology.

---

## 10. Sources

| Claim | Source | Accessed |
| --- | --- | --- |
| Current dependency versions | `package.json` in this repository | 16 Dec 2026 |
| Current schema and relations | `src/db/schema.ts`, `src/db/relations.ts` | 16 Dec 2026 |
| Current routes and API surface | `src/app/` tree | 16 Dec 2026 |
| Kodama Grove palette, typography, radius, style | <https://www.shadcn.io/theme/kodama-grove> | 16 Dec 2026 |
| Kodama Grove token values used in this repo | `src/styles/Kodama-Grove.css` | 16 Dec 2026 |
| Laravel documentation (framework capabilities) | <https://laravel.com/docs> | 16 Dec 2026 |
| Vite documentation | <https://vite.dev/guide/> | 16 Dec 2026 |
| Neon documentation | <https://neon.com/docs> | 16 Dec 2026 |
| Cloudinary documentation | <https://cloudinary.com/documentation> | 16 Dec 2026 |

Time-sensitive claims about proposed libraries are intentionally limited to capabilities, not versions. Pin versions at approval time.

---

## 11. Links

- Architecture: [04-architecture.md](04-architecture.md)
- API: [06-api-contracts.md](06-api-contracts.md)
- Database: [07-database.md](07-database.md)
- Design: [11-design-system.md](11-design-system.md)
- Roadmap: [12-roadmap.md](12-roadmap.md)
