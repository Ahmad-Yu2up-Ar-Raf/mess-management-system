# Media Lifecycle

**Status:** proposal. Cloudinary is not implemented.
**Last verified:** 16 December 2026.

> **Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**
>
> Cloudinary stores files outside the database. The database stores metadata and references only. Cloudinary is not a database backup.

---

## 1. Current state

**Verified:** there is no media upload, storage, metadata table, or image transform in the running application. `profiles.avatar_url` is a text field, but no upload flow exists.

**Proposal:** signed direct uploads to Cloudinary, with metadata in `media_assets` and access controlled by the API.

---

## 2. Asset types

| Type | Example | Proposed access | Proposed retention |
| --- | --- | --- | --- |
| Unit photos | Room condition, kitchen, bathroom | Authenticated | While the unit is active + audit window |
| Facility photos | AC, bed, wardrobe | Authenticated | While the facility is active |
| Maintenance evidence | Damage, before/after | Authenticated | Until the ticket is closed + audit window |
| Lease documents | Contract, addendum | Strictly private | Per contract policy |
| Public gallery | Marketing or general views | Public | Until withdrawn |
| User avatar | Profile photo | Authenticated or public per policy | Until the account is deleted |

**Needs company confirmation:** whether lease documents belong in Cloudinary or in a separate document system. If stored here, use `authenticated` access and signed URLs.

---

## 3. Upload architecture

### 3.1 Signed direct upload

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as App API
    participant C as Cloudinary
    participant D as Database

    B->>A: POST /media/sign (entity, type, size)
    A->>A: check permission + choose folder/public_id
    A-->>B: signature, timestamp, folder, public_id, upload_url
    B->>C: POST file + signature
    C-->>B: secure_url, public_id, metadata
    B->>A: POST /media (register asset)
    A->>D: insert media_assets (status = attached)
    A-->>B: asset metadata
```

**Why direct upload:** the file does not pass through the application server, which reduces load and avoids temporary storage. The server still controls the folder, public id, size, and format.

### 3.2 Signature rules

- The signature is created server-side with the API secret; the secret never reaches the browser.
- The server chooses `folder` and `public_id`; the client cannot.
- `timestamp` has a short lifetime (proposal: 10 minutes).
- `allowed_formats` is restricted (`jpg`, `jpeg`, `png`, `webp`; `pdf` for documents).
- `max_file_size` is validated on the server and by Cloudinary.
- `overwrite=false` prevents replacement.
- `use_filename=false`, `unique_filename=true`.

### 3.3 File validation

| Aspect | Proposal |
| --- | --- |
| Image size | Maximum 10 MB (**needs confirmation**) |
| Document size | Maximum 20 MB (**needs confirmation**) |
| Image formats | JPEG, PNG, WebP |
| Document formats | PDF, only if required |
| Minimum dimensions | 640×480 for unit photos |
| Maximum dimensions | 8000×8000 |
| EXIF | Strip location and device metadata |
| Virus scan | Consider for documents |
| File name | Never use a real name containing PII |

Validate on the client for fast feedback and on the server as the authority. Reject unknown content types; do not trust the extension alone.

---

## 4. Folder structure and naming

```text
floor/
  {owner_id}/
    towers/{tower_code}/
      units/{unit_code}/
        gallery/{uuid}
        facilities/{facility_id}/{uuid}
        maintenance/{ticket_id}/{uuid}
        documents/{lease_id}/{uuid}
    residents/{resident_id}/avatar/{uuid}
```

Rules:

- Use safe codes: lowercase letters, digits, hyphens.
- Never put a resident name, NIK, email, or phone in the path.
- Include a UUID in `public_id` so it is not guessable and does not collide.
- The server chooses the folder; the client cannot browse arbitrary folders.
- For multiple owners, `owner_id` is the first path segment.

---

## 5. Transformations

| Need | Proposed transformation |
| --- | --- |
| Table thumbnail | `c_fill,w_160,h_120,q_auto,f_auto` |
| Unit card | `c_fill,w_640,h_480,q_auto,f_auto` |
| Detail photo | `c_limit,w_1600,q_auto,f_auto` |
| Maintenance evidence | `c_limit,w_1200,q_auto,f_auto` |
| Avatar | `c_fill,g_face,w_96,h_96,q_auto,f_auto` |
| Documents | No image transform; private access |

Rules:

- Use `f_auto,q_auto` to reduce bandwidth.
- Never upscale a small image.
- Create only the derivatives that are used.
- Store the base `secure_url`, not a hard-coded transform URL.
- Keep the original for evidence during the audit window.

---

## 6. Access and privacy

| Mode | Use | Note |
| --- | --- | --- |
| `public` | Deliberately published gallery | Must contain no PII |
| `authenticated` | Unit, maintenance, lease photos | Signed URL with expiry |
| `private` | Highly sensitive documents | Served through the backend, not a direct URL |

Rules:

- Photos showing people need a lawful basis and consent.
- Do not expose unit number plus resident name in a public URL.
- Strip EXIF location data.
- Log access to sensitive documents.
- A resident moving out does not make old photos public.
- Delete or archive per retention; do not keep files forever without a reason.

---

## 7. Asset lifecycle

```text
pending → attached → archived → deleted
   │          │
   │          └── linked to an entity
   └── uploaded but not yet registered
```

| Status | Meaning | Action |
| --- | --- | --- |
| `pending` | File exists in Cloudinary, metadata incomplete | Reconcile or orphan sweep |
| `attached` | Linked to an entity | Show in the UI |
| `archived` | Inactive but retained | Hide; still recoverable |
| `deleted` | Marked deleted | Remove from Cloudinary after grace period |

### 7.1 Deletion

1. User requests deletion → status `archived`.
2. After the grace period (proposal: 30 days; **needs confirmation**), a job deletes the file from Cloudinary.
3. Mark metadata `deleted_at` or remove it.
4. Audit the actor and reason.
5. Never delete an asset still referenced by an open ticket or an audit obligation.

### 7.2 Orphan sweep

- A scheduled job compares `media_assets` with Cloudinary.
- A `pending` file older than 24 hours with no registration is deleted.
- An `attached` record whose file is missing becomes `missing`; show a placeholder.
- Run at least weekly and log the result.

### 7.3 Reconciliation

- Cloudinary webhooks can notify upload and delete events if available.
- Do not rely on webhooks alone; keep a pull-based reconciliation.
- Store `version` or `etag` to detect changes.

---

## 8. Failures and recovery

| Scenario | Handling |
| --- | --- |
| Upload succeeds, registration fails | Asset stays `pending`; reconciliation links or deletes it |
| Upload fails | Show the error; do not store a URL |
| Signature expired | Request a new signature; never reuse the old one |
| File too large | Reject before upload; show the limit |
| Connection lost | Retry with an idempotency key; check whether the file exists |
| Cloudinary down | Show a fallback; queue the upload if appropriate |
| Metadata lost | Reconcile from Cloudinary and the audit log |
| File deleted manually in the dashboard | Mark `missing`; do not show a broken image |

---

## 9. Cost and monitoring

Cloudinary typically bills for storage, transformations, and bandwidth. **Do not invent numbers.**

Monitor:

- Asset count and total size.
- Transformations per month.
- Delivery bandwidth.
- Orphan and duplicate assets.
- Assets never accessed.
- Add-on usage, such as private access or scanning.

Proposed controls:

- Compress in the browser before upload where possible.
- Limit size and count per entity.
- Delete orphans.
- Use only the transformations that are needed.
- Review usage monthly.
- Set a quota per owner or module.

**Needs company confirmation:** plan, budget, and whether another vendor is approved.

---

## 10. Backup and retention

- Cloudinary is not a database backup; back up metadata separately.
- For assets under audit, consider periodic export to company storage.
- Store `public_id`, `secure_url`, `version`, `created_at`, and a checksum.
- Test metadata restore and access after recovery.
- Retention follows company policy and applicable law; it is **not yet defined**.

---

## 11. Acceptance criteria

- Upload requires permission and a valid server signature.
- The client cannot choose the folder or `public_id`.
- Private assets cannot be read without a signed URL.
- A deleted file no longer appears, and metadata records `deleted_at`.
- The orphan sweep runs and logs its result.
- No PII appears in a path or file name.
- Size and format are validated on both client and server.
- Maintenance photos can be linked to a ticket and displayed only to permitted roles.

---

## 12. Open questions

1. Is Cloudinary approved for resident-related data?
2. Are lease documents stored in Cloudinary?
3. What are the size and count limits per entity?
4. What retention applies to maintenance photos and documents?
5. Who may delete an asset?
6. Is a watermark or digital signature required?
7. Is on-premises storage required for sensitive documents?
8. Is a Cloudinary budget approved?
9. Which roles may view maintenance evidence?
10. Is a virus scan required for documents?

---

## 13. Links

- Architecture: [04-architecture.md](04-architecture.md)
- API media endpoints: [06-api-contracts.md](06-api-contracts.md)
- Database metadata: [07-database.md](07-database.md)
- Integrations: [09-integrations.md](09-integrations.md)
- Business view: [05-hosting-integrasi-keamanan.md](../proposal/05-hosting-integrasi-keamanan.md)
