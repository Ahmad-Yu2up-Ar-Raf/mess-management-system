# API Contracts

**Status:** Proposal. No endpoint in this document is implemented.
**Last verified:** 16 December 2026.

> **Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**

---

## 1. Current API surface

**Verified current state:** there is no public REST API. The only route is `/api/auth/callback` for Supabase Auth. All data access happens through Server Components and Server Actions inside Next.js.

**Proposal:** a versioned JSON API at `/api/v1`, consumed by the SPA and, later, by integrations.

---

## 2. Conventions

### 2.1 Base and format

- Base path: `/api/v1`
- Content type: `application/json; charset=utf-8`
- Field naming: `snake_case`
- Dates: `YYYY-MM-DD`; timestamps: ISO 8601 UTC (`2026-12-16T08:00:00Z`)
- IDs: strings in JSON, even when stored as bigint
- Booleans: real booleans, never `"true"`

### 2.2 Headers

| Header | Direction | Purpose |
| --- | --- | --- |
| `Authorization: Bearer <token>` | Request | Authentication |
| `Accept: application/json` | Request | Response format |
| `X-Request-Id` | Request/response | Correlation |
| `Idempotency-Key` | Request | Safe retry of writes |
| `If-Match` | Request | Optimistic concurrency (optional) |
| `X-RateLimit-Remaining` | Response | Rate limit hint |

### 2.3 Success envelope

```json
{
  "data": { "id": "123" },
  "meta": { "request_id": "req_01J..." }
}
```

Lists add pagination metadata:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "per_page": 25,
    "total": 199,
    "request_id": "req_01J..."
  }
}
```

### 2.4 Pagination and filtering

- `page` (default 1), `per_page` (default 25, max 100)
- `sort` = field, prefix `-` for descending (`-created_at`)
- Unknown filters return `422`, not silently ignored
- Filters are documented per endpoint

### 2.5 HTTP status codes

| Code | Meaning |
| --- | --- |
| `200` | Success |
| `201` | Created |
| `204` | Deleted, no body |
| `400` | Malformed request |
| `401` | Missing or invalid authentication |
| `403` | Authenticated but not allowed |
| `404` | Not found or out of scope |
| `409` | Conflict with current state |
| `422` | Validation failure |
| `429` | Rate limited |
| `500` | Unexpected server error |
| `502`/`503` | Dependency unavailable |

### 2.6 Error format

```json
{
  "error": {
    "code": "BED_ALREADY_OCCUPIED",
    "message": "This bed is already occupied.",
    "fields": {},
    "details": { "bed_id": "123" },
    "request_id": "req_01J..."
  }
}
```

**Stable error codes (proposal):**

| Code | HTTP | Meaning |
| --- | --- | --- |
| `VALIDATION_FAILED` | 422 | One or more fields invalid |
| `UNAUTHENTICATED` | 401 | No valid session |
| `FORBIDDEN` | 403 | Not permitted in scope |
| `NOT_FOUND` | 404 | Resource missing or out of scope |
| `BED_ALREADY_OCCUPIED` | 409 | Active assignment exists for bed |
| `RESIDENT_ALREADY_ASSIGNED` | 409 | Active assignment exists for resident |
| `BED_INACTIVE` | 409 | Bed is not active |
| `UNIT_INACTIVE` | 409 | Unit is not active |
| `LEASE_INACTIVE` | 409 | No active lease |
| `GENDER_POLICY_MISMATCH` | 422 | Policy violation |
| `CAPACITY_BELOW_OCCUPANCY` | 409 | Cannot reduce capacity |
| `INVALID_TRANSITION` | 409 | State transition not allowed |
| `DUPLICATE_RESIDENT` | 409 | NIK or external ID already exists |
| `IMPORT_HAS_INVALID_ROWS` | 422 | Commit blocked by invalid rows |
| `MEDIA_UPLOAD_FAILED` | 502 | Provider failure |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Unexpected failure |

### 2.7 Idempotency

- Required for `POST` endpoints that create records or trigger side effects.
- Server stores the key and response for 24 hours.
- Replay with the same key returns the original response.
- Replay with the same key and a different body returns `409`.

### 2.8 Concurrency

- Assignment writes lock the resident and bed rows.
- Optional `If-Match` with an `ETag` prevents lost updates on mutable resources.
- Conflicts return `409` with the current state summary.

### 2.9 Rate limits

| Scope | Limit (proposal) |
| --- | --- |
| General authenticated | 120 requests/minute |
| Writes | 60 requests/minute |
| Import commit | 5 requests/minute |
| Media signature | 30 requests/minute |
| Integration sync | 2 requests/minute |

Limits are starting points; tune after measurement.

---

## 3. Authentication and session

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/auth/login` | Obtain a session or token |
| `POST` | `/auth/logout` | End the session |
| `GET` | `/auth/me` | Current user, roles, scopes, permissions |
| `POST` | `/auth/refresh` | Refresh a token, if token-based |

**Proposal:** if the company provides an identity provider, these endpoints delegate to it and the API only validates tokens.

**`GET /auth/me` response:**

```json
{
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "display_name": "User",
    "roles": [{ "role": "area_admin", "scope_type": "tower", "scope_id": "1" }],
    "permissions": ["unit:read", "assignment:create"]
  },
  "meta": { "request_id": "req_01J..." }
}
```

---

## 4. Towers

| Method | Path | Permission |
| --- | --- | --- |
| `GET` | `/towers` | `tower:read` |
| `POST` | `/towers` | `tower:create` |
| `GET` | `/towers/{id}` | `tower:read` |
| `PATCH` | `/towers/{id}` | `tower:update` |
| `DELETE` | `/towers/{id}` | `tower:archive` |

**Create request:**

```json
{
  "code": "H",
  "name": "Tower H",
  "address": "Jakarta",
  "status": "active"
}
```

**Rules:** `code` unique; archive blocked when active assignments exist.

---

## 5. Units and leases

| Method | Path | Permission |
| --- | --- | --- |
| `GET` | `/units?tower_id=&status=&page=` | `unit:read` |
| `POST` | `/units` | `unit:create` |
| `GET` | `/units/{id}` | `unit:read` |
| `PATCH` | `/units/{id}` | `unit:update` |
| `DELETE` | `/units/{id}` | `unit:archive` |
| `GET` | `/units/{id}/leases` | `lease:read` |
| `POST` | `/units/{id}/leases` | `lease:create` |
| `PATCH` | `/leases/{id}` | `lease:update` |
| `POST` | `/leases/{id}/close` | `lease:close` |

**Unit create:**

```json
{
  "tower_id": "1",
  "code": "H-1203",
  "unit_number": "1203",
  "floor": 12,
  "gender_policy": "mixed",
  "status": "active"
}
```

**Lease create:**

```json
{
  "lease_number": "LEASE-2027-001",
  "start_date": "2027-01-01",
  "end_date": "2027-12-31"
}
```

**Rules:** `end_date` must be after `start_date`; overlapping active leases on the same unit are rejected.

---

## 6. Bedrooms and beds

| Method | Path | Permission |
| --- | --- | --- |
| `GET` | `/units/{id}/bedrooms` | `bedroom:read` |
| `POST` | `/units/{id}/bedrooms` | `bedroom:create` |
| `PATCH` | `/bedrooms/{id}` | `bedroom:update` |
| `DELETE` | `/bedrooms/{id}` | `bedroom:archive` |
| `GET` | `/bedrooms/{id}/beds` | `bed:read` |
| `POST` | `/bedrooms/{id}/beds` | `bed:create` |
| `PATCH` | `/beds/{id}` | `bed:update` |
| `DELETE` | `/beds/{id}` | `bed:archive` |

**Bed create:**

```json
{
  "code": "A-01",
  "bunk_position": "lower",
  "status": "active"
}
```

**Rules:** capacity is derived; deactivating a bed with an active assignment returns `409`.

---

## 7. Residents

| Method | Path | Permission |
| --- | --- | --- |
| `GET` | `/residents?query=&status=&employment_type=&page=` | `resident:read` |
| `POST` | `/residents` | `resident:create` |
| `GET` | `/residents/{id}` | `resident:read` |
| `PATCH` | `/residents/{id}` | `resident:update` |
| `DELETE` | `/residents/{id}` | `resident:archive` |
| `GET` | `/residents/me` | `resident:read_self` |

**Create request:**

```json
{
  "external_id": "EMP-001",
  "full_name": "Example Resident",
  "nik": "3171...",
  "email": "resident@example.com",
  "phone": "+62812...",
  "gender": "male",
  "employment_type": "intern",
  "status": "active",
  "joined_at": "2026-12-01"
}
```

**Rules:**

- `nik` and `external_id` unique when present.
- Personal fields require `resident:read_personal`.
- Lists never include personal fields by default.
- Archiving is blocked while an active assignment exists.

---

## 8. Assignments

| Method | Path | Permission |
| --- | --- | --- |
| `GET` | `/assignments?resident_id=&bed_id=&status=&page=` | `assignment:read` |
| `POST` | `/assignments` | `assignment:create` |
| `GET` | `/assignments/{id}` | `assignment:read` |
| `POST` | `/assignments/{id}/transfer` | `assignment:transfer` |
| `POST` | `/assignments/{id}/move-out` | `assignment:move_out` |
| `POST` | `/assignments/{id}/extend` | `assignment:extend` |
| `POST` | `/assignments/{id}/cancel` | `assignment:create` |

### 8.1 Create

```json
{
  "resident_id": "42",
  "bed_id": "123",
  "started_at": "2026-12-21",
  "planned_end_at": "2027-06-30",
  "note": "New intern placement"
}
```

**`201` response:**

```json
{
  "data": {
    "id": "900",
    "resident_id": "42",
    "bed_id": "123",
    "status": "active",
    "started_at": "2026-12-21",
    "planned_end_at": "2027-06-30",
    "ended_at": null
  },
  "meta": { "request_id": "req_01J..." }
}
```

**Conflicts:** `BED_ALREADY_OCCUPIED`, `RESIDENT_ALREADY_ASSIGNED`, `BED_INACTIVE`, `UNIT_INACTIVE`, `LEASE_INACTIVE`, `GENDER_POLICY_MISMATCH`.

### 8.2 Transfer

```json
{
  "target_bed_id": "124",
  "effective_date": "2027-01-15",
  "reason": "Room renovation"
}
```

**Response:** both assignments.

```json
{
  "data": {
    "closed": { "id": "900", "status": "transferred", "ended_at": "2027-01-15" },
    "created": { "id": "901", "status": "active", "started_at": "2027-01-15" }
  },
  "meta": { "request_id": "req_01J..." }
}
```

**Rules:** atomic; no gap; target bed must be free.

### 8.3 Move-out

```json
{
  "effective_date": "2027-02-01",
  "reason": "Employment ended"
}
```

**Rules:** closes the assignment; never deletes.

### 8.4 Extend

```json
{
  "planned_end_at": "2027-09-30",
  "reason": "Contract extended"
}
```

**Rules:** new date must be after the current planned end; audit recorded.

---

## 9. Occupancy and reports

| Method | Path | Permission |
| --- | --- | --- |
| `GET` | `/occupancy?tower_id=&unit_id=&as_of=` | `report:read` |
| `GET` | `/reports/expiring?days=30` | `report:read` |
| `GET` | `/reports/occupancy.{csv,xlsx}` | `report:export` |

**Occupancy response (summary):**

```json
{
  "data": {
    "as_of": "2026-12-16",
    "towers": [
      {
        "tower_id": "1",
        "units": 12,
        "beds_active": 48,
        "beds_occupied": 40,
        "beds_available": 8,
        "occupancy_rate": 0.833
      }
    ]
  },
  "meta": { "request_id": "req_01J..." }
}
```

**Rules:** derived from active assignments; scope applied; export logged.

---

## 10. Facilities and rules

| Method | Path | Permission |
| --- | --- | --- |
| `GET` | `/facilities?unit_id=&bedroom_id=&bed_id=` | `facility:read` |
| `POST` | `/facilities` | `facility:create` |
| `PATCH` | `/facilities/{id}` | `facility:update` |
| `DELETE` | `/facilities/{id}` | `facility:archive` |
| `GET` | `/rules?unit_id=&active_on=` | `rule:read` |
| `POST` | `/rules` | `rule:create` |
| `PATCH` | `/rules/{id}` | `rule:update` |

**Facility create:**

```json
{
  "unit_id": "10",
  "bedroom_id": null,
  "bed_id": null,
  "name": "Air conditioner",
  "condition": "good"
}
```

**Rule create:**

```json
{
  "unit_id": "10",
  "title": "Quiet hours",
  "body": "No loud noise after 22:00.",
  "effective_from": "2027-01-01",
  "effective_to": null
}
```

---

## 11. Room leaders and duties

| Method | Path | Permission |
| --- | --- | --- |
| `GET` | `/bedrooms/{id}/leaders` | `room_leader:read` |
| `POST` | `/bedrooms/{id}/leaders` | `room_leader:appoint` |
| `POST` | `/leaders/{id}/end` | `room_leader:end` |
| `GET` | `/duties?bedroom_id=&date=` | `duty:read` |
| `POST` | `/duties` | `duty:create` |
| `PATCH` | `/duties/{id}` | `duty:update` |
| `POST` | `/duties/{id}/complete` | `duty:complete` |

**Rules:** one active leader per bedroom; leader must be an active resident of that bedroom.

---

## 12. Maintenance

| Method | Path | Permission |
| --- | --- | --- |
| `GET` | `/maintenance?status=&assignee_id=&page=` | `maintenance:read` |
| `POST` | `/maintenance` | `maintenance:create` |
| `GET` | `/maintenance/{id}` | `maintenance:read` |
| `PATCH` | `/maintenance/{id}` | `maintenance:update` |
| `POST` | `/maintenance/{id}/assign` | `maintenance:assign` |
| `POST` | `/maintenance/{id}/transition` | `maintenance:update` |
| `POST` | `/maintenance/{id}/close` | `maintenance:close` |

**Transition request:**

```json
{
  "to": "in_progress",
  "note": "Technician dispatched"
}
```

**Allowed transitions:** `open → in_progress`, `in_progress → on_hold`, `on_hold → in_progress`, `in_progress → resolved`, `resolved → closed`, `resolved → reopened`, `reopened → in_progress`.

---

## 13. Media

| Method | Path | Permission |
| --- | --- | --- |
| `POST` | `/media/sign` | `media:upload` |
| `POST` | `/media` | `media:upload` |
| `GET` | `/media?entity_type=&entity_id=` | `media:read` |
| `DELETE` | `/media/{id}` | `media:delete` |

**Signature request:**

```json
{
  "entity_type": "maintenance_ticket",
  "entity_id": "500",
  "content_type": "image/jpeg",
  "size": 1048576
}
```

**Signature response:**

```json
{
  "data": {
    "upload_url": "https://api.cloudinary.com/v1_1/...",
    "fields": { "signature": "...", "timestamp": 1766000000 },
    "expires_in": 300
  }
}
```

**Rules:** the server checks permission on the parent entity; the client never receives the API secret.

Details: [10-media-lifecycle.md](10-media-lifecycle.md).

---

## 14. Imports

| Method | Path | Permission |
| --- | --- | --- |
| `POST` | `/imports` | `import:create` |
| `POST` | `/imports/{id}/preview` | `import:create` |
| `POST` | `/imports/{id}/commit` | `import:commit` |
| `GET` | `/imports/{id}` | `import:read` |
| `GET` | `/imports/{id}/errors` | `import:read` |

**Create:** multipart upload with `type` (`towers`, `units`, `bedrooms`, `beds`, `residents`) and `file`.

**Preview response:**

```json
{
  "data": {
    "batch_id": "77",
    "counts": { "total": 120, "valid": 110, "invalid": 6, "conflict": 4 },
    "mapping": { "Nama": "full_name", "NIK": "nik" },
    "sample_errors": [
      { "row": 12, "field": "nik", "code": "DUPLICATE_NIK" }
    ]
  }
}
```

**Commit request:**

```json
{
  "resolution": "skip_conflicts",
  "approved_rows": [1, 2, 3, 4]
}
```

**Rules:** idempotent per batch; never creates assignments; errors downloadable.

---

## 15. Integration

| Method | Path | Permission |
| --- | --- | --- |
| `POST` | `/integrations/employees/sync` | `integration:sync` |
| `GET` | `/integrations/conflicts` | `integration:review_conflict` |
| `POST` | `/integrations/conflicts/{id}/resolve` | `integration:review_conflict` |

**Resolve request:**

```json
{
  "decision": "accept",
  "note": "Verified with HR"
}
```

**Rules:** sync updates approved fields only; conflicts never merge automatically; assignments and roles untouched.

Details: [09-integrations.md](09-integrations.md).

---

## 16. Audit

| Method | Path | Permission |
| --- | --- | --- |
| `GET` | `/audit?entity_type=&entity_id=&actor_id=&from=&to=&page=` | `audit:read` |

**Response item:**

```json
{
  "id": "1001",
  "actor_id": "uuid",
  "entity_type": "assignment",
  "entity_id": "900",
  "action": "transfer",
  "before": { "bed_id": "123" },
  "after": { "bed_id": "124" },
  "created_at": "2026-12-16T08:00:00Z",
  "request_id": "req_01J..."
}
```

Audit records are append-only and never include secrets or full personal records.

---

## 17. Open contracts

The following cannot be finalized without company input:

1. Employee API: base URL, auth, field list, rate limits, error format.
2. Email provider (Resend): domain verification, templates, sender identity, cost, opt-in rules, quota limits.
3. Identity provider: SSO protocol, attribute mapping, logout behaviour.
4. Hosting: base URL, TLS, network restrictions.
5. Retention: how long audit, media, imports, and personal data are kept.

---

## 18. Links

- Requirements: [01-prd.md](01-prd.md)
- Flows: [03-user-flows.md](03-user-flows.md)
- Architecture: [04-architecture.md](04-architecture.md)
- Database: [07-database.md](07-database.md)
- Integrations: [09-integrations.md](09-integrations.md)
