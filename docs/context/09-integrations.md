# Integrations

**Status:** proposal. No external integration exists today.
**Last verified:** 23 December 2026.

> **Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**
>
> No endpoint, credential, vendor, field list, or schedule in this document is approved.

---

## 1. Current state

**Verified:** the only external dependency is Supabase Auth. There is no HR API sync, no WhatsApp provider, no SSO, no webhook, no outbound event stream, no scheduled job, and no email-sending integration. All data is entered manually through the application. Authentication currently uses Supabase Auth magic link and Google OAuth; no password sign-in or Resend configuration exists.

**Proposal:** add integrations only when the company confirms the source system, contract, and owner. Keep every integration behind a server-side adapter so the domain model does not depend on a vendor.

---

## 2. Integration principles

1. **Server-side only.** Secrets never reach the browser.
2. **Idempotent.** Re-running a sync must not duplicate records.
3. **Explicit field ownership.** Each field has one authoritative source.
4. **No silent merges.** Conflicts are queued for a human.
5. **No assignment changes from integrations.** HR data can update resident fields only.
6. **Observable.** Every run stores status, counts, duration, and error summary.
7. **Reversible.** Disabling an integration leaves local data intact.
8. **Least privilege.** Request only the scopes and fields that are needed.

---

## 3. Employee API sync

**Needs company confirmation:** whether an employee API exists, its base URL, authentication, field schema, rate limits, and owner. Do not build against assumptions.

### 3.1 Direction and ownership

| Field | Authoritative source | Sync direction |
| --- | --- | --- |
| `external_id` | HR | HR → app |
| `full_name` | HR | HR → app |
| `nik` | HR | HR → app |
| `email`, `phone` | HR (proposal) | HR → app |
| `gender` | HR | HR → app |
| `employment_type`, `job_role` | HR | HR → app |
| `status`, `joined_at`, `ended_at` | HR | HR → app |
| Accommodation fields | App | Never sent to HR |
| Assignments, roles, audit | App | Never sent to HR |

**Rule:** the app must not write back to HR in the pilot. If write-back is requested later, it needs a separate contract and approval.

### 3.2 Matching

1. Match by `external_id` first.
2. Fall back to normalized NIK only when `external_id` is absent and NIK is unique.
3. Never match by name alone.
4. Ambiguous matches become conflicts; they are not merged.

### 3.3 Conflict handling

A conflict is recorded when the remote value differs from the local value and the field is locally owned or recently edited.

```text
remote change ──► compare ──► same value ──► no-op
                        └──► different ──► conflict queue ──► human decision
```

Conflict record fields: `external_id`, `field_name`, `local_value`, `remote_value`, `status`, `resolution`, `resolved_by`, `created_at`.

Allowed decisions: `accept_remote`, `keep_local`, `ignore`. Every decision is audited. There is no automatic merge.

### 3.4 Run lifecycle

```mermaid
sequenceDiagram
    participant S as Scheduler
    participant A as App API
    participant H as Company HR API
    participant D as Database
    S->>A: start sync run
    A->>H: fetch page (updated_since, cursor)
    H-->>A: records + next cursor
    A->>D: upsert by external_id
    A->>D: record conflicts
    A->>D: update run stats
    A-->>S: run summary
```

Rules:

- Store `started_at`, `finished_at`, `status`, `stats`, and `error_message`.
- Process in pages; commit per page.
- On failure, keep the cursor at the last committed page.
- Retry with backoff on `429` and `5xx`; do not retry `4xx` except `429`.
- Alert after repeated failures.
- A manual “sync now” action is allowed for Super Admin, rate-limited.

### 3.5 Suggested mapping

| Remote field (example) | Local field | Transform |
| --- | --- | --- |
| `employee_id` | `external_id` | Trim |
| `full_name` | `full_name` | Trim, collapse spaces |
| `nik` | `nik` | Digits only; keep leading zeros as text |
| `email` | `email` | Lowercase, validate |
| `phone` | `phone` | Normalize to E.164 where possible |
| `gender` | `gender` | Map to `male`/`female`; unknown → conflict |
| `employment_type` | `employment_type` | Map approved values |
| `job_title` | `job_role` | Keep as display text; not authorization |
| `active` | `status` | Map to `active`/`inactive` |

**Do not guess** remote field names. Replace this table with the confirmed contract.

### 3.6 Failure modes

| Failure | Behaviour |
| --- | --- |
| HR API down | Keep last data; retry later; show stale-sync warning |
| Invalid record | Skip row, record error, continue |
| Duplicate NIK | Conflict queue; no merge |
| Unknown enum value | Conflict; keep local value |
| Rate limited | Back off; resume from cursor |
| Partial page failure | Roll back that page; keep earlier pages |

---

## 4. Identity provider and SSO

**Needs company confirmation:** whether the company has an IdP, which protocol (OIDC/SAML), attribute mapping, MFA policy, and session lifetime.

**Verified current state:** Supabase Auth with email/password. `profiles.id` equals `auth.users.id`; `profiles.role` is a job role, not an application role.

**Proposal:**

1. Keep authentication separate from authorization.
2. If an IdP exists, delegate login and validate tokens server-side.
3. Map IdP groups to application roles only through an explicit, reviewed mapping.
4. Do not auto-create privileged accounts from arbitrary claims.
5. Support a break-glass local Super Admin account, stored and rotated securely.
6. Define logout behaviour: local session only, or single logout if the IdP supports it.

---

## 5. Email notifications via Resend (proposed)

**Needs company confirmation:** provider (Resend), domain verification, budget, templates, consent basis, opt-in/opt-out, retry behavior, delivery guarantees, sensitive-content handling, and whether Resend is used for authentication emails.

**Proposal:** transactional email for application/operational notifications only. In-app notifications are **not** automatically replaced by email. Marketing/broadcast email is out of scope unless the owner explicitly confirms.

Resend is an email-sending API/service, not a general-purpose mailbox provider. Credentials (API key) are server-side secrets and never reach the browser. A sending domain must be verified (DKIM/SPF) before sending from a custom domain. The free plan is quota-limited: 3,000 emails/month and 100 emails/day (sent + received both count; resets at midnight UTC), subject to provider changes. Exceeding quota returns `429`; Resend does not queue or retry blocked emails.

Suggested affected flows:

- Assignment created or changed.
- Move-in reminder.
- Move-out or lease-expiry reminder.
- Maintenance ticket status change (optional).

### 5.1 Delivery model

Use a transactional outbox:

```text
domain event ──► notification_outbox ──► worker ──► Resend ──► status update
```

Rules:

- The domain transaction writes the outbox row; it never calls Resend inline.
- The worker retries with backoff and records attempts.
- Idempotency keys (Resend, 24-hour window) are recommended for safe retries.
- Templates are versioned; avoid unnecessary personal data in message bodies.
- Opt-out is honoured and stored.
- Do not log message bodies or full PII.

### 5.2 Statuses

`queued → sending → sent → failed` (where supported). Resend webhook events include `email.delivered`, `email.failed`, `email.bounced`, `email.suppressed`, and `email.complained`; `delivered` means accepted by the recipient mail server, not necessarily read by the recipient. `read` is not a reliable email signal and should not be promised.

### 5.3 Template variables

Keep the variable set minimal: resident display name, unit/bed label, date, and a neutral reference. Never include NIK, phone, address, or free-text notes.

---

## 6. Media provider

**Proposal:** Cloudinary signed uploads. The API signs the upload after checking permission on the parent entity; the browser uploads directly to Cloudinary; the API stores metadata.

Details, lifecycle, and deletion: [10-media-lifecycle.md](10-media-lifecycle.md).

**Needs company confirmation:** budget, retention, and whether photos may leave the company network.

---

## 7. Email

**Proposal:** optional transactional email via Resend (see section 5) for application/operational notifications. Authentication emails (verification, password reset, magic link) currently go through Supabase Auth; whether Resend sends auth emails is **not decided** and needs company confirmation.

**Needs company confirmation:** whether email is the approved channel and who owns the sending domain.

Do not add email in the pilot unless account invitations are required.

---

## 8. Outbound webhooks

**Proposal:** not in the pilot. Add only when another company system needs event notifications.

If added later:

- Signed payloads (`HMAC` with a rotated secret).
- At-least-once delivery with an idempotency key.
- Retry with backoff and a dead-letter queue.
- Per-subscriber event allowlist.
- No personal data beyond the agreed fields.

---

## 9. Security

| Control | Requirement |
| --- | --- |
| Secrets | Stored in the platform secret manager; never in the repo or browser |
| Transport | TLS; verify certificates |
| Authentication | Short-lived tokens or signed requests |
| Authorization | Least-privilege scopes per integration |
| Input validation | Reject unknown fields and invalid enums |
| Output encoding | Escape before display |
| Logging | Request id, status, counts; no secrets or full PII |
| Rate limiting | Per integration and per endpoint |
| Rotation | Credentials rotated on schedule and after exposure |
| Kill switch | Disable an integration without redeploying the app |

**If a credential was ever exposed in chat, a document, or a commit, treat it as compromised and rotate it.** Removing the text is not enough.

---

## 10. Observability

- One run record per sync, with counts and duration.
- Metrics: success rate, rows processed, conflicts, retries, provider latency.
- Alerts: repeated failure, auth failure, conflict spike, outbox backlog.
- Dashboards: last successful sync per integration.
- Audit: manual sync, conflict resolution, integration enable/disable.

---

## 11. Open questions

1. Does the company have an employee API? Who owns it?
2. What are its auth method, base URL, field schema, and rate limits?
3. Is there a sandbox environment?
4. Which fields are authoritative in HR versus the accommodation app?
5. Does HR need write-back for assignment status?
6. Is there an identity provider? Which protocol and attributes?
7. Do residents get accounts, and do they log in with SSO?
8. Is email via Resend approved? Which domain, budget, and consent basis?
9. Is Resend used for authentication emails, or does Supabase Auth continue to send them?
10. May accommodation photos leave the company network?
11. What retention applies to sync runs, conflicts, and messages?
12. Who is on call when an integration fails?

---

## 12. Links

- Architecture: [04-architecture.md](04-architecture.md)
- Technology decisions: [05-tech-decisions.md](05-tech-decisions.md)
- API contracts: [06-api-contracts.md](06-api-contracts.md)
- Media lifecycle: [10-media-lifecycle.md](10-media-lifecycle.md)
- Security requirements: [01-prd.md](01-prd.md)
- Business view: [05-hosting-integrasi-keamanan.md](../proposal/05-hosting-integrasi-keamanan.md)
