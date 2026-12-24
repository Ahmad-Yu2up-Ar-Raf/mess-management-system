# Technology Decisions

**Status:** Proposal. No technology choice in this document is approved.
**Last verified:** 23 December 2026.

> **Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**
>
> Proposed versions are deliberately not pinned here. Pin exact versions at approval time and record them in the repository, not in prose.

---

## 1. Decision summary

| ID     | Area                 | Proposal                                                                        | Status             | Reversal cost |
| ------ | -------------------- | ------------------------------------------------------------------------------- | ------------------ | ------------- |
| ADR-01 | Delivery strategy    | Stabilize the current app, then extract an API only if a second client needs it | Proposal           | Low           |
| ADR-02 | Frontend             | React + Vite + TypeScript                                                       | Proposal           | Medium        |
| ADR-03 | UI system            | Tailwind CSS + shadcn/ui with Base UI                                           | Proposal           | Low           |
| ADR-04 | Routing              | React Router                                                                    | Proposal           | Low           |
| ADR-05 | Server state         | TanStack Query                                                                  | Proposal           | Low           |
| ADR-06 | Client state         | Zustand for UI state only                                                       | Proposal           | Low           |
| ADR-07 | Forms and validation | TanStack Form + Zod                                                             | Proposal           | Low           |
| ADR-08 | HTTP client          | Ky                                                                              | Proposal           | Low           |
| ADR-09 | Backend/runtime      | Cloudflare Workers SPA + Better Auth API                                        | Proposal           | High          |
| ADR-10 | Database             | Neon PostgreSQL + Drizzle ORM                                                   | Needs confirmation | Medium        |
| ADR-11 | Media                | Cloudinary signed uploads                                                       | Proposal           | Medium        |
| ADR-12 | Auth                 | Better Auth (login methods and IdP to be confirmed)                             | Needs confirmation | High          |
| ADR-13 | Hosting              | Cloudflare Workers for pilot (not Pages simultaneously)                         | Needs confirmation | Medium        |
| ADR-14 | Notifications        | Transactional email via Resend; in-app notifications unchanged                  | Needs confirmation | Low           |
| ADR-15 | Import parsing       | Server-side CSV/XLSX with preview                                               | Proposal           | Low           |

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

### Option B — React/Vite SPA on Cloudflare Workers + Better Auth + Neon (proposed future stack)

**What it means:** React + Vite SPA served from Cloudflare Workers static assets; Better Auth on Workers for authentication; Neon PostgreSQL accessed through Drizzle ORM; Resend for transactional email; Cloudinary for media.

**Advantages:**

- Clear API contract; easier to add mobile or partner clients.
- Cloudflare Workers free tier available (quota-limited; see pricing caveat below).
- Better Auth works with Drizzle ORM and PostgreSQL.
- Neon serverless driver is designed for serverless/edge environments.
- Frontend and backend deploy together as one Worker with static assets.

**Disadvantages:**

- Rewrites most of the running Next.js application.
- Workers do not allow open TCP connections; Neon access uses `@neondatabase/serverless` over HTTP/WebSocket, and the HTTP driver does **not** support interactive transactions — compatibility with Drizzle transactions and Better Auth must be verified by proof of concept.
- Better Auth programmatic migrations (`getMigrations`) do not work with the Drizzle adapter; use Drizzle Kit CLI migrations instead.
- Resend free plan is quota-limited (3,000 emails/month, 100 emails/day; both sent and received count; resets at midnight UTC) and subject to provider changes.
- Domain verification (DKIM/SPF) is required before sending from a custom domain.
- Requires Better Auth and Cloudflare Workers operational ownership.

**Reversal cost:** high once the rewrite starts.

**Workers vs Pages:** Cloudflare Pages remains available for existing Pages users, but the proposed target runtime is Cloudflare Workers only. Workers serves static assets plus API/auth in a single deployment; Pages is **not** selected simultaneously.

### Recommendation

**Proposal:** use Option A for the pilot and keep the domain model and API contract portable. Revisit Option B when at least one of these is true:

1. A mobile app or external system needs a stable public API.
2. The company standardizes on the proposed Worker/Better Auth/Neon stack for in-house systems.
3. The Next.js codebase blocks required authorization or job processing.

Do not run both stacks in production without a migration plan.

---

## 3. Frontend

| Concern      | Proposal                                                       | Alternatives                            | Why                                                  | Tradeoff                                                  |
| ------------ | -------------------------------------------------------------- | --------------------------------------- | ---------------------------------------------------- | --------------------------------------------------------- |
| Framework    | React + Vite + TypeScript                                      | Next.js App Router; Remix               | Fast SPA builds; simple deployment; team familiarity | No server rendering; SEO irrelevant for an internal app   |
| UI           | Tailwind + shadcn/ui with Base UI                              | MUI; Ant Design; Chakra; Radix (current)| Accessible primitives; local ownership; theme tokens | Components must be curated; Base UI conversion not done   |
| Theme        | Airtable (lime on olive, Merriweather, Luma, radius `0.45rem`) | Neutral shadcn theme; corporate palette | Warm, calm operational feel                          | Lime is high-salience; must be limited to primary actions |
| Routing      | React Router                                                   | TanStack Router                         | Mature, familiar                                     | Less type-safe than TanStack Router                       |
| Server state | TanStack Query                                                 | SWR; RTK Query                          | Cache, retries, invalidation, devtools               | Another concept for new developers                        |
| Client state | Zustand                                                        | Redux Toolkit; Context                  | Small API; UI-only state                             | Easy to misuse as a server cache                          |
| Forms        | TanStack Form + Zod                                            | React Hook Form + Zod                   | Consistent validation                                | Smaller ecosystem than RHF                                |
| HTTP         | Ky                                                             | Axios; fetch wrapper                    | Small, fetch-based, hooks for retry                  | Fewer plugins than Axios                                  |

**Verified current state:** the running app uses Next.js, React, Tailwind, Radix/shadcn, `nuqs`, TanStack Table, Recharts, and dnd-kit. `package.json` contains **no** `vite`, `react-router`, `zustand`, `@tanstack/react-query`, `@tanstack/react-form`, `ky`, `@better-auth/*`, `resend`, `cloudflare`, or `@neondatabase/serverless` dependencies. The proposed frontend and runtime are **not implemented**.

**UI library note:** shadcn/ui now defaults to Base UI (stable since July 2026); Radix remains fully supported. The current repo's `components.json` and installed Radix packages reflect Radix/shadcn, not Base UI. Converting to Base UI would be a separate, approval-gated change.

---

## 4. Backend

| Concern    | Proposal                                          | Alternatives                               | Why                                                | Tradeoff                                         |
| ---------- | ------------------------------------------------- | ------------------------------------------ | -------------------------------------------------- | ------------------------------------------------ |
| Runtime    | Cloudflare Workers + static assets                | Next.js Server Actions; NestJS; Django     | SPA + API in one deployment; free tier available   | Workers compatibility must be verified           |
| Auth       | Better Auth + Drizzle ORM adapter (provider pg)   | Supabase Auth (current); Auth0; Keycloak   | Self-hosted auth API on Workers                    | Login methods/IdP to be confirmed                |
| API style  | REST `/api/v1`                                    | GraphQL; tRPC                              | Simple, cacheable, easy to document                | Over/under-fetching                              |
| Jobs       | Worker Cron Triggers / outbox worker              | Cron + custom worker                       | Built-in scheduling                                | Cron on free tier has limits                     |
| Validation | Zod shared client/server schemas                  | Ad-hoc validation                          | Consistent validation                              | Duplication unless shared schema                 |

**Needs company confirmation:** Better Auth login methods (email/password, magic link, Google, SSO), session strategy, whether Resend is used for auth emails, hosting owner, database provider/region.

---

## 5. Database

| Concern     | Proposal                                      | Alternatives            | Why                                            | Tradeoff                       |
| ----------- | --------------------------------------------- | ----------------------- | ---------------------------------------------- | ------------------------------ |
| Engine      | PostgreSQL                                    | MySQL; SQL Server       | Constraints, partial indexes, window functions | Requires PostgreSQL operations |
| Provider    | Neon PostgreSQL                               | Supabase (current); on-premises; RDS | Serverless driver suited to Workers | Vendor features differ; migration from Supabase needed |
| Access      | Drizzle ORM + `@neondatabase/serverless`      | Raw SQL                 | Maintainable; reviewable                       | ORM can hide query cost        |
| Transactions| Interactive transactions via WebSocket driver | HTTP driver             | Drizzle `db.transaction()` support             | HTTP driver does NOT support interactive transactions |

**Needs company confirmation:** provider, region, backup, and data residency; whether Neon + Drizzle + Workers transaction support meets assignment/transfer atomicity needs.

**Verified current state:** Supabase PostgreSQL; Drizzle ORM; migration history drifted. Neon and `@neondatabase/serverless` are **not installed**.

---

## 6. Media

| Concern  | Proposal                         | Alternatives               | Why                                   | Tradeoff                   |
| -------- | -------------------------------- | -------------------------- | ------------------------------------- | -------------------------- |
| Provider | Cloudinary                       | S3 + CDN; Supabase Storage | Transforms, signed uploads, lifecycle | Cost and vendor dependency |
| Upload   | Signed direct upload             | Proxy through API          | Less server load                      | More client logic          |
| Access   | Signed or authenticated delivery | Public URLs                | Privacy                               | More complexity            |

**Needs company confirmation:** budget, retention, and whether photos may leave the company network.

Details: [10-media-lifecycle.md](10-media-lifecycle.md).

---

## 7. Notifications

| Concern  | Proposal                                 | Alternatives       | Why                        | Tradeoff            |
| -------- | ---------------------------------------- | ------------------ | -------------------------- | ------------------- |
| Channel  | In-app first; transactional email via Resend | WhatsApp; SMS      | Reaches users via email    | Lower reach than push |
| Resend   | Email-sending API/service, not mailbox provider | Other SMTP/email vendors | Transactional email focus | Free plan quota-limited |
| Delivery | Outbox + retry                           | Fire-and-forget    | Traceability               | More infrastructure |

**Proposed affected flows:** assignment created/changed, move-in reminder, move-out/lease-expiry reminder, maintenance ticket status change (optional). In-app notifications are **not** automatically replaced by email.

**Unresolved / needs company confirmation:** provider, budget, templates, consent basis, opt-in/opt-out, whether Resend is used for authentication emails (verification/password reset), retry behavior, delivery guarantees, sensitive-content handling, marketing/broadcast email (out of scope unless confirmed).

**Verified current state:** no WhatsApp provider and no email-sending integration exist. Authentication currently uses Supabase Auth magic link + Google OAuth; whether auth emails use Resend is **not decided**. Details: [09-integrations.md](09-integrations.md).

---

## 8. Cross-cutting choices

| Concern       | Proposal                                                                                      |
| ------------- | --------------------------------------------------------------------------------------------- |
| Language      | TypeScript throughout (frontend + Worker API)                                                 |
| Dates         | Store UTC; display Asia/Jakarta                                                               |
| Money         | Not applicable in the pilot                                                                   |
| IDs           | UUID for user-facing entities where enumeration is a risk; bigint acceptable internally       |
| Pagination    | Cursor or page-based, documented per endpoint                                                 |
| Versioning    | URL version `/api/v1`                                                                         |
| Feature flags | Only if a feature ships dark; otherwise YAGNI                                                 |
| Testing       | Unit tests for domain rules; integration tests for API; one end-to-end path per critical flow |
| Accessibility | WCAG 2.2 AA, verified with keyboard and screen reader                                         |

---

## 9. What is explicitly unresolved

1. Keep Next.js or rewrite in React/Vite + Cloudflare Workers + Better Auth + Neon.
2. Auth provider and session strategy (Better Auth login methods; whether residents get accounts).
3. Hosting model, owner, and region (Cloudflare Workers vs Pages not both selected).
4. Database provider (Neon vs Supabase vs on-premises).
5. Media provider and budget (Cloudinary).
6. Email provider (Resend) domain verification, budget, and limits; whether Resend sends auth emails.
7. Whether residents get accounts.
8. SSO/MFA requirement.
9. RPO/RTO and retention.
10. Company standard for backend technology.
11. Recipient consent/opt-in, retry behavior, delivery guarantees, and sensitive-content handling for email notifications.

---

## 10. Sources

| Claim                                          | Source                                    | Accessed    |
| ---------------------------------------------- | ----------------------------------------- | ----------- |
| Current dependency versions                    | `package.json` in this repository         | 23 Dec 2026 |
| Current schema and relations                   | `src/db/schema.ts`, `src/db/relations.ts` | 23 Dec 2026 |
| Current routes and API surface                 | `src/app/` tree                           | 23 Dec 2026 |
| Airtable palette, typography, radius, style    | <https://www.shadcn.io/design/airtable>   | 16 Dec 2026 |
| Airtable token values used in this repo        | `src/styles/Airtable.css`                 | 16 Dec 2026 |
| shadcn/ui Base UI default (July 2026)          | <https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default> | 23 Dec 2026 |
| Vite documentation                             | <https://vite.dev/guide/>                 | 16 Dec 2026 |
| Cloudflare Workers static assets / SPA         | <https://developers.cloudflare.com/workers/static-assets/> | 23 Dec 2026 |
| Cloudflare Workers pricing                     | <https://developers.cloudflare.com/workers/platform/pricing/> | 23 Dec 2026 |
| Better Auth Cloudflare guide + Drizzle adapter | <https://better-auth.com/docs/guides/cloudflare> | 23 Dec 2026 |
| Neon + Cloudflare Workers                      | <https://neon.com/docs/guides/cloudflare-workers> | 23 Dec 2026 |
| Resend documentation (send, Workers, webhooks) | <https://resend.com/docs>                 | 23 Dec 2026 |
| Resend pricing and quotas                      | <https://resend.com/pricing>              | 23 Dec 2026 |
| Cloudinary documentation                       | <https://cloudinary.com/documentation>    | 16 Dec 2026 |

Time-sensitive claims about proposed libraries are intentionally limited to capabilities, not versions. Pin versions at approval time.

---

## 11. Links

- Architecture: [04-architecture.md](04-architecture.md)
- API: [06-api-contracts.md](06-api-contracts.md)
- Database: [07-database.md](07-database.md)
- Design: [11-design-system.md](11-design-system.md)
- Roadmap: [12-roadmap.md](12-roadmap.md)
