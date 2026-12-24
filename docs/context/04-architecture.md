# Architecture

**Status:** Proposal for the target system; the current-state section is verified.
**Last verified:** 23 December 2026.

> **Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**

---

## 1. Verified current architecture

### 1.1 Shape

```mermaid
flowchart LR
    U["Browser"] -->|HTTPS| N["Next.js 15 App Router"]
    N --> M["Supabase middleware<br/>session refresh"]
    M --> L["Dashboard layout<br/>getUser + profile"]
    L --> P["Server Component / Page"]
    P --> Q["Query modules<br/>unstable_cache"]
    P --> A["Server Actions"]
    Q --> D["Drizzle ORM<br/>role postgres"]
    A --> D
    D --> S[("Supabase PostgreSQL")]
    N --> AU["Supabase Auth"]
    AU --> S
    P --> R["React Server Components"]
    R --> U
    U --> C["Client components<br/>TanStack Table, Recharts, dnd-kit"]
```

### 1.2 Components

| Layer | Technology | Note |
| --- | --- | --- |
| Framework | Next.js `15.5.29` App Router | Server Components + Server Actions |
| UI | React `19.3.1`, Tailwind `4.3.5`, Radix/shadcn | Client components for tables and charts |
| Language | TypeScript `5` | Follows `tsconfig` |
| Database | Supabase PostgreSQL | Direct connection through `DATABASE_URL` |
| ORM | Drizzle `0.45.4` + `postgres` `3.4.5` | Singleton, `max: 1`, `prepare: false` |
| Auth | Supabase Auth | `profiles.id = auth.users.id` |
| Cache | `unstable_cache`, `revalidateTag` | Short TTLs on some queries |
| Tables/charts | TanStack Table `8.21.3`, Recharts `3.11.3` | URL filters with `nuqs` |
| Export | ExcelJS `4.4.0`, file-saver | Generated in the browser |
| Drag-and-drop | dnd-kit | Not used for assignments yet |
| Validation | Zod `4.6.7` | Forms and search params |

### 1.3 Request flow

1. Middleware matches most routes and calls `supabase.auth.getUser()` to refresh the session.
2. The dashboard layout calls `getUser()` again and loads the profile; an empty name redirects to `/getting_started`.
3. The page calls `getUser()` again and runs queries.
4. Queries use `unstable_cache` with tags; actions call `revalidateTag`.
5. Server Actions validate with Zod and write through Drizzle.
6. There is no public REST API and no realtime subscription.

### 1.4 Verified weaknesses

- **Repeated auth:** `getUser()` runs in middleware, layout, and page, each a network round trip.
- **Authorization depends on code:** the `postgres` role bypasses RLS; some actions did not scope by `user_id`.
- **Inconsistent cache:** some `revalidateTag` calls pass a key instead of a tag; list TTLs are very short.
- **No API contract:** Server Actions are hard to reuse from other clients.
- **No automated tests** for critical flows.
- **Migration drift:** `0000`/`0001` do not match live.
- **No realtime:** updates depend on navigation or revalidation.

---

## 2. Proposed architecture

### 2.1 Shape

```mermaid
flowchart LR
    B["Browser"] -->|HTTPS| W["Cloudflare Workers<br/>static assets + API"]
    W -->|SPA fallback| I["index.html<br/>React + Vite + TypeScript"]
    W -->|JSON API| BA["Better Auth + domain API<br/>/api/auth, /api/v1"]
    BA --> D[("Neon PostgreSQL<br/>Drizzle ORM")]
    BA --> EM["Resend<br/>transactional email"]
    BA --> CM["Cloudinary<br/>signed media uploads"]
    CRON["Worker Cron Triggers"] --> BA
    EXT["Company HR API (read-only)"] --> CRON
```

### 2.2 Components

| Layer | Proposal | Status | Notes |
| --- | --- | --- | --- |
| Frontend | React + Vite + TypeScript SPA | Proposal | Served as Workers static assets |
| UI | Tailwind CSS + shadcn/ui with Base UI | Proposal | Current repo uses Radix/shadcn; Base UI conversion not done |
| Routing | React Router | Proposal | SPA mode (`ssr: false`) |
| Client state | Zustand for UI state only | Proposal | |
| Server state | TanStack Query | Proposal | |
| Forms | TanStack Form + Zod | Proposal | |
| HTTP client | Ky | Proposal | |
| Runtime/API | Cloudflare Workers | Proposal | Static assets + `/api/auth` + `/api/v1` in one Worker |
| Auth | Better Auth + Drizzle adapter (pg) | Needs confirmation | Login methods/IdP to be confirmed; no connection pool at module scope on Workers |
| Database | Neon PostgreSQL + Drizzle ORM | Needs confirmation | `@neondatabase/serverless`; HTTP driver lacks interactive transactions |
| Media | Cloudinary | Proposal | Signed direct uploads; metadata in DB |
| Notifications | Resend transactional email | Needs confirmation | Outbox + retry; not a mailbox provider |
| Jobs | Worker Cron Triggers | Proposal | Free tier has invocation limits |

**Important:** this is a rewrite direction from the current Next.js monolith. The cheaper alternative is to keep Next.js + Supabase, fix authorization, and add a REST layer only if another client needs it. See [05-tech-decisions.md](05-tech-decisions.md).

**Workers vs Pages:** the proposed target runtime is Cloudflare Workers only. Workers serves static assets plus API/auth. Cloudflare Pages is **not** selected simultaneously; Pages remains an option for existing Pages users but is not part of this proposal.

### 2.3 Responsibilities

| Concern | Owner |
| --- | --- |
| Rendering, routing, form state | Frontend |
| Authorization decisions | Backend (never trust the client) |
| Business invariants (assignment, capacity) | Backend domain services + database constraints |
| Server state cache | TanStack Query |
| UI-only state (drawer, selection) | Zustand or local state |
| Files | Cloudinary; only metadata in the database |
| Scheduled work | Backend jobs |

---

## 3. State and data fetching

### 3.1 Rules

1. Server data lives in TanStack Query, not in Zustand.
2. Zustand holds ephemeral UI state only.
3. Query keys include scope and filters.
4. Mutations invalidate the smallest affected key set.
5. Optimistic updates are allowed only where rollback is safe; assignment and transfer require confirmation and server validation.
6. No duplicated derived state (for example, do not store `isFull` in the client store).

### 3.2 Suggested query keys

```text
['towers']
['tower', towerId]
['units', { towerId, status, page }]
['unit', unitId]
['beds', { unitId, status }]
['residents', { query, status, page }]
['resident', residentId]
['assignments', { residentId }]
['occupancy', { towerId, unitId, date }]
['maintenance', { status, assigneeId, page }]
['audit', { entityType, entityId, from, to, page }]
```

### 3.3 Cache and freshness

| Data | Freshness | Notes |
| --- | --- | --- |
| Towers/units/bedrooms/beds | 5 minutes | Invalidate on mutation |
| Resident detail | 1 minute | Personal data; avoid long cache |
| Occupancy report | 30 seconds | Invalidate after assignment changes |
| Audit log | No cache | Always fresh |
| Maintenance queue | 30 seconds | Invalidate on transition |

---

## 4. Validation

| Layer | Responsibility |
| --- | --- |
| Client | Immediate feedback; never authoritative |
| API request schema | Types, formats, required fields, enums |
| Domain service | Business rules: availability, capacity, gender, lease, transitions |
| Database | Uniqueness, foreign keys, partial unique indexes, check constraints |

Rules:

- Validate at the boundary and again before writing.
- Return field-level errors with stable codes.
- Never coerce a value silently.
- Treat unknown fields as errors in write payloads.
- Keep one schema per resource shared by client and server where practical.

---

## 5. Error handling

### 5.1 Error taxonomy

| Kind | HTTP | Example | Client behaviour |
| --- | --- | --- | --- |
| Validation | `422` | Missing NIK, invalid date | Show field errors |
| Authentication | `401` | Missing or expired token | Redirect to sign-in |
| Authorization | `403` | Out-of-scope unit | Show denial; do not retry |
| Not found | `404` | Unknown bed | Show empty state |
| Conflict | `409` | Bed already occupied | Refresh and show alternatives |
| Rate limit | `429` | Too many imports | Back off and show wait |
| Dependency failure | `502`/`503` | Media provider down | Offer retry |
| Unexpected | `500` | Bug | Show request id; log |

### 5.2 Error body

```json
{
  "error": {
    "code": "BED_ALREADY_OCCUPIED",
    "message": "This bed is already occupied.",
    "fields": {},
    "request_id": "req_01J...",
    "details": { "bed_id": "123" }
  }
}
```

Rules:

- `code` is stable and machine-readable.
- `message` is human-readable and safe to display.
- Never include stack traces, SQL, or secrets.
- Log the request id, not personal data.

### 5.3 Retry policy

- Retry only idempotent requests, or writes carrying an idempotency key.
- Use exponential backoff with jitter.
- Do not retry `4xx` except `429`.
- Surface permanent failures to the user.

### 5.4 Conflict handling

Assignment conflicts must return enough information for the UI to offer alternatives: the conflicting bed, resident, and reason. Do not return a generic "bad request".

---

## 6. Security and authentication

### 6.1 Current state

**Verified:** Supabase Auth; RLS enabled but bypassed by the `postgres` connection role; authorization depends on application code.

### 6.2 Proposal

1. Separate login identity (`app_users`) from personal profile (`profiles`).
2. Store application roles and scopes in dedicated tables.
3. Enforce authorization in the API on every request.
4. Use a non-superuser database role and keep RLS as a second layer.
5. Never expose a service key to the browser.
6. Store secrets in the platform secret manager.
7. Rotate credentials that were ever exposed.

### 6.3 Threat model (summary)

| Threat | Control |
| --- | --- |
| Horizontal privilege escalation | Scope predicate on every query |
| Vertical privilege escalation | Server-side permission checks; no client-supplied role |
| ID enumeration | `404` for out-of-scope ids |
| Mass assignment | Explicit allowlists in request schemas |
| Token theft | Short-lived tokens, secure cookies, rotation |
| Injection | Parameterized queries via ORM |
| Unsafe file upload | Type/size validation, signed uploads, no public write |
| Data exfiltration | Scope-limited export, audit, rate limits |
| Insider misuse | Audit log, least privilege, two Super Admins |
| Backup loss | Encrypted backups, tested restore |

### 6.4 Data protection

- Personal data: NIK, phone, address, birth date, photos.
- Minimize collection; restrict display; log access to sensitive records.
- Retention period: **needs company confirmation**.
- Do not use production personal data in development.

---

## 7. Performance

| Concern | Approach |
| --- | --- |
| Occupancy queries | Indexed views or materialized summaries |
| Lists | Server-side pagination, stable sort, indexed filters |
| Auth round trips | Deduplicate per request (request-scoped cache) |
| N+1 queries | Eager-load relations; measure with query logs |
| Large exports | Queue and stream; do not block the request |
| Media | Provider transforms; never serve originals to lists |
| Frontend bundle | Route-level code splitting; defer charts and floor plan |

**Target:** primary lists under 2 seconds on pilot data. Measure before optimizing.

---

## 8. Environments and hosting

| Environment | Purpose | Data |
| --- | --- | --- |
| Local | Development | Synthetic only |
| Staging | Migration rehearsal and UAT | Anonymized copy |
| Production | Live | Real data |

**Needs company confirmation:** cloud, on-premises, or hybrid; owner of infrastructure; backup schedule; RPO/RTO; TLS termination; network access.

**Proposal:** managed cloud for the pilot; portable schema and API; no vendor-specific features without review.

---

## 9. Observability

- Structured JSON logs with request id, user id (pseudonymous), route, status, duration.
- Error tracking with release version.
- Metrics: request rate, error rate, p95 latency, slow queries, job failures, media failures.
- Alerts: backup failure, job failure, elevated `5xx`, disk/storage threshold.
- Never log credentials, tokens, or full personal records.

---

## 10. Backup and recovery

| Item | Proposal |
| --- | --- |
| Database backup | Daily full + point-in-time recovery if available |
| Media | Provider durability; metadata reconciled |
| Retention | To be confirmed |
| Restore test | Before go-live and after major changes |
| Runbook | Written, owned, and rehearsed |
| RPO/RTO | Needs company confirmation |

**Verified current state:** no documented backup runbook.

---

## 11. Rollout

1. Baseline the live schema; do not replay `0000`/`0001`.
2. Run the new schema in staging with anonymized data.
3. Rehearse migration and rollback.
4. Freeze writes during cutover or use a compatibility window.
5. Verify counts and spot-check records.
6. Keep the old application read-only until acceptance.

Details: [08-migration-seed.md](08-migration-seed.md).

---

## 12. Open decisions

1. Keep Next.js or move to React/Vite SPA on Cloudflare Workers + Better Auth + Neon?
2. Auth provider and session strategy (Better Auth login methods; IdP).
3. Hosting model and owner (Cloudflare Workers preferred, not Pages).
4. Database provider and region (Neon vs Supabase vs on-premises).
5. Media provider and retention (Cloudinary).
6. Email provider (Resend) domain verification, budget, and limits; whether Resend sends auth emails.
7. Whether residents get accounts.
8. Whether SSO/MFA is required.
9. RPO/RTO and retention.
10. Recipient consent/opt-in, retry behavior, delivery guarantees, and sensitive-content handling for email.

---

## 13. Links

- Technology options: [05-tech-decisions.md](05-tech-decisions.md)
- API: [06-api-contracts.md](06-api-contracts.md)
- Database: [07-database.md](07-database.md)
- Migration: [08-migration-seed.md](08-migration-seed.md)
- Security requirements: [01-prd.md](01-prd.md)
