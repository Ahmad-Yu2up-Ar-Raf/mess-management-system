# Roles, Scopes, and Permissions

**Status:** Proposal. Role names and the Area/Unit split need company confirmation.
**Last verified:** 16 December 2026.

> **Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**

---

## 1. Verified current state

- Authentication uses Supabase Auth; `profiles.id = auth.users.id`.
- `profiles.role` is a **job role** (`supervisor`, `operator`, `engineer`, `mechanic`, `technician`, `driver`, `HRD`, `other`). It is not an application role and must not be used for authorization.
- There is no application role table, no scope table, and no audit log.
- RLS policies exist, but the application connects as `postgres`, so they do not constrain application queries.
- Some legacy actions did not check for a null user or scope writes by `user_id`.

**Implication:** authorization must be implemented in the application before new features are exposed.

---

## 2. Proposed role model

### 2.1 Concepts

| Concept | Meaning |
| --- | --- |
| Application role | Permission set attached to a user account (e.g. `super_admin`). |
| Scope | The tower or unit boundary in which a role applies. |
| Job role | Employment classification on the resident record. Never used for authorization. |
| Permission | A single allowed action on a resource (e.g. `assignment:create`). |
| Grant | Role + scope + optional resource constraint. |

A user may hold more than one grant. Effective permissions are the union of grants, but a grant never exceeds its scope.

### 2.2 Roles

| Role key | Display name | Default scope | Purpose |
| --- | --- | --- | --- |
| `super_admin` | Super Admin | Global | Configuration, users, roles, all data |
| `area_admin` | Admin Area | One or more towers | Units, residents, assignments in the area |
| `unit_admin` | Admin Unit | One or more units | Residents and assignments in the unit |
| `facilities` | Staf Fasilitas | One or more towers/units | Facilities and maintenance |
| `room_leader` | Pimpinan Kamar | One bedroom | Duty schedule and condition reports |
| `resident` | Penghuni | Self | Own accommodation, rules, schedule, reports |
| `auditor` | Auditor | Global read-only | Inspect data and audit |
| `integration` | Layanan Integrasi | Global, field-limited | Sync employee fields only |

**Needs company confirmation:** whether `area_admin` and `unit_admin` are both needed, or one `operations_admin` with a scope is enough. Recommendation: start with one operations role and add the split only if real delegation requires it.

### 2.3 Permission keys

Use `resource:action` keys so the API and UI share one vocabulary.

| Resource | Actions |
| --- | --- |
| `tower` | `read`, `create`, `update`, `archive` |
| `unit` | `read`, `create`, `update`, `archive` |
| `lease` | `read`, `create`, `update`, `close` |
| `bedroom` | `read`, `create`, `update`, `archive` |
| `bed` | `read`, `create`, `update`, `archive` |
| `resident` | `read`, `read_self`, `create`, `update`, `archive`, `read_personal` |
| `assignment` | `read`, `read_self`, `create`, `transfer`, `move_out`, `extend` |
| `facility` | `read`, `create`, `update`, `archive` |
| `rule` | `read`, `create`, `update`, `archive` |
| `room_leader` | `read`, `appoint`, `end` |
| `duty` | `read`, `read_self`, `create`, `update`, `complete` |
| `import` | `read`, `create`, `commit` |
| `report` | `read`, `export` |
| `maintenance` | `read`, `read_self`, `create`, `update`, `assign`, `close` |
| `media` | `read`, `upload`, `delete` |
| `user` | `read`, `create`, `update`, `disable` |
| `role` | `read`, `grant`, `revoke` |
| `audit` | `read` |
| `integration` | `sync`, `review_conflict` |

---

## 3. Permission matrix

**C** create, **R** read, **U** update, **D** delete/archive, **A** approve/assign, **—** no access. "Scoped" means only within the user's granted towers/units.

| Resource | Super Admin | Area Admin | Unit Admin | Facilities | Room Leader | Resident | Auditor |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Tower | CRUD | R | R | R | — | — | R |
| Unit | CRUD | CRUD scoped | R scoped | R scoped | R | — | R |
| Lease | CRUD | CRUD scoped | R scoped | R | — | — | R |
| Bedroom | CRUD | CRUD scoped | R scoped | R | R own | R own | R |
| Bed | CRUD | CRUD scoped | R scoped | R | R own | R own | R |
| Resident | CRUD + personal | CRUD scoped | R scoped | R | R own bedroom | R self | R |
| Assignment | CRUD | CRUD scoped | CRU scoped | R | R own bedroom | R self | R |
| Transfer | CRUD | CRU scoped | CRU scoped | — | — | — | R |
| Move-out | CRUD | CRU scoped | CRU scoped | — | R | — | R |
| Facility | CRUD | CRUD scoped | CRU scoped | CRU | R | R | R |
| Rule | CRUD | CRU | R | R | R | R | R |
| Room leader | CRUD | CRU scoped | R | — | — | R | R |
| Duty | CRUD | CRU scoped | R | R | CRU own | R self | R |
| Import | CRUD | CRU scoped | — | — | — | — | R |
| Report | R + export | R + export scoped | R + export scoped | R | R own | R self | R |
| Maintenance | CRUD | CRUD scoped | CRU scoped | CRU | CR own | CR self | R |
| Media | CRUD | CRU scoped | CRU scoped | CRU | CR own | CR self | R |
| User | CRUD | — | — | — | — | — | R |
| Role | CRUD | — | — | — | — | — | R |
| Audit | R | R scoped | — | — | — | — | R |
| Integration | CRUD | R | — | — | — | — | R |

**Integration service** is intentionally absent from most rows: it may read residents and update only approved fields. It can never create assignments, change roles, or read financial data.

---

## 4. Enforcement rules

1. **Deny by default.** A missing grant is a denial.
2. **Server-side only.** Hiding a button is not authorization.
3. **Scope on every query.** Every read and write includes the user's scope predicate.
4. **Scope on writes.** Updates and deletes include both the record id and the scope; a mismatched id returns `403` or `404`, not a partial update.
5. **No client-supplied scope.** The server derives scope from the authenticated user's grants.
6. **Role changes require `super_admin`.**
7. **Auditors cannot write.** Enforced in the application and by database role.
8. **Integration cannot write assignments or roles.**
9. **Self-access is explicit.** A resident's `read_self` grant never expands to a list endpoint.
10. **RLS is a second layer, not the only layer.** Use a non-superuser database role for the application connection.

### 4.1 Scope predicate

```text
allowed(user, tower) := exists grant g
  where g.user_id = user.id
    and g.role in (permitted roles for action)
    and (g.scope_type = 'global'
         or (g.scope_type = 'tower' and g.scope_id = tower.id)
         or (g.scope_type = 'unit'  and g.scope_id in towers.units))
```

For bedroom, bed, and assignment resources, resolve the parent unit first, then apply the unit/tower predicate.

### 4.2 Suggested database shape

| Table | Purpose |
| --- | --- |
| `app_users` | Login identity linked to `auth.users.id` |
| `roles` | Role catalog and description |
| `permissions` | Permission catalog |
| `role_permissions` | Permission per role |
| `user_roles` | Grant: user + role + scope type + scope id |

**Proposal:** keep `profiles` for personal data and add `app_users` for authorization, rather than overloading `profiles.role`.

---

## 5. Session and account lifecycle

| Event | Expected behaviour |
| --- | --- |
| Sign-in | Verify session; load grants; deny if no active grant |
| Profile incomplete | Redirect to onboarding |
| Grant revoked | Deny on next request; do not wait for session expiry |
| User disabled | Invalidate sessions; deny all requests |
| Role changed | Audit old and new role |
| Scope changed | Audit old and new scope |
| Resident leaves | Disable login if one exists; close assignments |
| Room leader transfers | End leadership; do not end login |

**Needs company confirmation:** whether residents have logins, whether SSO is required, and session lifetime.

---

## 6. Edge cases

| Case | Handling |
| --- | --- |
| User has two roles with overlapping scopes | Union of permissions, still bounded by scope |
| User has a global read grant and a unit write grant | Read globally, write only in the unit |
| Area Admin moves to another tower | Revoke old scope, grant new, audit both |
| Room leader is also a resident | Two grants; UI shows leader tools plus self view |
| Auditor is also an admin | Separation of duties is a policy decision; flag it |
| Deleted scope target | Deny; do not silently widen to global |
| Integration token leaked | Rotate; integration cannot escalate because permissions are fixed |
| Resident tries to enumerate ids | Return `404` for out-of-scope resources to avoid leaking existence |
| Export exceeds scope | Reject or truncate to scope; log the attempt |
| Super Admin leaves the company | Require at least two Super Admins; transfer ownership |

**Proposal:** require at least two active Super Admins to avoid a single point of failure.

---

## 7. Audit requirements

Record at minimum:

- actor user id;
- action key;
- entity type and id;
- before/after values for role, scope, assignment, and deletion;
- timestamp in UTC;
- request id or correlation id;
- source (web, import, integration).

Audit records are append-only. A normal user cannot update or delete them.

---

## 8. Open decisions

1. Final role list and display names.
2. Whether Area/Unit Admin are separate.
3. Whether residents get accounts.
4. Whether auditors may export personal data.
5. Whether two Super Admins are mandatory.
6. Session lifetime and MFA requirement.
7. Whether room leaders can create maintenance tickets for others.
8. Who may approve policy exceptions.

---

## 9. Links

- Requirements: [01-prd.md](01-prd.md)
- Flows: [03-user-flows.md](03-user-flows.md)
- Architecture and security: [04-architecture.md](04-architecture.md)
- API authorization: [06-api-contracts.md](06-api-contracts.md)
