# Product Requirements Document

**Status:** Proposal. Not approved, not scheduled, not budgeted.
**Last verified:** 16 December 2026.
**Canonical for:** product requirements, business rules, edge cases, acceptance criteria.

> **Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**

---

## 1. Problem

**Verified current state:** the application stores `mess`, `rooms`, and `employes`. A resident has one `roomId` and no history. There are no bedrooms, beds, leases, move-in/out dates, facilities, maintenance, imports, media, audit log, or integration.

**User-provided, unverified:** the company lacks a unified system for managing employee and intern accommodation, so records are fragmented and prone to drift.

**Consequences that follow from the verified model:**

1. Capacity is not tied to physical beds, so occupancy can be wrong.
2. A transfer overwrites the previous unit, so history is lost.
3. Nobody can answer "who lives where, since when, until when" from the data.
4. Manual entry creates duplicate employee records.
5. Critical changes leave no audit trail.
6. Authorization depends on application code because the database connection bypasses RLS.

---

## 2. Goals, non-goals, anti-goals

### 2.1 Goals

1. One source of truth for towers, units, bedrooms, beds, residents, and assignments.
2. Recorded move-in, transfer, move-out, and extension.
3. Accurate capacity and occupancy at tower, unit, bedroom, and bed level.
4. Less duplicate entry through validated import and read-only integration.
5. Structured facility, rule, room-leader, duty, and maintenance operations.
6. Reliable reports for management.
7. Access limited by role and scope.

### 2.2 Non-goals

- Rent billing or resident payments.
- Payroll, attendance, or biometrics.
- Native mobile applications.
- Employment law or contract management.
- Accounting and financial reporting.
- Recruitment or performance review.
- Replacing the company HR system.

### 2.3 Anti-goals

The project fails even if it ships, when:

- occupancy reported by the system disagrees with the beds actually occupied;
- a transfer or move-out can happen without a trace;
- a user can see or change data outside their scope;
- the team has to maintain two conflicting sources of occupancy;
- the system requires a vendor that the company has not approved;
- the pilot cannot run without reconstructing data nobody has verified.

---

## 3. Success measures

All targets are **Proposal**; baselines are not yet measured.

| Measure | Target | Method |
| --- | --- | --- |
| Active assignments traceable to a bed | 100% | Data quality query |
| Active units without bed configuration | 0 | Configuration check |
| Transfers without history | 0 | Assignment audit |
| Duplicate residents by NIK/external ID | 0 | Duplicate report |
| Double-booked beds | 0 | Constraint test |
| Monthly occupancy report | Available without manual rework | Report test |
| Check-in processing time | Lower than manual baseline | Timed pilot |
| User satisfaction | Set after pilot | Pilot survey |

---

## 4. Personas

| Persona | Need | Primary surface |
| --- | --- | --- |
| Super Admin | Configure everything; manage users and roles | Admin settings, all data |
| Area Admin | Manage units, residents, assignments in one area | Scoped dashboard |
| Unit Admin | Manage residents and assignments in one unit | Scoped unit view |
| Facilities Staff | Resolve facility and maintenance issues | Maintenance queue |
| Room Leader | Schedule duties; report conditions | Bedroom view |
| Resident | See own accommodation, rules, schedule; report problems | Resident portal |
| Auditor | Inspect data and history without changes | Read-only reports and audit |
| Integration Service | Sync employee fields only | API |

Full matrix: [02-roles-permissions.md](02-roles-permissions.md).

---

## 5. Functional requirements

Priority: **M** must (pilot), **S** should, **C** could, **W** won't (for now).

### 5.1 Location master data

| ID | Requirement | Priority | Acceptance |
| --- | --- | --- | --- |
| LOC-01 | Create, read, update, archive towers with unique code | M | Tower appears once; duplicate code rejected |
| LOC-02 | Manage units under a tower, including floor, unit number, status, and gender policy | M | Unit cannot exist without a tower |
| LOC-03 | Record unit leases with start/end dates and status | M | Active lease is visible on the unit |
| LOC-04 | Manage bedrooms under a unit | M | Bedroom cannot exist without a unit |
| LOC-05 | Manage beds under a bedroom, including bunk position and status | M | Bed cannot exist without a bedroom |
| LOC-06 | Derive unit and bedroom capacity from active beds | M | Capacity changes when a bed is deactivated |
| LOC-07 | Prevent hard deletion of locations with active assignments | M | Delete returns conflict |
| LOC-08 | Reusable floor-plan templates per unit type | S | One template applies to multiple units |

### 5.2 Residents

| ID | Requirement | Priority | Acceptance |
| --- | --- | --- | --- |
| EMP-01 | Create, read, update, archive residents | M | Resident is searchable by name |
| EMP-02 | Record employment type, status, join date, end date | M | Status filters work |
| EMP-03 | Reject duplicate NIK or external ID | M | Duplicate returns conflict |
| EMP-04 | Keep residents after they leave; close assignments instead of deleting | M | Former resident remains in history |
| EMP-05 | Restrict personal data to authorized roles | M | Resident cannot see another resident |
| EMP-06 | Import residents from CSV/XLSX with preview | S | Valid rows committed; invalid rows reported |
| EMP-07 | Sync resident fields from the employee API | C | Approved fields update; assignments unchanged |

### 5.3 Assignment lifecycle

| ID | Requirement | Priority | Acceptance |
| --- | --- | --- | --- |
| ASG-01 | Assign a resident to an available bed | M | Bed becomes occupied; history created |
| ASG-02 | Reject a second open assignment (scheduled or active) for the same resident | M | Conflict returned |
| ASG-03 | Reject a second open assignment (scheduled or active) for the same bed | M | Conflict returned |
| ASG-04 | Reject assignment to inactive bed, inactive unit, or inactive lease unless an approved exception is recorded | M | Conflict returned with reason |
| ASG-05 | Transfer: close old assignment and create new one atomically | M | Both records linked by time; no gap |
| ASG-06 | Move-out: close assignment with date and reason; never delete | M | Bed becomes available |
| ASG-07 | Record planned end date and flag overdue assignments | M | Overdue list populated |
| ASG-08 | Record extension with reason | S | Planned end updated; audit recorded |
| ASG-09 | Schedule future move-in | S | Status `scheduled` until confirmed |
| ASG-10 | Apply gender and stay policy | M | Mismatch rejected unless exception recorded |

### 5.4 Facilities and rules

| ID | Requirement | Priority | Acceptance |
| --- | --- | --- | --- |
| FAC-01 | Record facilities on unit, bedroom, or bed | S | Facility shows on the correct level |
| FAC-02 | Record facility condition | S | Condition visible in detail |
| FAC-03 | Record rules with effective dates | S | Old rules remain readable |
| FAC-04 | Link a damaged facility to a maintenance ticket | S | Ticket references the facility |

### 5.5 Room leaders and duty schedules

| ID | Requirement | Priority | Acceptance |
| --- | --- | --- | --- |
| LED-01 | Appoint one active room leader per bedroom | S | Second active leader rejected |
| LED-02 | Record leadership term | S | Term end visible |
| LED-03 | End leadership when the leader transfers or leaves | S | Leadership closed automatically |
| LED-04 | Create duty schedules per bedroom | S | Schedule visible to residents |
| LED-05 | Mark duty complete or report an issue | S | Status history kept |

### 5.6 Import and export

| ID | Requirement | Priority | Acceptance |
| --- | --- | --- | --- |
| IMP-01 | Upload CSV/XLSX and map columns | S | Mapping saved per batch |
| IMP-02 | Validate types, formats, enums, and references | S | Invalid rows listed with reasons |
| IMP-03 | Detect duplicates within the file and against the database | S | Conflicts listed before commit |
| IMP-04 | Commit only approved rows; never create assignments | S | Assignment count unchanged |
| IMP-05 | Make import idempotent | S | Re-import does not duplicate |
| IMP-06 | Export filtered reports to Excel/CSV | S | Export matches on-screen filters |

### 5.7 Floor plan and drag-and-drop

| ID | Requirement | Priority | Acceptance |
| --- | --- | --- | --- |
| LAY-01 | Render a reusable floor plan per unit type | S | Same template renders on multiple units |
| LAY-02 | Show bed status with text and color | S | Legend available |
| LAY-03 | Open bed detail on click or keyboard | S | Detail respects permissions |
| LAY-04 | Provide a list alternative | S | All beds reachable without the plan |
| DND-01 | Drag residents onto beds | S | Confirmation required |
| DND-02 | Provide a keyboard and button alternative | S | Assignment possible without drag |
| DND-03 | Roll back optimistic UI on server rejection | S | Error announced |
| DND-04 | Never expose out-of-scope residents on the board | S | Scoped data only |

### 5.8 Media

| ID | Requirement | Priority | Acceptance |
| --- | --- | --- | --- |
| MED-01 | Upload images for units, bedrooms, beds, facilities, tickets | S | Image linked to parent |
| MED-02 | Validate type and size | S | Invalid file rejected |
| MED-03 | Restrict access by parent permissions | S | Unauthorized URL rejected |
| MED-04 | Track asset lifecycle | S | Orphans identifiable |
| MED-05 | Delete or sweep removed assets | S | No unbounded orphan growth |

### 5.9 Maintenance

| ID | Requirement | Priority | Acceptance |
| --- | --- | --- | --- |
| MNT-01 | Create a ticket with title, description, priority, location | S | Ticket number returned |
| MNT-02 | Attach photos | S | Photos visible to authorized users |
| MNT-03 | Assign a handler | S | Assignee visible |
| MNT-04 | Enforce status transitions | S | Invalid transition rejected |
| MNT-05 | Record resolution and closure | S | Closed ticket keeps history |
| MNT-06 | Link bed out-of-service to transfer flow | S | Resident moved with history |

### 5.10 Notifications

| ID | Requirement | Priority | Acceptance |
| --- | --- | --- | --- |
| NOT-01 | Send optional email notifications via Resend (proposed) | C | Test email sent |
| NOT-02 | Record opt-in and opt-out | C | Opt-out stops emails |
| NOT-03 | Use approved templates and minimal data | C | Email contains only required fields |
| NOT-04 | Retry failed sends and record status | C | Failure visible in outbox |
| NOT-05 | Provide in-app notifications as a cheaper alternative | S | Notification visible in app |

### 5.11 Reports and audit

| ID | Requirement | Priority | Acceptance |
| --- | --- | --- | --- |
| RPT-01 | Occupancy by tower, unit, bedroom, bed | M | Numbers match active assignments |
| RPT-02 | Residents leaving in 30/60/90 days | M | Filter works |
| RPT-03 | Export report | S | Export respects scope |
| RPT-04 | Occupancy trend | C | Trend uses stored history |
| AUD-01 | Log assignment, transfer, move-out, role change, deletion, import | M | Actor, time, entity, action recorded |
| AUD-02 | Make audit read-only for normal users | M | Update attempt rejected |
| AUD-03 | Allow auditors to filter audit by entity and date | S | Filter works |

### 5.12 Identity and access

| ID | Requirement | Priority | Acceptance |
| --- | --- | --- | --- |
| IAM-01 | Authenticate users | M | Session required for all protected routes |
| IAM-02 | Assign application roles separately from job roles | M | Changing job role does not change permissions |
| IAM-03 | Scope admins to towers/units | M | Out-of-scope access denied |
| IAM-04 | Enforce authorization server-side | M | Direct API call denied |
| IAM-05 | Add RLS as a second layer with a non-superuser database role | S | RLS applies to app connection |
| IAM-06 | Support SSO/MFA if required | C | Login policy enforced |

---

## 6. Business rules

| ID | Rule | Status |
| --- | --- | --- |
| BR-01 | A resident has at most one open assignment (scheduled or active). | Proposal |
| BR-02 | A bed has at most one open assignment (scheduled or active). | Proposal |
| BR-03 | Assignment requires an active bed in an active unit with an active lease, unless an approved exception is recorded. | Proposal |
| BR-04 | Unit and bedroom capacity derive from active beds. | Proposal |
| BR-05 | Locations with active assignments cannot be hard-deleted. | Proposal |
| BR-06 | Transfer closes the old assignment and creates a new one in one transaction. | Proposal |
| BR-07 | Move-out closes the assignment; it never deletes it. | Proposal |
| BR-08 | Inactive residents are not deleted automatically; their assignments must be closed with a reason. | Proposal |
| BR-09 | An overdue planned end raises a warning; it does not auto-evict. | Proposal |
| BR-10 | An expiring lease raises a warning; it does not auto-evict. | Proposal |
| BR-11 | Capacity cannot be reduced below active occupancy without a relocation plan. | Proposal |
| BR-12 | Import is for master data only and cannot create assignments. | Proposal |
| BR-13 | Integration cannot change assignments, roles, or financial data. | Proposal |
| BR-14 | Critical changes are recorded in the audit log. | Proposal |
| BR-15 | Gender policy is enforced per unit or bedroom. | Needs company confirmation |
| BR-16 | Maximum stay and extension limits are enforced. | Needs company confirmation |
| BR-17 | Exceptions require a named approver and a recorded reason. | Proposal |

---

## 7. Edge cases

| Case | Expected handling |
| --- | --- |
| Two admins assign the same bed simultaneously | Row lock + partial unique index + `409 Conflict` |
| Two transfers on the same day | Order by timestamp; close old, create new |
| Resident leaves the company but assignment is active | Flag for action; admin closes assignment |
| Unit is re-leased before the previous resident leaves | Block or require an explicit decision; show conflict |
| Bed capacity is reduced while occupied | Reject; require relocation |
| Bed breaks while occupied | Create maintenance ticket; move resident with history |
| Gender mismatch | Reject with a clear message; exception requires approval |
| Duplicate rows in an import | Show conflicts; choose skip, merge, or update |
| Upload succeeds but database write fails | Mark asset `pending`; sweep later |
| Database write succeeds but upload fails | Show retry; never store a fake URL |
| Email send fails (Resend quota or provider error) | Store in outbox; retry; expose status |
| Assignment planned end is in the past | Reject or require confirmation |
| Lease ends while residents remain | Warn; do not evict |
| Resident has no email or phone | Allow record; skip notifications |
| User's scope is removed mid-session | Deny on next request; force re-authentication |
| Auditor requests a bulk export of personal data | Require explicit approval and log it |
| Time zone differs between server and user | Store UTC; display Asia/Jakarta |

---

## 8. Non-functional requirements

| Area | Requirement |
| --- | --- |
| Security | RBAC + scope; RLS as second layer; least privilege; audit |
| Privacy | Data minimization; need-to-know access; defined retention |
| Performance | Primary lists under 2 seconds on pilot data; indexed occupancy views |
| Accessibility | WCAG 2.2 AA; keyboard; focus; contrast; alt text |
| Responsive | Mobile 360px, tablet 768px, desktop 1280px+ |
| Localization | Indonesian UI; dates `dd/mm/yyyy` or `dd MMM yyyy`; Asia/Jakarta |
| Backup | Tested backup and restore; RPO/RTO to be confirmed |
| Interoperability | Versioned JSON API; read-only employee integration |
| Observability | Structured logs, error tracking, slow-query metrics, backup alerts |
| Reliability | No data loss on failed transfer; idempotent writes |

---

## 9. MVP

### 9.1 Must

- Tower, unit, bedroom, bed, lease.
- Resident master data and status.
- Assign, transfer, move-out, history.
- Occupancy and basic reports.
- Minimum roles and scopes.
- Audit log.
- Conflict validation.
- Backup and baseline security.

### 9.2 Should

- Facilities and rules.
- Maintenance.
- Media.
- Room leaders and duty schedules.
- Import with preview.
- Floor plan.
- Drag-and-drop.
- Advanced export.

### 9.3 Could

- Email via Resend (proposed).
- Resident portal.
- Employee API integration.
- Predictive analytics.

### 9.4 Won't (now)

- Rent payment.
- Native apps.
- Attendance or biometrics.
- Full legal contract management.
- Payroll.

**Needs company confirmation:** final MVP boundary, especially import, floor plan, and integration.

---

## 10. Acceptance criteria

### 10.1 Assign

- **Given** an available active bed and an active resident with no assignment,
  **when** an authorized admin confirms the assignment,
  **then** one active assignment exists, the bed is occupied, and an audit entry is written.
- **Given** a bed that is already occupied,
  **when** an admin tries to assign another resident,
  **then** the request fails with `409` and a message naming the bed.

### 10.2 Transfer

- **Given** an active assignment,
  **when** an admin transfers the resident to an available bed,
  **then** the old assignment is closed, a new one is created, both are linked by time, and no gap exists.
- **Given** the target bed becomes unavailable during confirmation,
  **then** the whole transfer is rolled back and the resident stays in the old bed.

### 10.3 Move-out

- **Given** an active assignment,
  **when** an admin records move-out with a date and reason,
  **then** the assignment is closed, the bed becomes available, and history remains.

### 10.4 Expiry

- **Given** an assignment whose planned end date has passed,
  **then** it appears in the action list and no automatic move-out occurs.

### 10.5 Import

- **Given** a file with valid and invalid rows,
  **then** the preview shows both counts, commit stores only approved valid rows, and an error report is downloadable.
- **Given** the same file is imported twice,
  **then** no duplicate records are created.

### 10.6 Maintenance

- **Given** a ticket in `open`,
  **when** a handler starts work,
  **then** the status becomes `in_progress` and the transition is logged.
- **Given** a closed ticket,
  **then** it remains readable and cannot be silently reopened without a new entry.

### 10.7 Authorization

- **Given** a user scoped to Tower A,
  **when** they request Tower B data directly,
  **then** the server returns `403` and logs the attempt.
- **Given** a resident,
  **when** they request another resident's assignment,
  **then** the server returns `403`.

---

## 11. Out of scope

See [2.2 Non-goals](#22-non-goals).

---

## 12. Open questions

1. Who owns accommodation and gender policy?
2. Are Area Admin and Unit Admin both required?
3. Do residents get login accounts?
4. Are room leaders appointed by admin or elected?
5. Is legacy data reconstructed?
6. Must import be in the pilot?
7. Is email via Resend required early?
8. Is the employee API available, and who owns it?
9. What are the RPO/RTO and retention periods?
10. What makes a bedroom "habitable", and what is the maintenance SLA?
11. Who approves exceptions to gender or lease rules?
12. What is the official unit and bed naming convention?

---

## 13. Links

- Roles: [02-roles-permissions.md](02-roles-permissions.md)
- Flows: [03-user-flows.md](03-user-flows.md)
- Database: [07-database.md](07-database.md)
- API: [06-api-contracts.md](06-api-contracts.md)
- Roadmap: [12-roadmap.md](12-roadmap.md)
