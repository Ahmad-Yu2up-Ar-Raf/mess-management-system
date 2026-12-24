# FLOOR — Mess Management: Prototype Screen and Flow Plan

**Date:** 21 December 2026
**Status:** **Proposal** design plan. Not an approved product, policy, or implementation plan.
**Design direction:** Airtable — Lime on Olive, **Light mode default**, Indonesian UI.
**Prerequisite:** `docs/reports/analysis/09-floor-prototype-readiness-audit.md` (Stage 1) is complete.

> This plan defines a Pen desktop prototype only. No application source, database, dependency, configuration, or existing Pen file will be changed. The new Pen document is named **FLOOR — Mess Management** and must remain separate from `sawit.pen` and `pencil-shadcn.pen`.

---

## 1. Objective and non-goals

**Objective:** a coherent, role-aware, visually complete prototype that lets management, HR, operations, facilities, room leaders, residents, and auditors review the proposed product before implementation. It must cover every documented core role and primary workflow, show key states, and make unresolved assumptions visible.

**Non-goals:**

- No production implementation, schema change, migration, API, or real integration.
- No invented company policy, SLA, budget, retention period, or vendor choice.
- No real employee/resident personal data.
- No dark-mode screens, formal accessibility certification, or click-through code.
- No copying of GSK branding/assets or `sawit.pen` product branding.

---

## 2. Prototype destination and verification approach

### 2.1 Destination

- Create a **new local Pen desktop document** via `tools.pencil.open_document`, with the requested title **`FLOOR — Mess Management`**.
- If the tool requires a slug, create the closest permitted name and immediately report the actual title and URI. Do not rename or overwrite another document.
- If a cloud workspace project is offered by the tool, use the authenticated **Personal** workspace (`ahmad-yusuf-pesa`) and report the link. If only a local `.pen` document is produced, report the exact path under `~/.pencil/documents/<uuid>/` as the limitation allowed by the task.
- Do not open or modify `sawit.pen` or `pencil-shadcn.pen`. A read-only `sawit.pen` inspection is already complete.

### 2.2 Verification

1. `get_app_state()` must show the new document URI and title.
2. `Pages()` and a top-level `Get` must list every page and screen frame.
3. `GetVariables()` must show the Airtable light tokens.
4. Save with `tools.pencil.save`; re-read `get_app_state` and the document inventory.
5. Capture screenshots and export sample PNGs to a temp QA directory outside the repository; inspect them for clipping, contrast, font substitution, and overlap.
6. Run a final fresh `execute` to count screens, components, and unresolved layout problems; record all blocked checks in the QA report.

### 2.3 Tool caveat

Pen desktop must remain running for the MCP connector. If it closes, relaunch `Pen.exe`; no global configuration change is needed. The `.pen` file is encrypted and must be handled only through MCP tools.

---

## 3. Navigation architecture

### 3.1 Desktop shell

- Persistent left sidebar (264px) with brand, workspace/scope selector, role-aware navigation, and user footer.
- Top bar: page title, breadcrumb, scope chip (e.g. “Tower Melati”), notification button, and a small **“Prototipe · Proposal”** marker.
- Content: page header with title/description and primary action; 24–32px page padding; cards with 1px borders; tables full width; optional right detail drawer (420–480px).
- No decorative gradients, no heavy shadows; lime is reserved for primary actions, selection, and key figures.

### 3.2 Role navigation

| Role                    | Navigation (Indonesian)                                                                                                             | Landing screen                 |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| Super Admin             | Dasbor · Akomodasi · Penghuni · Penempatan · Kamar & Fasilitas · Jadwal Tugas · Pemeliharaan · Impor · Laporan · Audit · Pengaturan | Dasbor Admin                   |
| Admin Area / Admin Unit | Dasbor · Akomodasi · Penghuni · Penempatan · Kamar & Fasilitas · Jadwal Tugas · Pemeliharaan · Impor · Laporan · Pengaturan         | Dasbor Admin (scoped)          |
| Staf Fasilitas          | Pemeliharaan · Fasilitas · Unit · Laporan                                                                                           | Pemeliharaan                   |
| Pimpinan Kamar          | Kamar Saya · Jadwal Tugas · Lapor Kondisi                                                                                           | Kamar Saya / Jadwal            |
| Penghuni                | Beranda · Kamar Saya · Aturan · Jadwal · Lapor Masalah                                                                              | Beranda Penghuni               |
| Auditor                 | Laporan · Riwayat Penempatan · Audit                                                                                                | Laporan                        |
| Layanan Integrasi       | No user UI; API only                                                                                                                | — (admin sees integration log) |

**Needs company confirmation:** final role names, Area/Unit split, resident logins, leader appointment method, MFA/SSO. The prototype uses the proposed roles as labels, not as approved policy.

### 3.3 Static-prototype navigation

The `.pen` schema exposes no documented frame-to-frame click-through link. “Navigable” therefore means:

- every screen uses a consistent, role-aware shell with the correct active item;
- a **Peta Prototipe** page indexes screens, roles, and flows with IDs;
- detail panels and dialogs show the destination/next step in context;
- the QA report records that click-through playback could not be verified.

---

## 4. Screen inventory

IDs are stable labels for QA and review. Screens marked **F1/F2/F3/F4** follow the proposal phase; all are prototype-only.

### 4.1 Cover, map, and system

| ID  | Screen                 | Role             | Purpose                                                                                                                   | Key states                                                 |
| --- | ---------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| P00 | Sampul Prototipe       | All              | Product name, purpose, status labels, design direction, prototype disclaimer                                              | Default                                                    |
| P01 | Peta Prototipe & Peran | All              | Screen index, role matrix, flow map, legend, assumptions link                                                             | Default                                                    |
| C00 | Komponen & Token       | Design reviewers | Airtable light tokens, type, radii, buttons, inputs, badges, cards, table, dialog, toast, stepper, empty/loading/skeleton | Default, hover/focus/error, empty, loading, success, error |

### 4.2 Access

| ID   | Screen                    | Role                        | Purpose                                                              | Key states                                  |
| ---- | ------------------------- | --------------------------- | -------------------------------------------------------------------- | ------------------------------------------- |
| S01  | Masuk                     | All                         | Email/password sign-in, session return path, help link               | Default, validation error, loading button   |
| S02  | Akses Ditolak             | Authenticated without grant | Explain missing grant or incomplete profile; sign out; contact admin | No grant, revoked grant, incomplete profile |
| S04m | Beranda Penghuni — ponsel | Penghuni                    | Responsive resident home at 390×844                                  | Default                                     |

### 4.3 Dashboard and resident home

| ID  | Screen           | Role                  | Purpose                                                                                                        | Key states                                   |
| --- | ---------------- | --------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| S03 | Dasbor Admin     | Super/Area/Unit Admin | Occupancy KPIs, tower capacity, action center (expiring, overdue, maintenance), recent activity, quick actions | Default, empty action list, loading skeleton |
| S04 | Beranda Penghuni | Penghuni              | Own room/bed, roommates, planned end, rules summary, duties, report CTA                                        | Default, overdue warning, no duties          |

### 4.4 Accommodation inventory and floor plan

| ID   | Screen                  | Role  | Purpose                                                                                       | Key states                                     |
| ---- | ----------------------- | ----- | --------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| S05  | Unit & Kapasitas        | Admin | Search/filter towers and units; occupancy vs capacity; lease status; add/import               | Default, empty filter result                   |
| S06  | Detail Unit             | Admin | Lease dates, capacity/occupancy, bedroom cards, bed status, facilities summary; archive guard | Default, archive blocked (409), lease expiring |
| S07  | Denah Interaktif        | Admin | Schematic unit plan with bedroom/bed status; selected bed panel; legend; keyboard/list note   | Default, selected bed, maintenance bed         |
| S07b | Denah — Tampilan Daftar | Admin | Equivalent accessible list of bedrooms/beds with status and actions                           | Default                                        |

### 4.5 Residents and assignments

| ID  | Screen                        | Role  | Purpose                                                                         | Key states                             |
| --- | ----------------------------- | ----- | ------------------------------------------------------------------------------- | -------------------------------------- |
| S08 | Penghuni                      | Admin | Directory, filters, masked personal data, current placement, planned end        | Default, empty, duplicate warning note |
| S09 | Detail Penghuni               | Admin | Profile, current placement, assignment history, personal data controls, actions | Default, overdue, no history           |
| S10 | Penempatan Baru               | Admin | Select resident, select active/free bed, dates, confirmation summary            | Default, bed conflict (409), success   |
| S11 | Pindah Kamar                  | Admin | Current → target bed, effective date, no-gap rule, confirmation                 | Default, target occupied, invalid date |
| S12 | Rencana Keluar & Perpanjangan | Admin | Expiry review, scheduled move-out, extension, leader-ending warning             | Default, overdue, success              |

### 4.6 Room operations and maintenance

| ID  | Screen            | Role                      | Purpose                                                                       | Key states                                             |
| --- | ----------------- | ------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------ |
| S13 | Kamar & Fasilitas | Admin / Facilities        | Bedroom facilities, condition, unit rules, room leader appointment            | Default, leader exists, archive blocked                |
| S14 | Jadwal Tugas      | Pimpinan Kamar            | Weekly duty board, assign/complete duty, resident self-view                   | Default, completed, issue reported                     |
| S15 | Pemeliharaan      | Staf Fasilitas            | Queue with status tabs, location, assignee, age; no invented SLA              | Default, empty, on-hold                                |
| S16 | Detail Tiket      | Staf Fasilitas            | Ticket detail, evidence, assignee, status transition timeline, on-hold reason | open, in_progress, on_hold, resolved, reopened, closed |
| S17 | Lapor Masalah     | Penghuni / Pimpinan Kamar | Location-prefilled report form, category, description, photo upload           | Default, validation error, success                     |

### 4.7 Import, reports, and audit

| ID  | Screen         | Role                  | Purpose                                                                            | Key states                                       |
| --- | -------------- | --------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------ |
| S18 | Impor Penghuni | Admin                 | Stepper; validation results with valid/invalid/conflict rows; commit; error report | Upload, validation, invalid rows, commit success |
| S19 | Laporan Hunian | Admin / Auditor       | Occupancy by tower/unit, capacity, expiring stays, export; scope respected         | Default, empty, loading                          |
| S20 | Audit Log      | Auditor / Super Admin | Read-only append-only log, filters, before/after detail                            | Default, empty, detail                           |

### 4.8 Notifications, settings, roles, integration

| ID  | Screen             | Role              | Purpose                                                                              | Key states                          |
| --- | ------------------ | ----------------- | ------------------------------------------------------------------------------------ | ----------------------------------- |
| S21 | Notifikasi         | All authenticated | In-app notification list, read/unread, channel settings; WhatsApp marked unconfirmed | Default, empty, channel unavailable |
| S22 | Pengaturan         | Super Admin       | Profile, appearance (Light selected), locale/timezone, assumptions register          | Default, saved toast                |
| S23 | Peran & Wilayah    | Super Admin       | Grants table, add/revoke role, scope, audit note, two-super-admin caution            | Default, grant dialog, conflict     |
| S24 | Integrasi Karyawan | Super Admin       | Sync runs, field ownership, conflict review; API/vendor marked unconfirmed           | Not configured, success, conflict   |

**State frames (compact, not full screens):** `S01.1` sign-in error, `S10.1` bed conflict/alternatives, `S12.1` move-out confirmation, `S17.1` report success, `S18.1` import commit success. These are grouped with their parent screens.

---

## 5. Key flows to demonstrate

| Flow                      | Path in prototype          | Required proof                                                               |
| ------------------------- | -------------------------- | ---------------------------------------------------------------------------- |
| Sign-in and access denial | S01 → S02                  | Default form, validation/loading, no-grant vs incomplete-profile explanation |
| Admin overview to action  | S03 → S12                  | Expiring/overdue list opens the move-out/extension review                    |
| Inventory to assignment   | S05 → S06 → S07/S07b → S10 | Unit hierarchy, bed status, selected bed, confirmation, 409 alternative      |
| Resident lifecycle        | S08 → S09 → S10/S11/S12    | History, transfer with no gap, scheduled move-out, overdue warning           |
| Room operations           | S13 → S14                  | Facilities/rules/leader, duty board, completion and issue state              |
| Maintenance               | S17 → S15 → S16            | Report, queue, transitions, timeline, on-hold reason                         |
| Import                    | S18                        | Upload, validation, invalid/conflict rows, commit success, error report      |
| Reporting and audit       | S19 → S20                  | Scope filters, export, read-only audit detail                                |
| Access administration     | S23 → S24                  | Role grant, scope, conflict; integration fields/sync preview                 |
| Notifications/settings    | S21 → S22                  | In-app inbox, unconfirmed WhatsApp channel, saved preferences                |

Every flow must make the next action and the resulting state readable on the canvas. Destructive or high-impact actions show a confirmation that names the resident, bed, and effective date.

---

## 6. States coverage matrix

| State          | Where demonstrated                                                                                                                   |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Empty          | S05 filter result, S15 queue, S20 audit, S21 notifications, S09 no history                                                           |
| Loading        | S03 skeleton, C00 skeleton; button loading state in S01/C00                                                                          |
| Validation     | S01 field errors, S10/S11 date/bed errors, S17 required fields, S18 row errors                                                       |
| Success        | S10 confirmation, S12 scheduled move-out, S17 ticket created, S18 commit, S22 saved                                                  |
| Error/conflict | S01 invalid credentials, S02 access denied, S06 archive blocked, S10/S11 bed conflict, S16 invalid transition note, S18 invalid rows |
| Policy warning | Overdue planned end (S03/S09/S12), lease expiry (S06), gender/stay mismatch (S10 note), capacity below occupancy (S06)               |
| Read-only      | S20 auditor, S24 “not configured” integration                                                                                        |

Policy warnings are **examples**, not company rules. The assumptions screen and inline labels must say so.

---

## 7. Design-token and component reuse

### 7.1 Pen variables

Create document variables from the verified Airtable light tokens (hex conversions in the audit, Section 6.2): `bg`, `fg`, `card`, `card-fg`, `popover`, `popover-fg`, `primary`, `primary-fg`, `secondary`, `secondary-fg`, `muted`, `muted-fg`, `accent`, `accent-fg`, `destructive`, `border`, `input`, `ring`, `chart-1`–`chart-5`, `sidebar`, `sidebar-fg`, `sidebar-primary`, `sidebar-primary-fg`, `sidebar-accent`, `sidebar-accent-fg`, `sidebar-border`, `sidebar-ring`. Add `radius` numbers and font-family strings if supported. Use `$token` references wherever possible so the design can be re-themed.

### 7.2 Accessible usage rules (Proposal)

- Essential small text: `fg` (or `fg` at 78–85% opacity), never raw `muted-fg` below large-text size.
- Active nav: `sidebar-primary` as an indicator/pale tint with `fg` text, or `primary` fill with `primary-fg` (5.72:1). Do not use `sidebar-primary-fg` on `sidebar-primary`.
- Input boundary: `muted-fg` (4.25:1 non-text) or stronger; focus ring: 2px `primary-fg`/dark olive, not raw `ring` alone.
- Status: neutral badge + text + Lucide icon; overdue/destructive uses `destructive` + text; maintenance uses wrench icon + text.
- Do not use lime as a background for body text or as text on white (1.53:1).
- Card/dividing borders remain decorative hairlines; do not rely on them alone to identify controls.

These are accessibility adaptations to a verified token defect. Record them for design review; do not alter the canonical CSS.

### 7.3 Components to build and reuse

| Component            | Variants / states                                                      |
| -------------------- | ---------------------------------------------------------------------- |
| Sidebar + app shell  | Admin, facilities, room leader, resident, auditor; active/scope/footer |
| Top bar              | Title/breadcrumb, scope chip, notification, prototype marker           |
| Page header          | Title, description, primary/secondary actions                          |
| Button               | Primary, secondary/outline, ghost, destructive, disabled, loading      |
| Input/select/search  | Default, focus, error, disabled, hint                                  |
| Badge                | Neutral, strong neutral, muted, destructive, with icon                 |
| KPI card             | Label, value, delta/context, optional icon                             |
| Table                | Header, row, numeric alignment, row actions, empty state               |
| Tabs                 | Underline/pill, active state                                           |
| Dialog/drawer        | Title, description, body, cancel/confirm, destructive warning          |
| Stepper              | Current/completed/upcoming                                             |
| Timeline             | Assignment history, maintenance transitions, audit                     |
| Empty/skeleton/toast | Empty action, loading skeleton, success/error toast                    |

Use reusable Pen frames for core atoms where practical; generate repeated rows/cards with loops and consistent helpers. Every node gets a human-readable name; every screen frame gets a stable ID/name for QA.

### 7.4 Typography and layout

- Merriweather (proposal) for headings and body; 16px body, 14px table text, 12px meta only when contrast passes; three weights maximum.
- Tabular numerals for figures where supported.
- 4/8px spacing rhythm; desktop page padding 24–32px; card radius 7px; inputs/buttons 5px; chips 3px.
- Desktop 1440×900 primary; laptop 1280; tablet 768 (collapsed sidebar, table scroll/stacked); mobile 390 (sheet/bottom nav, stacked cards).
- Prototype includes a resident mobile screen and responsive annotations; not every screen gets a mobile frame.

---

## 8. Provisional assumptions represented in the prototype

| Assumption                                                    | How it appears                                           | Confirmation needed          |
| ------------------------------------------------------------- | -------------------------------------------------------- | ---------------------------- |
| Tower → unit → bedroom → bed hierarchy                        | Sample data and breadcrumbs                              | Structure/floor plans        |
| Unit usually ≤2 bedrooms; bedroom ≤4 residents; bunks allowed | Sample bedroom cards and bed labels                      | Company policy               |
| One open assignment per resident/bed                          | Transfer/move-out copy and conflict states               | Company policy               |
| Room leader is a resident of the bedroom                      | Leader card and duty board                               | Appointment method           |
| Residents may have logins                                     | Resident portal screens; labeled “jika disetujui”        | Resident account policy      |
| Gender/stay policies exist                                    | Policy warning examples, no fixed rules                  | Gender, max stay, extensions |
| Duties may be scheduled                                       | Duty board                                               | Mandatory/optional           |
| Maintenance has no confirmed SLA/priorities                   | “SLA belum ditetapkan” note; no target times             | Priority/SLA                 |
| WhatsApp is optional and unapproved                           | Channel card marked “Perlu konfirmasi”                   | Provider/budget/templates    |
| Employee API may not exist                                    | Integration screen “Belum dikonfigurasi”                 | API availability             |
| Legacy history reconstruction undecided                       | No legacy migration UI; history starts at go-live or TBD | Legacy policy                |
| Final product/role names unconfirmed                          | FLOOR working label; “usulan” role chips                 | Naming/roles                 |

**Rule:** do not invent a number, deadline, policy, cost, SLA, or vendor. Sample names/dates are fictional and marked as examples.

---

## 9. Sample data and content

- **Organization:** PT Four Best Synergy (context only); towers **Melati** and **Kenanga**; units **A-1203** and **B-0805**; bedrooms **Kamar 1**, **Kamar 2**; beds **A**, **B**, **C**, **D** (bunk labels where relevant).
- **People (fictional):** Rani Puspita (Admin Area), Arif Hidayat (Staf Fasilitas), Nadia Salsabila (Pimpinan Kamar), Bagas Pratama, Siti Rahma, Dimas Anggara, Intan Permata, Fajar Nugroho, Maya Kusuma (Auditor). No real employee data.
- **Identifiers:** NIK/phone masked (e.g. `3171••••••••0001`, `+62 812•••••`). No credentials.
- **Dates:** as-of **21 Des 2026**; move-in examples **12 Nov 2026**; planned ends **31 Des 2026** / **30 Jun 2027**; maintenance ticket **MT-0241**; lease ending **31 Jan 2027**.
- **Copy:** concise Indonesian, active voice, explains what happened and the next step; no blame, no stack traces, no English jargon in resident-facing text.

---

## 10. Build order

1. **Document foundation:** create the new document; set variables; create cover, prototype map, and component/token board.
2. **Shell and access:** admin shell; sign-in, error state, access denied; dashboard.
3. **Core domain:** unit inventory/detail, floor plan + list alternative, residents/detail, assignment, transfer, move-out.
4. **Operations:** room facilities/rules/leader, duty board, maintenance queue/detail/report.
5. **Data and governance:** import/validation, reports, audit, notifications, settings, roles, integration.
6. **Resident/facility/auditor variants:** resident home (desktop/mobile), facilities queue, auditor read-only shell.
7. **QA:** inventory, screenshots, layout/clipping checks, contrast/token verification, state coverage, save and re-open checks.

---

## 11. QA and acceptance plan

- **Coverage:** every documented role has a landing experience; every required workflow in Section 5 has a screen or state; assumptions are visible.
- **Visual:** no clipped text or controls; no overlapping content; consistent 4/8 rhythm; no unsupported token pairings used for essential text; Merriweather substitution reported if observed.
- **Behavior:** static state transitions are readable; confirmation names the affected resident/bed; errors offer the next action/alternative; success states identify the result.
- **Tooling:** document saved and visible in Pen; URI/title recorded; page/frame count matches the inventory; `sawit.pen` untouched; no config changes.
- **Repository:** only the three Markdown reports plus the new Pen document; existing `TASK_FOR_AI_AGENT.md` change preserved; no code/schema/dependency/config changes.
- **Blocked checks:** click-through navigation, cloud project link (if local-only), font availability, and any unverified runtime behavior must be reported honestly.

---

## 12. Acceptance criteria

1. Audit and plan exist before design creation.
2. New document `FLOOR — Mess Management` exists separately; `sawit.pen` untouched.
3. Light Airtable tokens are used with documented accessibility adaptations.
4. Screens cover sign-in/access, dashboard, inventory, residents/assignments, move-in/transfer/move-out, facilities/rules/leader/duties, floor plan + list, maintenance, import/validation, reports, notifications, settings, roles, and integration preview.
5. Empty/loading/validation/success/error states are represented where relevant.
6. Assumptions and unresolved company decisions are marked, not presented as policy.
7. QA report records actual evidence and blocked checks.
8. No application code, database, dependencies, or unrelated configuration changed.
