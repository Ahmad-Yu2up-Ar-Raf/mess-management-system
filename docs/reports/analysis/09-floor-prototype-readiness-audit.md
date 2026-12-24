# FLOOR — Prototype Readiness Audit and Pen Tool Verification

**Date:** 21 December 2026
**Task:** design-prototyping only. No application code, schema, dependency, database, or existing Pen project was changed.
**Output stage:** Stage 1 audit, completed before any screen was created.
**Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**

> The FLOOR/DormFlow proposal is **not approved, budgeted, or scheduled**. This audit supports a UI prototype. It is not approval to implement anything described in `docs/context/` or `docs/proposal/`.
>
> Live code and schema win over every document for current state. `docs/context/` is the technical design source for the proposal. `docs/proposal/` is the company-facing business intent. `docs/reports/` and `docs/plan/` are historical evidence under `docs/README.md`; these new task reports do not override canonical documentation.

---

## 1. Executive summary

1. **Verified current state:** the running application manages four tables — `profiles`, `mess`, `rooms`, `employes` — with no bedrooms, beds, leases, assignment history, facilities, maintenance, imports, media, audit log, or integrations. Authorization is enforced only in application code because the database connection uses the `postgres` role and bypasses RLS.
2. **Proposal:** the documented target is a tower → unit → bedroom → bed → resident model with assignment history, transfer/move-out, capacity from active beds, scoped roles, maintenance, import, floor plans, reports, audit, and optional integrations/notifications. None of it is implemented.
3. **Verified current state:** the running UI is a blue neutral shadcn theme with `--radius: 0.65rem`. `src/styles/Airtable.css` contains the proposed lime-on-olive tokens but is **not imported** by the app, and Merriweather is **not loaded** by `src/lib/fonts.ts`.
4. **Design-system gap found by calculation:** several raw Airtable token pairings do not meet WCAG 2.2 AA for their intended use — `muted-foreground` on white is 4.25:1, `sidebar-primary-foreground` on `sidebar-primary` is 2.96:1, `ring` on white is 2.32:1, and `border` on white is 1.23:1. The prototype must not silently pretend these pass. Section 6 records the measured values and the accessible treatment used in the design.
5. **Pen tooling:** `pen` CLI `0.3.22` is authenticated and active. The `pencil` MCP connector works when the Pen desktop app is running; after the tool server restarted, the connector failed until `Pen.exe` was relaunched. Read-only inspection of `sawit.pen` succeeded. No global connector configuration was edited.
6. **Prototype risks:** the Pen document schema exposes no click-through prototype/link property. Navigation must therefore be represented by consistent role-aware chrome, a screen index, and annotated destinations, not by a Figma-style interactive prototype. This will be reported as a limitation, not hidden.

---

## 2. Sources inspected

### 2.1 Read fully in this task

| Area                       | Files                                                                                                                                                                                                          |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Repository guidance        | `AGENTS.md`, global OpenCode `AGENTS.md`, `TASK_FOR_AI_AGENT.md`                                                                                                                                               |
| Documentation map          | `docs/README.md`, `docs/proposal/README.md`, `docs/context/README.md`, `README.md`                                                                                                                             |
| Product context and design | `docs/context/00-product-context.md`, `01-prd.md`, `02-roles-permissions.md`, `03-user-flows.md`, `04-architecture.md`, `05-tech-decisions.md`, `06-api-contracts.md`, `07-database.md`, `11-design-system.md` |
| Business proposal          | `docs/proposal/01-ringkasan-eksekutif.md` through `08-pertanyaan-konfirmasi.md`                                                                                                                                |
| Pen skill documentation    | Pencil MCP `SKILL.md`, `execute.md`, `pen-schema.md` (read through `tools.pencil.read_skill` / saved tool output)                                                                                              |

### 2.2 Opened but not line-by-line reviewed

| Area                                   | Files                                                                                                                                                                                                                                                                   | What was checked                                                                                                                        |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Migration, integration, media, roadmap | `docs/context/08-migration-seed.md`, `09-integrations.md`, `10-media-lifecycle.md`, `12-roadmap.md`                                                                                                                                                                     | Status, current-state claims, sequencing, vendor/decision caveats                                                                       |
| Superseded design stub                 | `docs/DESIGN_SYSTEM.md`                                                                                                                                                                                                                                                 | Confirmed it points to `context/11-design-system.md` and states Airtable is not imported                                                |
| Endpoint/table inventories             | `docs/context/06-api-contracts.md`, `07-database.md`                                                                                                                                                                                                                    | Headings, endpoint/resource tables, error codes, proposed table list, constraints                                                       |
| Live source                            | `package.json`, `src/db/schema.ts`, `src/app/layout.tsx`, `src/app/dashboard/layout.tsx`, `src/app/dashboard/page.tsx`, `src/lib/fonts.ts`, `src/config/index.ts`, `src/styles/Airtable.css`, `src/styles/globals.css` token/radius blocks, `src/styles/theme.css` head | Current stack, tables, routes, tokens, font loading, app naming                                                                         |
| Existing Pen design                    | `sawit.pen`                                                                                                                                                                                                                                                             | Page/frame inventory and a read-only screenshot of the warehouse frame; sidebar and KPI component subtrees. No product branding copied. |

I did **not** review every source file in `src/`, did not run the application, did not query the database, and did not run the project test/build/lint commands. Claims about current state are limited to the files above and the canonical documentation.

---

## 3. Verified current state

### 3.1 Stack and data

| Item             | Verified evidence                                                                                                                                         |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework        | Next.js `15.5.29` App Router, React `19.3.1`, TypeScript `5`, Tailwind CSS `4.3.5` (`package.json`)                                                       |
| UI and data      | shadcn/Radix primitives, Lucide, TanStack Table `8.21.3`, Recharts `3.11.3`, dnd-kit, ExcelJS, Zod `4.6.7`, `nuqs`                                        |
| Backend          | Supabase Auth/PostgreSQL; Drizzle ORM `0.45.4`; `postgres` driver `3.4.5`; Server Components/Actions; no public REST API                                  |
| Tables           | `profiles`, `mess`, `rooms`, `employes` (`src/db/schema.ts`)                                                                                              |
| Relations        | `rooms.mees_id → mess.id ON DELETE CASCADE`; `employes."roomId" → rooms.id ON DELETE SET NULL`; all rows carry `user_id → profiles.id`                    |
| Job-role enum    | `supervisor`, `operator`, `engineer`, `mechanic`, `technician`, `driver`, `HRD`, `other` — **not** application RBAC                                       |
| Live auth caveat | Drizzle connects as `postgres`, so RLS is bypassed; authorization depends on application code. Legacy actions were reported to have null-user/scope gaps. |
| Migrations       | `0000`/`0001` reference `beds`/`employes.bed` that are absent live; **never replay**. No live baseline journal.                                           |
| Tests/API/backup | No automated critical-flow tests, no public API contract, no documented restore runbook in the repository.                                                |

### 3.2 Routes and UI

**Verified current state:**

- Auth/onboarding: `/sign-in`, `/sign-up`, `/getting_started`.
- Dashboard: `/dashboard`, `/dashboard/mess`, `/dashboard/mess/[id]`, `/dashboard/rooms`, `/dashboard/rooms/[id]`, `/dashboard/employe`, `/dashboard/analytics`.
- Dashboard layout checks the Supabase user and redirects to `/sign-in`; an incomplete profile redirects to `/getting_started`.
- The sidebar is reported in the docs to link to `/dashboard/inventory`, which has no route.
- `src/app/layout.tsx` imports `globals.css` and `theme.css`; `src/lib/fonts.ts` loads Geist, Geist Mono, Inter, Nunito, Mulish, Instrument Sans, Noto Sans Mono, and Delius Swash Caps.
- `src/styles/globals.css` defines the active blue primary (`oklch(0.623 0.214 259.815)`) and `--radius: 0.65rem`; it derives `--radius-sm/md/lg/xl` from that value.
- `src/styles/Airtable.css` exists with the proposed light/dark OKLCH values and `--radius: 0.45rem`, but no import of it was found under `src/`.
- The app name in `src/config/index.ts` is `Floor`; the repository/proposal is also called DormFlow. Final product naming is **Needs company confirmation**.

---

## 4. Proposal surface relevant to the prototype

Everything in this section is **Proposal** unless labelled otherwise.

### 4.1 Domain and rules

- Hierarchy: tower/building → unit (leased apartment) → bedroom → bed → resident. Legacy `mess` maps roughly to a tower and legacy `rooms` maps to a unit; `rooms` is **not** a bedroom.
- Assignment history is first-class. One open assignment (`scheduled` or `active`) per resident and per bed. Transfer closes the old assignment as `transferred` and creates the new one atomically with no gap. Move-out closes as `completed` with date and reason; records are never deleted.
- Capacity is derived from active beds. Capacity cannot be reduced below occupancy. Locations with active assignments cannot be hard-deleted.
- Overdue planned end dates produce warnings only; no auto-eviction.
- Assignment requires an active resident, active bed, active unit, active lease, and policy match unless an approved exception exists.
- Assignment states: `scheduled`, `active`, `transferred`, `completed`, `cancelled` (terminal for the last three).
- Maintenance transitions: `open → in_progress → resolved → closed`; `in_progress → on_hold → in_progress`; `resolved → reopened → in_progress`. Every transition records actor and timestamp.
- Import master data only, never assignments; idempotent; invalid rows reported; commit is all-or-nothing per approved batch.
- Audit records are append-only and include actor, action, entity, before/after for sensitive changes, timestamp, request id, and source.
- Integration can update approved employee fields only; it can never create assignments or change roles.
- Media is proposal-only, using signed direct uploads and metadata references. Cloudinary is not implemented or approved.

### 4.2 Roles (proposed)

| Role key      | Display name      | Scope                 | Primary UI need                                              |
| ------------- | ----------------- | --------------------- | ------------------------------------------------------------ |
| `super_admin` | Super Admin       | Global                | Configuration, users, roles, all data, audit                 |
| `area_admin`  | Admin Area        | One or more towers    | Units, residents, assignments, reports in scope              |
| `unit_admin`  | Admin Unit        | One or more units     | Residents/assignments in unit; may be merged with area admin |
| `facilities`  | Staf Fasilitas    | Towers/units          | Facilities and maintenance queue                             |
| `room_leader` | Pimpinan Kamar    | One bedroom           | Duties and condition reports                                 |
| `resident`    | Penghuni          | Self                  | Own accommodation, rules, schedule, problem reports          |
| `auditor`     | Auditor           | Global read-only      | Reports, history, audit                                      |
| `integration` | Layanan Integrasi | Global, field-limited | API-only employee sync; no screens required                  |

**Needs company confirmation:** final role names; whether area/unit admin are separate; whether residents have logins; whether two Super Admins are mandatory; MFA/SSO; whether room leaders can create tickets for others; exception approvers.

### 4.3 Feature phases and UI implications

| Phase                  | Features                                                                                                    | Prototype implication                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| F1 core                | Towers, units, bedrooms, beds, residents, assignments, transfer, move-out, occupancy reports, minimum roles | Must be complete and visually primary                                                   |
| F2 operations          | Facilities, rules, room leaders, duties, maintenance, media, import                                         | Full operational screens with status tracking                                           |
| F3 experience          | Interactive floor plan, drag-and-drop board, resident portal                                                | Floor plan + list alternative; resident portal; drag is optional, never the only method |
| F4 communication       | WhatsApp notifications, reminders, analytics                                                                | Notification center and settings must mark provider/template decisions as unconfirmed   |
| F5 integration/hosting | Employee sync, SSO/MFA, hosting evaluation                                                                  | Integration review screen is a proposal preview only                                    |

### 4.4 UI-relevant API errors

The proposed error vocabulary directly drives prototype states: `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `404 NOT_FOUND` for out-of-scope resources, `409 BED_ALREADY_OCCUPIED`, `409 RESIDENT_ALREADY_ASSIGNED`, `409 BED_INACTIVE`, `409 UNIT_INACTIVE`, `409 LEASE_INACTIVE`, `409 CAPACITY_BELOW_OCCUPANCY`, `409 INVALID_TRANSITION`, `409 DUPLICATE_RESIDENT`, `422 GENDER_POLICY_MISMATCH`, `422 IMPORT_HAS_INVALID_ROWS`, and `502 MEDIA_UPLOAD_FAILED`.

---

## 5. Role → flow → screen implications

| Role            | Entry             | Primary flows                                                    | Prototype coverage                                                                           |
| --------------- | ----------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Super Admin     | Global dashboard  | Configure, roles/scopes, users, audit                            | Dashboard, settings, role grants, audit, all admin screens                                   |
| Area/Unit Admin | Scoped dashboard  | Master data, residents, assignments, transfer, move-out, reports | Inventory, unit detail, residents, assignment/transfer/move-out, reports                     |
| Facilities      | Maintenance queue | Triage, assign, update, resolve/close, reopen                    | Maintenance queue, ticket detail, unit facilities                                            |
| Room Leader     | Bedroom view      | Duty schedule, condition reports, resident self view             | Duty board, room operations, report form                                                     |
| Resident        | Resident portal   | Own room/rules/schedule, report a problem                        | Resident home, report form; mobile variant                                                   |
| Auditor         | Read-only reports | Inspect occupancy, assignment history, audit                     | Reports, audit log (read-only)                                                               |
| Integration     | API only          | Employee field sync, conflicts                                   | No user UI; integration run/conflict review shown to admins with “needs confirmation” labels |

**Proposal:** all screens assume server-enforced scopes. The prototype shows scope labels (e.g. “Tower Melati”) but does not implement authorization.

---

## 6. Design-system verification

### 6.1 Verified current state vs proposal

| Aspect        | Current app (verified)                                      | Airtable (proposal)                                                     |
| ------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------- |
| Palette       | Blue primary `oklch(0.623 0.214 259.815)`, neutral surfaces | Lime primary `oklch(0.841 0.238 128.85)`, olive neutrals                |
| Radius        | `0.65rem`                                                   | `0.45rem` (≈ 7.2px; small ≈ 3.2px, md ≈ 5.2px, lg ≈ 7.2px, xl ≈ 11.2px) |
| Typography    | Geist/Inter etc. via `next/font`                            | Merriweather Variable for body/headings — **not loaded**                |
| Activation    | Active in `globals.css`                                     | File exists but not imported                                            |
| Status tokens | No success/warning/info tokens documented                   | Also none; use neutral badge + text + icon                              |

### 6.2 Converted light tokens (for Pen)

Pen fills require hex. Values below were converted from the exact OKLCH values in `src/styles/Airtable.css` using OKLab → linear sRGB → sRGB; they are not new brand colors.

| Token                             | OKLCH                 | Hex       |
| --------------------------------- | --------------------- | --------- |
| `background` / `card` / `popover` | `1 0 0`               | `#ffffff` |
| `foreground`                      | `0.153 0.006 107.1`   | `#0c0c09` |
| `primary`                         | `0.841 0.238 128.85`  | `#9ae600` |
| `primary-foreground`              | `0.405 0.101 131.063` | `#35530e` |
| `secondary`                       | `0.967 0.001 286.375` | `#f4f4f5` |
| `secondary-foreground`            | `0.21 0.006 285.885`  | `#18181b` |
| `muted` / `accent`                | `0.966 0.005 106.5`   | `#f4f4f0` |
| `muted-foreground`                | `0.58 0.031 107.3`    | `#7c7c67` |
| `accent-foreground`               | `0.228 0.013 107.4`   | `#1d1d16` |
| `destructive`                     | `0.577 0.245 27.325`  | `#e7000b` |
| `border` / `input`                | `0.93 0.007 106.5`    | `#e8e8e3` |
| `ring`                            | `0.737 0.021 106.9`   | `#abab9c` |
| `sidebar`                         | `0.988 0.003 106.5`   | `#fbfbf9` |
| `sidebar-primary`                 | `0.648 0.2 131.684`   | `#5ea500` |
| `sidebar-primary-foreground`      | `0.986 0.031 120.757` | `#f7fee7` |

Chart tokens `chart-1`–`chart-5` convert to `#d8d8d0`, `#7c7c67`, `#5b5b4b`, `#474739`, `#2b2b22`. They are all neutral olive-greys; the prototype uses them for charts without implying semantic status.

### 6.3 Contrast check (calculated, WCAG relative luminance)

These are calculated checks against the raw tokens, not a formal audit of the running app.

| Pairing                                           | Ratio       | Result / implication                          |
| ------------------------------------------------- | ----------- | --------------------------------------------- |
| `foreground` on `background`                      | **19.59:1** | Passes AA/AAA                                 |
| `primary-foreground` on `primary`                 | **5.72:1**  | Passes AA normal text                         |
| `destructive` on `background`                     | **4.77:1**  | Passes AA normal text                         |
| `foreground` on `muted`                           | **17.76:1** | Passes                                        |
| `muted-foreground` on `background`                | **4.25:1**  | **Fails AA 4.5:1** for normal text            |
| `muted-foreground` on `muted`                     | **3.86:1**  | **Fails AA normal text**; passes non-text 3:1 |
| `sidebar-primary-foreground` on `sidebar-primary` | **2.96:1**  | **Fails AA normal text**                      |
| `foreground` on `sidebar-primary`                 | **6.40:1**  | Passes AA normal text                         |
| `sidebar-primary` on `background`                 | **3.06:1**  | Passes non-text 3:1 (indicator only)          |
| `ring` on `background`                            | **2.32:1**  | **Fails 3:1** for a focus indicator           |
| `border`/`input` on `background`                  | **1.23:1**  | **Fails 3:1** for essential input boundaries  |

**Prototype treatment (Proposal):** use the raw token values, but do not use failed pairings for their inaccessible purpose:

- Use `foreground` or foreground at 78–85% opacity for essential small secondary text; reserve `muted-foreground` for non-essential/large text or icons.
- Active navigation uses `sidebar-primary` as a 3px indicator and a pale tint, with `foreground` text; alternatively use `primary` fill with `primary-foreground` text (5.72:1). Do not pair `sidebar-primary-foreground` on `sidebar-primary`.
- Inputs use `muted-foreground` for the boundary (4.25:1 non-text passes 3:1) and a high-contrast focus ring (e.g. `primary-foreground` at 2px) rather than the raw `ring` alone.
- Card/dividing borders remain decorative; inputs and focus states get stronger boundaries.
- Record this as a design-system token defect to review; do not silently change the canonical token file.

**Needs company/design confirmation:** whether to adjust the Airtable token values or accept these exceptions. The prototype labels the treatment as an accessibility adaptation, not a new approved theme.

### 6.4 Other design rules carried into the prototype

- Light mode default; no dark-mode screens required for this prototype.
- UI language Indonesian; terms “unit”, “kamar tidur”, “tempat tidur”, “penghuni”; “mess”/“room” only in legacy context.
- Dates `16 Des 2026`, Asia/Jakarta, 24-hour time.
- Desktop persistent sidebar; tablet collapsible; mobile sheet/bottom navigation; tables become stacked cards or scroll with affordance.
- Status is always text + icon, never color alone. No invented success/warning/info tokens.
- 16px minimum body; 14px tables only with adequate contrast/spacing; max three weights; Merriweather proposal.
- Motion is functional only; no decorative motion in operational screens; respect reduced motion.
- No GSK branding, assets, colors, or layout. Do not use `sawit.pen` branding; only generic layout ideas.

---

## 7. Gaps, conflicts, and decisions needed

| ID   | Issue                                                                                                        | Evidence                                                                                                    | Prototype handling                                                                | Decision owner          |
| ---- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | ----------------------- |
| A-01 | Final product name: FLOOR/Floor/DormFlow                                                                     | `src/config/index.ts` = “Floor”; docs say working name; task requires new project “FLOOR — Mess Management” | Use FLOOR as the prototype/project label; add “nama produk perlu konfirmasi” note | Management              |
| A-02 | Hierarchy/capacity assumptions: ≤2 bedrooms per unit, ≤4 residents per bedroom, bunks, every unit in a tower | `docs/context/00`, `proposal/08` §9                                                                         | Visualized as sample data with “asumsi” label; no policy claims                   | Management + operations |
| A-03 | Gender policy, max stay, extension approval                                                                  | `proposal/08` §3                                                                                            | Show gender/stay fields and warning patterns; mark policy values as examples      | Management              |
| A-04 | Resident logins/portal                                                                                       | `proposal/08` §3, `02-roles` §5                                                                             | Include resident portal mock; label “jika akun penghuni disetujui”                | Management + IT         |
| A-05 | Room leader appointment method and whether duties are mandatory                                              | `proposal/08` §3, `03-user-flows` §9                                                                        | Show admin appointment + duty board; label method as provisional                  | Management              |
| A-06 | Area vs unit admin split; final role names                                                                   | `02-roles` §2.2, §8                                                                                         | Use proposed role labels with “usulan” markers; no final RBAC claim               | Management              |
| A-07 | Legacy data reconstruction                                                                                   | `proposal/08` §2, §9                                                                                        | No legacy migration screens; note history starts at go-live or reconstruction TBD | Management + HRD        |
| A-08 | Employee API availability/fields                                                                             | `09-integrations`                                                                                           | Integration preview only; no endpoint details invented; “perlu konfirmasi”        | HR/IT                   |
| A-09 | WhatsApp provider/templates/budget                                                                           | `proposal/08` §7; `09-integrations`; Phase 4                                                                | Notification center shows in-app first; WhatsApp channels marked unconfirmed      | Management              |
| A-10 | Hosting, RPO/RTO, retention                                                                                  | `proposal/08` §6; `08-migration-seed`                                                                       | Out of prototype scope; listed in assumptions                                     | IT + management         |
| A-11 | Maintenance priorities/SLA                                                                                   | `proposal/08` §4; `03-user-flows` §10                                                                       | Show statuses and an “SLA belum ditetapkan” hint, no invented targets             | Management              |
| A-12 | Raw muted/sidebar/ring/border contrast                                                                       | Section 6.3 calculations                                                                                    | Accessible adaptation described; token review flagged                             | Design owner            |
| A-13 | Floor-plan formats/templates                                                                                 | `proposal/08` §2                                                                                            | Schematic plan only; list alternative present; label plan as illustrative         | Operations              |
| A-14 | Future-dated transfers and overlapping reservations                                                          | `03-user-flows` §6, §14                                                                                     | Show immediate/effective-date transfer; note scheduler/out-of-pilot constraint    | Product owner           |
| A-15 | Auditor export of personal data                                                                              | `02-roles` §8                                                                                               | Audit/report screens read-only; export action shown with permission note          | Management              |
| A-16 | Media storage policy and lease documents                                                                     | `10-media-lifecycle`                                                                                        | Use upload placeholders; no Cloudinary claim; label evidence storage as proposal  | Management + IT         |
| A-17 | Mess vs tower/unit terminology                                                                               | `00-product-context` glossary                                                                               | Use tower/unit/bedroom/bed/resident; legacy labels only in a note                 | Company confirmation    |
| A-18 | Merriweather not loaded in app                                                                               | `11-design-system` §4, `fonts.ts`                                                                           | Prototype specifies Merriweather; if Pen substitutes a font, QA records it        | Design owner            |

---

## 8. Pen and MCP tool verification

### 8.1 Actual checks performed

| Check                      | Evidence                                                                 | Result                                                                                                                                   |
| -------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `pen` CLI version          | `pen version`                                                            | `0.3.22`; update `0.3.25` available, not installed                                                                                       |
| `pen` authentication       | `pen status`                                                             | Active session; Ahmad Yusuf Ar-Rafi; workspace **Personal** (`ahmad-yusuf-pesa`); profile link shown                                     |
| Pen desktop process        | `tasklist`                                                               | After restart, no Pen process; launching `Pen.exe` restored the connector                                                                |
| Pencil MCP availability    | `search({query:"pencil"})`, catalog, `tools.pencil.get_app_state()`      | 9 tools exposed: `get_app_state`, `open_document`, `close_document`, `save`, `execute`, `browser`, `comments`, `read_skill`, `get_style` |
| Connector failure observed | First `get_app_state` after restart                                      | `failed to connect to running Pencil app: desktop after 3 retries: transport not connected to app: desktop`                              |
| Connector recovery         | Relaunched Pen desktop, called `get_app_state()` again                   | Returned open documents: `sawit.pen` (focused) and `pencil:pencil-shadcn.pen`                                                            |
| Pen skill docs             | `read_skill()` root + `execute.md` + `pen-schema.md`                     | Current tool API and `.pen` schema understood; `.pen` files are encrypted and must be accessed only via MCP                              |
| Read-only existing design  | `tools.pencil.execute` on `sawit.pen` with Print/Get/TakeScreenshot only | Page `Page 1`, 16 top-level frames, reusable Sidebar/KPI components; reference screenshot returned                                       |
| Existing file untouched    | Filesystem                                                               | `sawit.pen` remains 5,044,453 bytes, last modified 10 Dec 2026; no edit call was made                                                    |
| Global config changes      | None                                                                     | No connector or OpenCode configuration was edited; no backup was required                                                                |

### 8.2 Important tool limitations

- **Pen desktop must be running.** The MCP connector is a bridge to the desktop app, not a standalone service. If the app is closed or the tool server restarts, calls fail until it is relaunched.
- **`.pen` files are encrypted.** Use only MCP tools; never Read/Grep the file directly.
- **No click-through prototype property was found** in the documented `.pen` schema. Text supports `href`, but there is no frame-to-frame interaction model documented in the available tool schema. “Navigable” will mean a consistent shell, screen index, and labelled destinations; this limitation will be tested and reported honestly.
- **New-document naming:** `open_document` describes the `name` argument as a short kebab-case name. The exact requested title `FLOOR — Mess Management` will be attempted; if the tool normalizes it, the actual title/URI will be reported rather than silently changed.
- **Local vs cloud destination:** creation may produce a local `.pen` file under `~/.pencil/documents/<uuid>/`. If a cloud project/link is not exposed by this tool, the exact local path will be reported as the limitation.
- **Cost:** no paid `pen` AI generation will be used. Canvas creation via MCP is the primary route. Any unexpected charge will be reported before proceeding.

### 8.3 Existing design reference

`sawit.pen` is an agri-tech/warehouse dashboard with a left sidebar, KPI cards, data tables, and right-side detail panels. Only generic layout patterns were noted; no branding, colors, labels, or assets will be reused. `pencil-shadcn.pen` is open in the app but was not inspected or modified.

---

## 9. Risks for the prototype

1. **Misrepresenting proposal as policy.** Mitigation: persistent “Proposal” markers, an assumptions screen, and this audit’s decision table.
2. **Navigation expectations.** Mitigation: consistent role-aware shells, screen index, explicit flow annotations; disclose the lack of click-through.
3. **Accessibility token failures.** Mitigation: documented accessible adaptations; avoid failed pairings; flag token review.
4. **Font substitution.** Mitigation: specify Merriweather; verify rendered output and report substitution.
5. **Scope explosion.** Mitigation: one prototype screen per documented workflow; avoid inventing undocumented modules.
6. **Sensitive data.** Mitigation: fictional names, masked identifiers, no real employee records, no credentials.
7. **Tool instability.** Mitigation: verify document URI before/after saves; save after each page; keep `sawit.pen` untouched.

---

## 10. What was not verified

- No database query, migration, seed, or production write was performed.
- No application build, lint, or test command was run; no runtime behavior was exercised.
- No formal WCAG audit or contrast tool was run against a browser; ratios in Section 6.3 are calculated from converted token values.
- Pen cloud workspace/project creation, save behavior, and cross-device visibility are not yet verified; the next stage will record the actual result.
- Merriweather availability inside the Pen renderer is not yet verified.
- Click-through navigation support in Pen desktop is unverified; the schema and available tools do not document it.
- Only the frames/components listed above were inspected in `sawit.pen`; the whole file was not audited.

---

## 11. Stage 1 conclusion

The documentation is sufficient to design a coherent prototype, but it describes a **proposal**, not an approved product. The prototype must be explicit about assumptions, use the proposed Airtable light direction with accessibility corrections, cover all documented roles and workflows, and avoid implementing or implying unapproved policy. The Pen connection is usable with the desktop app open; no configuration change is needed. The next stage is the screen and flow plan in `docs/plan/`.
