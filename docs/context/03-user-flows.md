# User Flows and State Transitions

**Status:** Proposal. Flows describe intended behaviour, not current implementation.
**Last verified:** 16 December 2026.

> **Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**

---

## 1. Actors and entry points

| Actor | Entry | Main flow |
| --- | --- | --- |
| Super Admin | `/dashboard` | Configure, manage users, review audit |
| Area/Unit Admin | Scoped dashboard | Master data, residents, assignments, reports |
| Facilities | Maintenance queue | Triage, work, close tickets |
| Room Leader | Bedroom view | Duty schedule, condition reports |
| Resident | Resident portal | Own accommodation, rules, schedule, report a problem |
| Auditor | Read-only reports | Inspect history |
| Integration | API | Sync employee fields |

**Verified current state:** sign-in, sign-up, onboarding, and a dashboard exist. Role-based menus, resident portal, maintenance, import, and integration do not.

---

## 2. Authentication and onboarding

**Preconditions:** user exists in the identity provider.

1. User signs in.
2. Server validates the session.
3. Server loads application grants.
4. If no active grant: show "access not granted" and stop.
5. If profile is incomplete: redirect to onboarding.
6. Otherwise: redirect to the role-appropriate dashboard.

**Failure paths:**

- Expired session → sign-in with return path.
- Revoked grant → deny, do not fall back to a default role.
- Incomplete profile → onboarding only; no data access.

**Postcondition:** session active; every later request re-checks authorization.

---

## 3. Master data setup

**Preconditions:** `super_admin` or scoped admin.

```mermaid
flowchart TD
    A["Create tower"] --> B["Create unit under tower"]
    B --> C["Record lease dates"]
    C --> D["Create bedroom"]
    D --> E["Create beds and bunk positions"]
    E --> F["Mark unusable beds inactive"]
    F --> G["Capacity derived from active beds"]
```

**Rules:**

- A unit cannot exist without a tower.
- A bedroom cannot exist without a unit.
- A bed cannot exist without a bedroom.
- Codes are unique within their parent.
- Deactivating a bed does not delete its history.

**Failure paths:**

- Duplicate code → `409` with the conflicting code.
- Archive a location with an active assignment → `409` with the residents involved.
- Lease end before lease start → `422`.

---

## 4. Resident intake

### 4.1 Manual

1. Admin opens "Add resident".
2. Enters identity, contact, employment type, status, join date, optional end date.
3. Server validates required fields and uniqueness of NIK/external ID.
4. Resident is created; audit entry written.

### 4.2 Import

```mermaid
flowchart TD
    A["Upload CSV or XLSX"] --> B["Map columns"]
    B --> C["Validate rows"]
    C --> D["Detect duplicates"]
    D --> E["Preview: valid, invalid, conflict"]
    E --> F{"Approve?"}
    F -->|No| G["Nothing written"]
    F -->|Yes| H["Commit approved rows"]
    H --> I["Error report and audit"]
```

**Rules:**

- Import never creates assignments.
- Re-importing the same file must not duplicate records.
- Invalid rows are reported, not silently skipped.
- Commit is all-or-nothing per approved batch.

**Failure paths:**

- Unknown reference (e.g. unit code) → row marked invalid.
- Duplicate within file → both rows flagged.
- Duplicate against database → conflict, requires a decision.
- File too large → reject before parsing.

---

## 5. Assignment

**Preconditions:** resident is active and unassigned; bed is active and free; unit and lease are active.

```mermaid
flowchart TD
    A["Select resident"] --> B["Select tower, unit, bedroom, bed"]
    B --> C{"Bed free and active?"}
    C -->|No| D["409: bed unavailable"]
    C -->|Yes| E{"Resident already assigned?"}
    E -->|Yes| F["409: resident already assigned"]
    E -->|No| G{"Gender and stay policy satisfied?"}
    G -->|No| H["Reject with reason; exception needs approval"]
    G -->|Yes| I["Lock resident and bed rows"]
    I --> J["Create assignment"]
    J --> K["Audit entry"]
    K --> L["Occupancy updated"]
```

**Steps:**

1. Admin searches for an unassigned resident.
2. Admin chooses a bed from the list or floor plan.
3. Admin enters start date and optional planned end date.
4. System shows a confirmation summary.
5. Admin confirms.
6. Server locks rows, re-validates, and creates the assignment.

**Failure paths:**

- Bed taken between selection and confirmation → `409`; show alternatives.
- Resident assigned concurrently → `409`.
- Inactive bed/unit/lease → `409` with the exact reason.
- Policy mismatch → `422`; exception requires a named approver.

**Postcondition:** one active assignment; bed occupied; audit entry; occupancy view updated.

---

## 6. Transfer

**Preconditions:** active assignment; target bed available.

```mermaid
flowchart TD
    A["Open resident"] --> B["Choose transfer"]
    B --> C["Select target bed and effective date"]
    C --> D{"Target available?"}
    D -->|No| E["409 and alternatives"]
    D -->|Yes| F["Confirmation summary"]
    F --> G{"Confirm?"}
    G -->|No| A
    G -->|Yes| H["Begin transaction"]
    H --> I["Close old assignment: transferred"]
    I --> J["Create new assignment: active or scheduled"]
    J --> K["Audit old and new"]
    K --> L["Commit"]
```

**Rules:**

- Old assignment status becomes `transferred`.
- New assignment starts on the effective date.
- No gap is allowed: the new start must equal or precede the old end.
- If any step fails, the transaction rolls back.

**Pilot ceiling:** transfers take effect immediately or with a past/current date. Future-dated transfers that leave the old assignment active until a later date need a scheduler and are **out of pilot scope**.

**Failure paths:**

- Target becomes unavailable → rollback; old assignment remains active.
- Effective date before the old start date → `422`.
- Same bed as current → `422`.

---

## 7. Move-out

**Preconditions:** active assignment.

1. Admin opens the resident.
2. Chooses "Move out".
3. Enters effective date and reason.
4. Confirms.
5. Server closes the assignment with `status = completed`, `ended_at`, and `end_reason`.
6. Bed becomes available.
7. Audit entry written.

**Rules:**

- No deletion.
- If the resident is a room leader, leadership ends.
- If the resident has a login, decide whether to disable it (**needs confirmation**).
- Overdue planned end does not auto-move-out.

**Failure paths:**

- Date before start → `422`.
- Assignment already closed → `409`.

---

## 8. Expiry review

```mermaid
flowchart TD
    A["Active assignment"] --> B{"Planned end passed?"}
    B -->|No| C["Remain active"]
    B -->|Yes| D["Appears in action list"]
    D --> E["Admin reviews"]
    E --> F{"Decision"}
    F -->|Extend| G["Update planned end and reason"]
    F -->|Move out| H["Close assignment"]
    F -->|Transfer| I["Run transfer flow"]
    G --> C
    H --> J["Bed available"]
    I --> J
```

**Rules:** warnings only; no automatic eviction. Lease expiry follows the same pattern.

---

## 9. Room leader and duty schedule

1. Admin selects an active resident of the bedroom.
2. Admin appoints them with a start and optional end date.
3. System rejects a second active leader.
4. Leader creates duties for the bedroom.
5. Residents see their own duties.
6. Leader marks a duty complete or reports an issue.
7. Transfer or move-out ends leadership automatically.

**Failure paths:**

- Appointing a resident from another bedroom → `422`.
- Appointing an inactive resident → `422`.
- Completing an already completed duty → `409`.

**Needs company confirmation:** appointment method and whether duties are mandatory.

---

## 10. Maintenance

```mermaid
flowchart TD
    A["Reporter creates ticket"] --> B["Attach location and photos"]
    B --> C["Status: open"]
    C --> D["Facilities assigns handler"]
    D --> E["Status: in_progress"]
    E --> F{"Resolved?"}
    F -->|No| G["Status: on_hold with reason"]
    G --> E
    F -->|Yes| H["Record resolution"]
    H --> I["Status: resolved"]
    I --> J["Close or reopen"]
```

**Rules:**

- Transitions: `open → in_progress → resolved → closed`; `in_progress → on_hold → in_progress`; `resolved → reopened → in_progress`.
- Every transition records actor and timestamp.
- If the bed must be vacated, use the transfer flow; do not change bed status silently.
- Photos follow the media lifecycle.

**Needs company confirmation:** priorities and SLA.

---

## 11. Media upload

1. User selects a parent record and a file.
2. Client requests an upload signature.
3. Server checks permission and file policy, returns a short-lived signature.
4. Client uploads directly to the media provider.
5. Client reports the asset id to the server.
6. Server verifies and links the asset; status becomes `active`.
7. If step 6 fails, the asset stays `pending` and is swept later.

**Failure paths:**

- Invalid type or size → reject before upload.
- Upload succeeds, link fails → retry; do not store a fake URL.
- Link succeeds, upload fails → cannot happen if the server verifies the asset id.
- Unauthorized parent → `403`.

---

## 12. Floor plan and drag-and-drop

**Floor plan:**

1. Admin selects a unit.
2. System resolves the template for its unit type.
3. Plan renders bedrooms and beds with status.
4. Clicking or pressing Enter on a bed opens detail.
5. A list view provides the same information.

**Drag-and-drop:**

1. Board shows unassigned residents and free beds within scope.
2. Admin drags a resident to a bed, or uses "Place" on the resident.
3. Confirmation shows resident, unit, bedroom, bed, start date.
4. Server validates and writes.
5. On failure, UI reverts and announces the reason.

**Rules:** drag is never the only method; targets are at least 44px; focus is visible; live regions announce success and failure.

---

## 13. Integration sync

1. Job fetches employee records from the company API.
2. Records are matched by `external_id`.
3. Approved fields update.
4. Unmatched or conflicting records become review items.
5. Admin accepts, rejects, or defers each item.
6. Sync log records counts, errors, and decisions.
7. Assignments and roles are never touched.

**Failure paths:**

- API unavailable → job fails, retries with backoff, alerts.
- Schema drift → validation rejects the batch; no partial writes.
- Duplicate external IDs in source → conflict, no merge.

---

## 14. Assignment state model

| Status | Meaning | Allowed next states |
| --- | --- | --- |
| `scheduled` | Reserved, not yet checked in | `active`, `cancelled` |
| `active` | Currently occupying | `transferred`, `completed` |
| `transferred` | Closed because of a move | terminal |
| `completed` | Closed because the resident left | terminal |
| `cancelled` | Scheduled assignment cancelled | terminal |

**Proposal:** a partial unique index covers `scheduled` and `active` together, so a bed cannot be reserved twice. Consequence: non-overlapping future reservations for the same bed are not supported in the pilot. If the company needs them, add a date-range exclusion constraint and a scheduler.

---

## 15. Reporting and audit

1. Authorized user opens a report.
2. Selects filters (tower, unit, status, date).
3. Server applies scope and returns aggregates.
4. User exports; export respects the same scope.
5. Auditor opens the audit log and filters by entity, actor, and date.

**Rules:** reports derive from active data; stored status fields are never the source of truth; exports are logged.

---

## 16. Links

- Requirements: [01-prd.md](01-prd.md)
- Roles: [02-roles-permissions.md](02-roles-permissions.md)
- API: [06-api-contracts.md](06-api-contracts.md)
- Database: [07-database.md](07-database.md)
- Design and accessibility: [11-design-system.md](11-design-system.md)
