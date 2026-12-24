# FLOOR Prototype — Design Audit and Current-State Analysis

**Date:** 22 December 2026  
**Stages covered:** Stage 1 — audit, research, and current-state analysis  
**Scope:** Read-only audit of the existing FLOOR Pen.dev/Pencil prototype and the evidence needed to plan a redesign. No `.pen` artifact, application code, style, token, dependency, schema, or runtime configuration was changed.  
**Companion plan:** [10-floor-prototype-redesign-plan.md](../../plan/10-floor-prototype-redesign-plan.md)

**Labels used:** **Verified** · **Proposal** · **Needs confirmation**

> **Status:** The FLOOR redesign programme remains a **Proposal**. The prototype is a proposed future product experience, not evidence that the running application already implements those workflows. The running application is the source of truth for **Verified** current state. All organisation-specific policy, vendor, role, and operational decisions remain **Needs confirmation** unless separately approved.

---

## 1. Executive summary

1. **Verified — live prototype inventory:** the accessible shared Pen.dev design contains **9 pages and 34 frames**. The live page name `02 · Dasbor` differs slightly from the task list name `02 • Dashboard`; all other page themes match. The artifact is read-only through the shared link.
2. **Verified — the prototype is comprehensive but overcrowded:** it covers admin, resident, maintenance, reporting, governance, and design-system surfaces with clear Indonesian copy, consistent role framing, and unusually complete success/conflict/empty states. The recurring weakness is density: wide 1440px screens combine narrow sidebars, 11–13.5px text, stacked KPI/action bands, bordered cards, tables, and right-hand detail panes. Hierarchy and rhythm vary between tabs.
3. **Verified — design-system conflict:** the running app does **not** use Airtable. The active stylesheet is blue-themed with `--radius: 0.65rem`; `src/styles/Airtable.css` is not imported, and Merriweather is not loaded. The prototype follows the Airtable proposal with documented accessibility adaptations.
4. **Verified — accessibility defects in raw tokens:** calculated checks against raw Airtable tokens show failures for small secondary text, active sidebar text, focus rings, and essential boundaries. The prototype already substitutes six adaptation tokens for some uses, but typography sizes still fall below the documented 16px body / 14px table target.
5. **Verified — active product is much smaller than the prototype:** the live schema has `profiles`, `mess`, `rooms`, and `employes` only, with no bedroom, bed, lease, assignment history, maintenance, import, audit, or role-scoped application access. The active UI is a blue neutral shadcn app with a dead `/dashboard/inventory` link.
6. **Conflict — design reference:** `DESIGN.md` is an extraction of Airtable’s marketing website, not a FLOOR operational design system. It specifies Airtable’s near-black `#181d26`, white canvas, generous section spacing, coral/forest cards, no-hover rule, and licensed Haas Grotesk. It conflicts with FLOOR’s canonical Airtable proposal and with the active app. **Needs confirmation** which visual direction the company wants.
7. **Verified — tooling limits:** live inspection succeeded through the shared Pen link in a browser. Pencil desktop MCP and local `.pen` CLI reads were unavailable in this session. Click-through playback and formal keyboard/screen-reader testing remain unverified.
8. **Priority:** fix the shared token/typography/density system first, then apply one calm shell and page rhythm across all nine tabs, then resolve policy and brand-direction decisions before any Stage 3 artifact edits.

---

## 2. Scope, method, and evidence limits

### 2.1 In scope

- Product and domain framing from canonical FLOOR documentation.
- Active application styling, data model, and route structure as current-state context only.
- All nine prototype tabs and every frame visible in the shared Pen design.
- Prior QA measurements where corroborated by direct observation.
- Public Airtable, shadcn/ui, and Airtable pages as references.
- Reproducible findings and a comparison rubric suitable for planning.

### 2.2 Out of scope

- Editing or producing a new prototype.
- Implementing application code, migrations, or design tokens.
- Running the application, querying the live database, or testing real employee data.
- Formal WCAG conformance testing or usability testing with company staff.
- Approving any proposed policy, role model, vendor, or feature phase.

### 2.3 Evidence basis

| Evidence type               | How it was accessed                                          | What it supports                                                                  | Limitation                                                                                         |
| --------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Live shared Pen design      | Browser via `agent-browser`, shared URL named in Section 3.4 | Page/frame inventory, page names, live rendering of pages `00` and `08`           | No desktop MCP; no direct layer/style extraction; only selected pages revisited at full resolution |
| QA exports and measurements | 34 PNG exports and QA report dated 21 Dec 2026               | Pixel-level typography, spacing, structure, contrast calculations, state coverage | Static snapshots; not an interactive run; local-to-shared parity unproven                          |
| FLOOR repository            | Read-only file inspection                                    | Current app, schema, routes, docs, design-system status                           | No runtime or database query; no build/lint/test run                                               |
| External references         | `webfetch` on public pages                                   | Observations about Airtable, shadcn/ui, Airtable                                  | Public pages can change; observations are point-in-time                                            |
| Prior audit/plan/QA         | Markdown reports in `docs/`                                  | Historical context and prior measurements                                         | Treated as historical evidence, checked against current files where feasible                       |

**Disclosure:** the local `.pen` file was verified only at filesystem metadata level (path, size, timestamp, hash). Its contents were not read or grepped. The shared-link design was accessed read-only through the browser. Parity between the local file and the shared link could not be proven because the local CLI schema check failed and Pencil desktop MCP was unreachable.

---

## 3. Repository, references, and current-state context

### 3.1 Repository verification

| Path                                                                                                            | Verified status                 | Relationship                                              |
| --------------------------------------------------------------------------------------------------------------- | ------------------------------- | --------------------------------------------------------- |
| `C:\Dev\web\dormflow-management-system`                                                                         | **Does not exist**              | Supplied path is stale or from another machine            |
| `C:\Dev\web`                                                                                                    | **Does not exist**              | —                                                         |
| `C:\Dev\Projects\Web\mess-management-system`                                                                    | Exists; Git root; branch `main` | The verified FLOOR project; README also names it DormFlow |
| `C:\Dev\Projects\Web\gsk\gsk-web`                                                                               | Exists                          | Separate GSK reference project; not modified              |
| `C:\Users\Ahmad Yusuf Ar rafi\.pencil\documents\b43b7904-e729-4940-b40e-dffb19095649\floor-mess-management.pen` | Exists; metadata only           | Current local FLOOR Pen artifact                          |
| `C:\Users\Ahmad Yusuf Ar rafi\.pencil\documents\3eabfa32-e57b-428d-9384-862b99fb89cc\sawit.pen`                 | Exists; metadata only           | Separate Sawit reference; untouched                       |

**Verified:** the FLOOR report destinations are under `C:\Dev\Projects\Web\mess-management-system\docs\`. The missing `C:\Dev\web` tree and the README “dormflow-management-system” naming discrepancy are documented rather than silently resolved.

### 3.2 Instructions, documentation, and prior reports inspected

**Instructions and design references**

- `AGENTS.md`
- `TASK_FOR_AI_AGENT.md`
- `DESIGN.md` — read in full; Airtable marketing-site extraction
- `README.md`
- `docs/README.md`
- `docs/DESIGN_SYSTEM.md` — superseded stub pointing to canonical context
- `src/styles/Airtable.css`
- `docs/context/11-design-system.md`

**Product, proposal, and technical context**

- `docs/context/README.md`
- `docs/context/00-product-context.md`
- `docs/context/01-prd.md`
- `docs/context/02-roles-permissions.md`
- `docs/context/03-user-flows.md`
- `docs/context/07-database.md` — current-state schema and start of proposed model
- `docs/context/12-roadmap.md` — phases, dependencies, and sequencing
- Headings reviewed for `docs/context/04-architecture.md`, `08-migration-seed.md`, `09-integrations.md`, and `10-media-lifecycle.md`
- `docs/proposal/README.md`
- `docs/proposal/08-pertanyaan-konfirmasi.md`
- Documentation tree under `docs/` inventoried, including nested folders

**Prior prototype work**

- `docs/plan/09-floor-prototype-screen-plan.md`
- `docs/reports/analysis/09-floor-prototype-readiness-audit.md`
- `docs/reports/testing/04-floor-prototype-qa-report.md`

### 3.3 Application files inspected read-only

- `package.json`
- `src/config/index.ts` — app name `Floor`
- `src/db/schema.ts` — `profiles`, `mess`, `rooms`, `employes`
- `src/app/layout.tsx` — root stylesheet imports
- `src/lib/fonts.ts` — loaded font families
- `src/styles/globals.css` — active blue palette and radius
- `src/styles/Airtable.css` — unimported Airtable proposal
- `src/app/dashboard/layout.tsx`, `src/app/dashboard/page.tsx`, `src/app/dashboard/employe/page.tsx`
- Dashboard sidebar and site-header components
- `src/app` route listing and `src/components` tree structure

No `.env` file, credential, token, private employee record, or production data was opened or copied.

### 3.4 Pen, browser, MCP, CLI, and skill availability

| Tool/channel            | Availability                         | Actual use                                                                         | Result / limitation                                                                           |
| ----------------------- | ------------------------------------ | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Shared Pen browser link | Available                            | Opened in read-only browser session; enumerated pages/frames; captured screenshots | Used as primary live artifact evidence                                                        |
| QA export sheets        | Available in temp tooling folder     | Reviewed all nine page groups, 34 frames total                                     | Corroborates pixel detail; dated 21 Dec 2026                                                  |
| `agent-browser`         | Installed `0.39.1`                   | Navigated shared link, inspected layers/pages, screenshots                         | Working                                                                                       |
| Pen CLI                 | Installed and authenticated `0.3.22` | Version/status; attempted local document read                                      | Failed: schema version mismatch (`expected 2.26, got 2.28`). Update to `0.3.25` not installed |
| Pencil MCP tools        | 9 tools listed                       | Attempted `get_app_state` / desktop connection                                     | Failed: desktop transport not connected; `EPERM \\.\pipe\pencil-desktop`. No edit attempted   |
| Pencil desktop app      | Not reachable from this session      | —                                                                                  | Local `.pen` could not be inspected via MCP                                                   |
| Skills                  | Available in harness                 | `writing-plans` loaded for planning format                                         | Other design/frontend skills available but not executed; no files changed by skills           |

**Shared design URL:** `https://app.pen.dev/s/XR5fI6WuIMEF8ZgvZ60sgYu8VmZ8mven2VhV17gdZ54`

### 3.5 External references verified

| URL                                     | Observation                                                                                                                                                                                                                                                                                                                                                                                                                         | Relevance / boundary                                                                                                                                            |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `https://www.airtable.com`              | Editorial marketing page with white canvas, dark ink, near-black CTA, generous whitespace, restrained type, colorful signature cards, and product/workflow sections                                                                                                                                                                                                                                                                 | Benchmark for principles only: clear hierarchy, confident neutral canvas, calm rhythm. Not a product UI spec and not permission to reuse assets, copy, or fonts |
| `https://ui.shadcn.com/docs/components` | Component index listing 70+ primitives including Accordion, Alert, Avatar, Badge, Breadcrumb, Button, Calendar, Card, Chart, Checkbox, Combobox, Command, Data Table, Dialog, Drawer, Dropdown Menu, Empty, Field, Input, Input Group, Item, Label, Pagination, Popover, Progress, Radio Group, Scroll Area, Select, Separator, Sheet, Sidebar, Skeleton, Slider, Switch, Table, Tabs, Textarea, Toast, Toggle, Tooltip, Typography | Confirms building blocks exist; does not confirm every block is installed in this repo                                                                          |
| `https://ui.shadcn.com/blocks`          | Featured blocks include `dashboard-01`, `sidebar-07`, `sidebar-03`, `login-03`, `login-04`; categories for Sidebar/Login/Signup                                                                                                                                                                                                                                                                                                     | Reference patterns for planning; `npx shadcn add ...` was **not** run                                                                                           |
| `https://www.shadcn.io/design/airtable` | Lime-on-olive palette, Luma style, Merriweather, Lucide, `--radius: 0.45rem`, light/dark tokens                                                                                                                                                                                                                                                                                                                                     | Confirms Airtable is a real theme reference and matches `Airtable.css`                                                                                          |

---

## 4. Verified current-state architecture and design summary

### 4.1 Running application

| Aspect        | Verified current state                                                                                                                                                                                 | Evidence                                                           |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| Framework     | Next.js 15.5.29 App Router, React 19.3.1, TypeScript 5, Tailwind CSS 4.3.5                                                                                                                             | `package.json`                                                     |
| UI/data stack | shadcn/Radix, Lucide, TanStack Table, Recharts, dnd-kit, ExcelJS, Zod 4, `nuqs`                                                                                                                        | `package.json`, prior audit                                        |
| Backend       | Supabase Auth/PostgreSQL, Drizzle ORM, `postgres` driver, Server Components/Actions, no public REST API                                                                                                | `package.json`, `docs/context/07-database.md`                      |
| Tables        | `profiles`, `mess`, `rooms`, `employes`                                                                                                                                                                | `src/db/schema.ts`                                                 |
| Relations     | `rooms.mees_id -> mess.id` (`ON DELETE CASCADE`); `employes.roomId -> rooms.id` (`ON DELETE SET NULL`)                                                                                                 | `src/db/schema.ts`, prior audit                                    |
| Roles         | `profiles.role` is a **job role** (`supervisor`, `operator`, `engineer`, `mechanic`, `technician`, `driver`, `HRD`, `other`), not application RBAC                                                     | `docs/context/00-product-context.md`, prior audit                  |
| Authorization | Drizzle uses the `postgres` role, bypassing RLS; authorization depends on application code                                                                                                             | `docs/context/07-database.md`                                      |
| Active routes | `/dashboard`, `/dashboard/mess`, `/dashboard/mess/[id]`, `/dashboard/rooms`, `/dashboard/rooms/[id]`, `/dashboard/employe`, `/dashboard/analytics`; auth at `/sign-in`, `/sign-up`, `/getting_started` | `src/app` route listing, prior audit                               |
| Dead link     | Sidebar links to `/dashboard/inventory`, which has no route                                                                                                                                            | Sidebar component, prior audit                                     |
| Active theme  | Blue primary `oklch(0.623 0.214 259.815)`, neutral surfaces, `--radius: 0.65rem`, Geist/Inter-era font loading                                                                                         | `src/styles/globals.css`, `src/lib/fonts.ts`, `src/app/layout.tsx` |
| Airtable      | `src/styles/Airtable.css` exists, `--radius: 0.45rem`, not imported anywhere under `src/`                                                                                                              | Import search, root layout                                         |
| Fonts         | Loaded families include Geist, Geist Mono, Inter, Nunito, Mulish, Instrument Sans, Noto Sans Mono, Delius Swash Caps; Merriweather is not loaded                                                       | `src/lib/fonts.ts`                                                 |
| Naming        | App config says `Floor`; repo/proposal also use DormFlow; prototype uses FLOOR                                                                                                                         | `src/config/index.ts`, `README.md`, `TASK_FOR_AI_AGENT.md`         |

### 4.2 Canonical FLOOR terminology and proposed target (not implemented)

**Proposal** — the target hierarchy is **tower → unit → bedroom → bed → resident**, with assignment history, leases, facilities, maintenance, imports, audit, and role scopes. Legacy `mess` approximates a tower and legacy `rooms` approximates a leased unit, not a bedroom. No bedroom, bed, assignment, facility, maintenance, media, import, audit, or integration tables exist live. Migrations `0000`/`0001` reference a `beds` table that is absent live and **must never be replayed**.

### 4.3 Design-system conflict summary

| Source                                                         | Status                                                | Visual direction                                                                                                                  | Conflict                                                                                                                        |
| -------------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `src/styles/globals.css`                                       | **Verified active** in running app                    | Blue primary, neutral shadcn, `0.65rem` radius                                                                                    | Not Airtable; not FLOOR prototyped design                                                                                       |
| `docs/context/11-design-system.md` + `src/styles/Airtable.css` | **Proposal** for FLOOR UI                             | Lime/olive Airtable, Merriweather, `0.45rem`, light default                                                                       | Raw tokens fail several AA checks; not imported; font not loaded                                                                |
| `DESIGN.md`                                                    | Untracked local file; **intended reference per task** | Airtable marketing extraction: white, near-black `#181d26`, Haas Grotesk, 96px section spacing, coral/forest cards, no-hover rule | Not FLOOR-specific; licensed font/branded cards must not be copied; conflicts with Airtable and current app                     |
| Current prototype                                              | **Proposal** artifact                                 | Airtable-derived tokens with adaptive overrides and denser 1440px layouts                                                         | Implements Airtable palette but deviates in typography and density; shares DESIGN.md only in general restraint/whitespace goals |

**Needs confirmation:** the company/design owner must choose whether FLOOR gravitates toward Airtable-like neutral operational restraint, Airtable’s olive/lime identity, a restrained synthesis, or the existing blue shadcn look. This audit does not silently resolve that conflict. The plan proposes a synthesis of Airtable principles with accessible Airtable-derived roles, subject to approval.

---

## 5. Prototype inventory and screen-by-screen findings

### 5.1 Access and completeness

- **Verified live inventory:** 9 pages, 34 frames, 37 variables per C00 and prior QA.
- **Frame breakdown:** 24 core screens (`S01`–`S24`), 5 state frames (`S01.1`, `S10.1`, `S12.1`, `S17.1`, `S18.1`), 3 supporting frames (`S04m`, `S07b`, `C00`), and 2 cover/map frames (`P00`, `P01`).
- **All frames were reviewed**: inventory directly from the live share; `P00`/`P01` and `C00` also visually confirmed in the live browser; every frame reviewed in the Dec 21 QA export contact sheets. Live `02 · Dasbor` vs task `02 • Dashboard` is a naming difference only.
- **Not verified:** frame-to-frame click-through behavior, focus order, screen-reader output, actual font availability in the Pen renderer, and local-vs-shared file parity.

### 5.2 Page 00 — `00 · Sampul & Peta` (2 frames)

| Frame                          | Purpose and observed design                                                                                                       | Strengths                                                                                      | Findings / risks                                                                                                                                                                           |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `P00 · Sampul Prototipe`       | Cover for the proposal prototype. Large serif declarative headline, mint/olive blocks, FLOOR mark, “Prototype · Proposal” framing | Clear proposal status; calm editorial cover; uses whitespace better than operational screens   | **Needs confirmation:** product naming; cover styling leans Airtable/editorial and is closer to marketing than operations. Large color blocks should not become a UI template              |
| `P01 · Peta Prototipe & Peran` | Map/index of screens and roles, dense text/card index                                                                             | Useful navigation substitute because click-through is unavailable; makes role coverage visible | **Finding:** tiny type and dense multi-column index; hard to scan for first-time client viewers. **Proposal:** simplify into grouped page map with role chips and short route descriptions |

### 5.3 Page 01 — `01 · Akses` (3 frames)

| Frame                                      | Purpose and observed design                                                                             | Strengths                                                                       | Findings / risks                                                                                                                                                                                                          |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `S01 · Masuk`                              | Desktop split-screen sign-in: form on left, decorative olives/mint circles on right; local/email fields | Clear single primary action; calm right-panel contrast; proposal badge visible  | **Finding:** split marketing panel consumes space for a daily utility; field/helper text is small. **Proposal:** simplify to a focused auth card on neutral canvas, retain one restrained brand panel only at wide widths |
| `S01.1 · Masuk — galat, validasi & memuat` | Variant showing error, validation, and loading states                                                   | Excellent state coverage; inline validation and button loading represented      | **Finding:** several states stacked in one frame can confuse reviewers unless labelled as a state sheet. **Proposal:** separate “state specimens” from the default screen in documentation/design                         |
| `S02 · Akses ditolak`                      | Centered permission-denied card with explanation and next step                                          | Plain-language explanation; avoids leaking out-of-scope data; has recovery path | **Finding:** visually sparse relative to other screens and lacks role/scope context chip. **Proposal:** standardize as shared `Result`/empty-state pattern with scope context, request-access guidance, and support path  |

### 5.4 Page 02 — `02 · Dasbor` (3 frames)

| Frame                              | Purpose and observed design                                                                             | Strengths                                                                                              | Findings / risks                                                                                                                                                                                                                                                |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `S03 · Dasbor Admin`               | Admin operating dashboard: greeting/context, KPI tiles, action lists, operational cards, dense tables   | Role-appropriate landing page; prioritizes occupancy, alerts, and work queues; statuses use text/chips | **Finding:** too many equally weighted cards and tiny KPI labels; primary next action is unclear; key metrics compete with chrome. **Proposal:** one “needs attention” band, 3–4 dominant KPI tiles, secondary queues below; reduce card borders                |
| `S04 · Beranda penghuni`           | Resident home: large serif greeting, own room/assignment summary, duty/rules cards, problem-action card | Clear human tone; strong resident-centric hierarchy compared with admin; actions readable              | **Finding:** decorative serif is heavy for an operational home; card stack is long; status/action priority could be clearer. **Proposal:** keep warm tone with one serif accent only in greeting; prioritize “your bed/room”, next duty, open report, and rules |
| `S04m · Beranda penghuni (ponsel)` | Mobile resident home: stacked cards, bottom navigation, large touch targets                             | Best responsive example in prototype; clear stacking; bottom nav suits a narrow resident view          | **Finding:** still has small helper text and repeated bordered cards; bottom nav needs safe-area and label checks. **Proposal:** standardize mobile card collapse and 44px targets; define mobile scope for admin flows too, not only resident                  |

### 5.5 Page 03 — `03 · Unit & Denah` (4 frames)

| Frame                            | Purpose and observed design                                                                                   | Strengths                                                                                                                 | Findings / risks                                                                                                                                                                                                                                                                                                 |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `S05 · Unit & kapasitas`         | Unit inventory at 1440px: sidebar, filter/search controls, KPI band, tabbed unit table, row actions           | Complete inventory concept; exposes tower/unit/bedroom/bed capacity and status; list is authoritative                     | **Finding:** dense table with 11–13px text; filter row and multiple action buttons compete; repeated pills add visual noise. **Proposal:** reduce columns to scannable essentials, move secondary data to detail; 14px table text, sticky header, one primary action, row-level overflow menu                    |
| `S06 · Detail unit`              | Unit detail: breadcrumb, unit header/status, lease/facility facts, bedroom/bed occupancy list, rules, actions | Strong information grouping; connects capacity, occupants, facilities, and rules; clear back path                         | **Finding:** right column and header actions are crowded; many bordered subcards flatten hierarchy; metadata is small. **Proposal:** summary header + two-column detail with clear section hierarchy; make occupancy the visual anchor; demote metadata labels                                                   |
| `S07 · Denah interaktif`         | Interactive floor-plan view: schematic unit/bedroom/bed cards, legend, selected-bed side panel, list toggle   | Good accessibility alternative; shows room/bed status with text and color; schematic rather than fake architectural claim | **Finding:** schematic cards look like more cards rather than a spatial plan; selected-state and legend are visually subtle; busy right panel. **Proposal:** stronger spatial grouping for bedrooms/beds, one legend placement, dedicated inspector panel, visible focus/selection, and tighter list/plan toggle |
| `S07b · Denah — tampilan daftar` | List alternative for the same unit                                                                            | Satisfies non-visual/keyboard-reachable alternative; same data as plan                                                    | **Finding:** duplicates the card-heavy pattern rather than offering a truly compact list. **Proposal:** use a dense responsive table/list with status text and direct bed actions; share filter/state with plan view                                                                                             |

### 5.6 Page 04 — `04 · Penghuni & Penempatan` (7 frames)

| Frame                                            | Purpose and observed design                                                                              | Strengths                                                                                   | Findings / risks                                                                                                                                                                                                                                                                  |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `S08 · Penghuni`                                 | Resident directory: KPI band, search/filter toolbar, table with assignments/status, row actions          | Complete directory model; status and bed/unit context visible; action hierarchy present     | **Finding:** very dense toolbar + KPI + table + buttons; small type; table rows tall yet text tiny; multiple primary-looking buttons. **Proposal:** simplify toolbar, make search dominant, collapse KPIs, limit row actions to primary + overflow menu                           |
| `S09 · Detail penghuni`                          | Resident profile: identity, employment, current placement, assignment history, actions                   | Good 360-degree view; personal data masking and history are clear; action labels specific   | **Finding:** many bordered blocks and right-side cards; hierarchy between current assignment and history is weak; tiny metadata. **Proposal:** sticky identity summary with current placement as hero; timeline/table for history; group private fields and audit-related actions |
| `S10 · Penempatan baru`                          | Assignment form: resident, tower/unit/bedroom/bed selection, dates, notes, sticky summary panel          | Strong step logic; shows constraints and summary; good explicit CTA; confirmation awareness | **Finding:** form is long and narrow; many bordered selects compete; summary panel adds density. **Proposal:** 2-step or sectioned form with one summary rail, inline availability feedback, stronger field affordances, clear disabled/error states                              |
| `S10.1 · Penempatan baru — konflik & alternatif` | Conflict state after placement failure, with alternative beds and retry/back                             | Excellent error recovery; names conflict and offers alternatives; preserves data            | **Finding:** alert + alternative cards + summary stack is dense; alt cards omit quick comparison fields at a glance. **Proposal:** structured conflict alert and compact comparison list (unit, bedroom, bed, policy fit, action); keep failed values intact                      |
| `S11 · Pindah kamar`                             | Transfer form with current placement, target selection, effective date, summary, policy note             | Covers atomic transfer rule; shows current vs new; confirmation CTA                         | **Finding:** same density and tiny helper text as S10; summary panel repeats form fields without extra decision value. **Proposal:** show before → after compact summary; make target bed availability primary; explain effective date and no-gap rule near date                  |
| `S12 · Rencana keluar & perpanjangan`            | Exit/extension queue: filters, table, summary stat tiles, policy hint                                    | Connects expiry review to actions; overdue is text+icon; batch-like workflow is clear       | **Finding:** dense table and KPI strip; multiple action types in each row; small text; policy hint competes. **Proposal:** split into “Needs decision” queue with clear row primary action; summary counts secondary; status labels consistent                                    |
| `S12.1 · Rencana keluar — konfirmasi`            | Move-out confirmation/success state with resident, bed, date, status, notification note and next actions | Strong confirmation pattern; explicit consequence and audit/log messaging                   | **Finding:** uses large green success surface with multiple CTAs; policy/notification copy is dense. **Proposal:** concise confirmation summary, one primary next step plus secondary links; separate success toast from full page where possible                                 |

### 5.7 Page 05 — `05 · Operasional` (6 frames)

| Frame                                      | Purpose and observed design                                                                                         | Strengths                                                                                                           | Findings / risks                                                                                                                                                                                                                                                                                    |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `S13 · Kamar & fasilitas`                  | Bedroom/unit selection, facility inventory and condition, rules, actions                                            | Good operational domain coverage; status labels and condition visible; clear location selectors                     | **Finding:** facility cards and rules list are dense; icons/status pills small; too many borders. **Proposal:** facility table/list with condition + linked ticket count; rules separated as read-only policy block; clearer selection header                                                       |
| `S14 · Jadwal tugas`                       | Weekly duty board with day columns, assignment cards, side panels for actions/notes                                 | Useful planning view; week range and residents clear; statuses shown                                                | **Finding:** small text and dense columns; green highlight for selected/active may overpower status semantics; side panels crowded. **Proposal:** cleaner week grid with typographic hierarchy, consistent status tokens, reduced highlighting, and a single contextual action area                 |
| `S15 · Pemeliharaan`                       | Maintenance queue: KPI strip, tabs/filters, ticket table, priority/status chips, action affordance                  | Clear operational queue; priorities visible; “add ticket” action present                                            | **Finding:** tiny type; KPI strip and tabs compete; row actions and icons dense; status color usage inconsistent with accessible text emphasis. **Proposal:** simplify to queue first, summary second; one primary “Buat tiket”; sticky filter bar; consistent ticket status component              |
| `S16 · Detail tiket`                       | Ticket detail: description, photos, status timeline, resolution, actions (assign, start, resolve, close), side info | Strong lifecycle representation; next actions explicit; audit/actor/timestamps visible; good state variant coverage | **Finding:** right column and action stack dense; green CTA may overstate completion state; small metadata. **Proposal:** header with ticket ID/status/priority, main timeline, compact side panel; one primary transition button matching current state; secondary transitions in overflow/confirm |
| `S17 · Lapor masalah`                      | Problem report form: location, category, description, priority, photo upload, reporter; side guidance               | Resident-friendly form; clear required markers; guidance helpful                                                    | **Finding:** dense two-column guidance; photo dropzone and fields small; helper copy long. **Proposal:** single-column form on mobile, short guidance aside on desktop; clearer upload/list pattern and submit feedback                                                                             |
| `S17.1 · Lapor masalah — laporan terkirim` | Submission success: reference number, location, category, status, next-step actions                                 | Clear confirmation and ticket reference; next steps are explicit                                                    | **Finding:** green banner + multiple actions; status pill could be stronger. **Proposal:** standard success result pattern with ticket ID, status, and two actions; avoid large tinted slabs                                                                                                        |

### 5.8 Page 06 — `06 · Data & Laporan` (4 frames)

| Frame                                    | Purpose and observed design                                                                       | Strengths                                                                                                        | Findings / risks                                                                                                                                                                                                                                                                                  |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `S18 · Impor penghuni`                   | CSV import validation: stepper, summary counts, per-row validation table, right guidance/actions  | Excellent risk communication, row-level reasons, “no assignments created” reassurance, downloadable error report | **Finding:** dense and text-heavy; small table type; right column stacks actions and rules in tiny text. **Proposal:** make validation summary the hero, table full-width, move rules to collapsible help; clear step navigation and disabled states                                              |
| `S18.1 · Impor penghuni — impor selesai` | Import completion summary with counts, file, time, ID, actions                                    | Clear completion state; auditable metadata; offers next steps                                                    | **Finding:** sparse white card with heavy green banner; information architecture okay but visually disconnected from S18. **Proposal:** use a consistent result/summary component; emphasize imported vs skipped counts; one primary next action                                                  |
| `S19 · Laporan hunian`                   | Occupancy report: filters, KPI band, chart/bar list by tower, unit table, upcoming exits, exports | Good reporting breadth; scope/date visible; export actions; derived metrics                                      | **Finding:** KPI + chart + table + side lists create heavy density; tiny labels; chart palette is neutral olive-greys and may be hard to distinguish. **Proposal:** filter bar + KPI row + one primary chart; move units/upcoming exits to tabs; improve chart differentiation beyond color alone |
| `S20 · Log audit`                        | Audit log: search/filter bar, event table, detail drawer/panel with before/after, export          | Strong audit review model; filters, actor/action/entity, read-only cue, detail panel                             | **Finding:** dense table and detail panel; tiny timestamps; long event strings; color chips for result compete. **Proposal:** table with compact key columns and details drawer; emphasize actor/action/entity/time; filter chips; clear read-only and export scope                               |

### 5.9 Page 07 — `07 · Tata Kelola` (4 frames)

| Frame                      | Purpose and observed design                                                                                | Strengths                                                                                                    | Findings / risks                                                                                                                                                                                                                                                     |
| -------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `S21 · Notifikasi`         | Notification center: filter tabs, list of events with type/status, channel preferences card                | Comprehensive in-app notification model; explicit WhatsApp unconfirmed labeling; preference summary          | **Finding:** dense list plus card-heavy preference pane; tiny metadata; color-coded event types compete. **Proposal:** grouped notification feed with unread/severity text cues and compact preferences; clearly separate confirmed in-app from unconfirmed channels |
| `S22 · Pengaturan`         | Settings: profile, display/locale/timezone/date format, assumptions register, save action, save feedback   | Good explicit assumptions register; verification/save state shown; localized fields                          | **Finding:** assumptions table has tiny text; multiple regions compete; save button far from changed fields. **Proposal:** settings sections with sticky/contextual save, refine assumptions disclosure, make timezone/locale readable                               |
| `S23 · Peran & wilayah`    | Role/scope administration: people table, add/edit form, role matrix/summary, audit note                    | Clear scope model; role names marked proposed; grant/revoke actions; audit visibility                        | **Finding:** tables/forms small; right-hand form dense; role summary cards add noise. **Proposal:** directory first, focused grant/revoke drawer, scope shown as readable chips; clarify proposed role names as provisional                                          |
| `S24 · Integrasi karyawan` | Employee integration preview: connection status, field mapping/review queue, conflict detail, sync history | Honest “not connected/perlu konfirmasi” states; field-level review; conflict action; no invented API details | **Finding:** very dense multi-card preview with small type; field-mapping table is hard to scan. **Proposal:** status banner + mapping table + review queue tabs; defer detailed sync log; keep all vendor/endpoint fields marked needs confirmation                 |

### 5.10 Page 08 — `08 · Sistem Desain` (1 frame)

| Frame                            | Purpose and observed design                                                                                                                                               | Strengths                                                                                                                              | Findings / risks                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `C00 · Sistem desain & komponen` | Design-system board: 12 color tokens + 6 adaptation tokens, typography scale, buttons/badges, inputs, states, dialog, stepper, toast, radius/spacing, accessibility notes | Transparent token documentation; explicitly records accessibility adaptations and typography limits; useful single source for Pen work | **Finding:** board itself is dense and small; some token swatches/contrast annotations are hard to read; typography samples use 12px and table 13.5px rather than target 16/14; raw token risks remain. **Proposal:** turn C00 into a structured foundations page with larger specimens, documented approved values, explicit semantic state tokens, and a clear “source of truth vs accessibility override” distinction |

### 5.11 Cross-screen pattern observations

**Strengths observed across screens**

- Clear Indonesian domain language and consistent “Prototype · Proposal” markers.
- Role-aware framing and scope labels (`Tower Melati`, `Admin Area`, resident view).
- Most statuses combine text and icon, not color alone.
- Unusually good coverage of error, conflict, success, empty, loading, and permission states.
- Explicit “not yet confirmed” notes for WhatsApp, integration, policy, and assumptions.
- List alternatives for the floor plan and keyboard-access notes in C00.

**Recurring weaknesses**

1. **Density over comfort:** desktop frames are packed at 1440px with narrow sidebars, multi-zone content, and small text. The visual weight of many borders and pills makes scanning harder, not richer.
2. **Typography inconsistency:** body/table labels fall to 11–13.5px despite the documented 16px body / 14px table baseline; serif display use is heavier on resident screens than on admin screens.
3. **Weak page rhythm:** KPI strips, toolbars, tabs, cards, tables, and side panels often appear at similar visual weight. Primary task and primary action are not consistently dominant.
4. **Component sprawl:** bordered cards nested inside cards, repeated pill clusters, and multiple competing buttons create noise. Button styles (primary green, secondary outline, destructive outline) are not used with a strict hierarchy.
5. **Accessibility gaps beyond color:** raw token contrast failures, small text, subtle focus treatment, selected-state reliance on pale tint, and unverified keyboard/screen-reader behavior.
6. **Responsive coverage is uneven:** only resident mobile is explicitly shown; admin tables/forms/floor plan lack demonstrated tablet/mobile adaptations.
7. **Status semantics:** green is used for both primary actions, success, and some active/info states; raw chart tokens are neutral and may not separate series well.
8. **Proposal/policy blur:** several screens show plausible policy values or thresholds that are examples only and need persistent “contoh”/confirmation labeling outside obvious footnotes.

---

## 6. Comparison rubric and results

### 6.1 Rubric

Each criterion is scored 1–5 using the visible evidence: **1 = poor**, **2 = weak**, **3 = adequate with notable gaps**, **4 = good**, **5 = strong**. Scores are transparent judgments from static review, not usability-test results. Weighting reflects frequent operational use.

| Criterion                                                       | Weight | What counts as strong                                                                          | Evidence considered                                                |
| --------------------------------------------------------------- | ------ | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Fit for frequent operational work and data-heavy administration | 20%    | Primary task obvious; high-volume lists and forms remain comfortable for repeated use          | Task hierarchy, density, action priority, table usability          |
| Information hierarchy and scannability                          | 15%    | Clear page title, primary metric/action, readable grouping; minimal visual competition         | Title hierarchy, KPI/card/table balance, type size                 |
| Consistency across screens                                      | 15%    | Shared shell, spacing, typography, component sizes, button and status rules                    | Cross-screen comparison of nine tabs                               |
| Density balanced with whitespace                                | 10%    | Enough information without crowding; consistent spacing rhythm                                 | Whitespace, border load, card nesting, control sizing              |
| Clarity of status, actions, and navigation                      | 15%    | Roles/scope clear; statuses text+icon; one primary action; predictable back/cancel             | Shell, breadcrumbs, chips, CTAs, conflict/success states           |
| Accessibility, contrast, keyboard, and responsive potential     | 15%    | AA contrast, readable type, focus visibility, non-color cues, responsive adaptation            | Token calculations, typography, mobile frame, annotated a11y notes |
| Alignment with documented FLOOR terminology and workflows       | 5%     | Tower/unit/bedroom/bed/resident/assignment language and workflow accuracy                      | Glossary, PRD, user flows, proposal markers                        |
| Feasibility with Pen and app toolchain                          | 5%     | Reusable patterns, shadcn-compatible primitives, realistic states, no unsupported interactions | C00, shadcn references, Pen limits, static artifact                |

### 6.2 Scores

| Criterion                                                   |       Score | Basis                                                                                                                                                                       |
| ----------------------------------------------------------- | ----------: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fit for frequent operational work                           |   **3 / 5** | Workflows are present and specific, but crowded screens and tiny text slow repeated use; primary actions compete                                                            |
| Information hierarchy and scannability                      | **2.5 / 5** | Consistent titles and breadcrumbs exist, but KPI/toolbar/card/table layers often have similar weight; tiny labels flatten hierarchy                                         |
| Consistency across screens                                  |   **3 / 5** | Shared sidebar, top bar, badges, buttons, and proposal framing recur, but spacing, card nesting, typography scale, and CTA treatment vary                                   |
| Density balanced with whitespace                            |   **2 / 5** | Most 1440px screens are over-packed; P00 and S04m show a calmer rhythm that operational screens do not consistently follow                                                  |
| Clarity of status, actions, and navigation                  | **3.5 / 5** | Strong text+icon statuses, conflict alternatives, back paths, and next-step states; weakened by too many action tiers and unclear primary task                              |
| Accessibility, contrast, keyboard, and responsive potential |   **2 / 5** | Adaptation tokens and a11y notes are commendable, but raw token failures, 11–13.5px type, and limited responsive evidence remain                                            |
| Alignment with FLOOR terminology and workflows              |   **4 / 5** | Strong use of proposed tower/unit/bedroom/bed/resident concepts and explicit proposal labels; some legacy/ambiguous “kamar” usage                                           |
| Feasibility with Pen and app toolchain                      | **3.5 / 5** | Uses broad shadcn-compatible patterns and reusable shell ideas; lacks interactive navigation, and many bespoke card patterns would need consolidation before implementation |

**Weighted score:** approximately **2.8 / 5** — adequate coverage with notable usability and consistency debt, not a failing concept. The prototype proves workflow breadth; it does not yet feel calm or systematic enough for daily operations.

### 6.3 Benchmark observations (direct vs inferred)

| Benchmark            | Directly observed                                                                                                  | Inferred relevance for FLOOR                                                                                            | Boundary                                                                                                                                                                                              |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Airtable public site | White canvas, near-black ink/CTA, sparse type, clear section hierarchy, generous spacing, signature colorful cards | Use restraint, neutral canvas, strong type hierarchy, intentional accent moments, and clarity for high-volume workflows | Marketing site ≠ operations UI. Do not copy licensed Haas Grotesk, exact palette, card art, or navigation. `DESIGN.md` measurements such as 96px section spacing are not appropriate for dense tables |
| shadcn/ui components | Broad, accessible primitives for forms, navigation, overlays, tables, feedback, charts, sidebar, and empty states  | FLOOR redesign should consolidate bespoke boxes/pills into standard primitives and tokens                               | Availability on shadcn docs ≠ installed in this repository; no packages were added                                                                                                                    |
| shadcn/ui blocks     | Dashboard/sidebar/login block patterns exist                                                                       | Inspired shell and dashboard composition can reduce custom layout debt                                                  | Blocks are examples, not FLOOR requirements; adapt to FLOOR domain and current package setup                                                                                                          |
| Airtable theme       | Lime/olive palette, Merriweather, `0.45rem` radius, Lucide, Luma style                                             | Keep olive/neutral grounding as a proposal, but revise failing tokens and tiny type before use                          | Not active in the app; brand direction still needs confirmation                                                                                                                                       |

---

## 7. Conflicts, assumptions, gaps, and inaccessible references

### 7.1 Conflicts and decisions needing confirmation

| ID   | Type                              | Issue                                                                                                                       | Evidence                                          | Impact                                                                              | Owner                |
| ---- | --------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------------------- | -------------------- |
| C-01 | **Needs confirmation**            | Brand direction: Airtable restraint vs Airtable vs active blue app                                                          | `DESIGN.md`, `11-design-system.md`, `globals.css` | Determines palette, typography, radius, tone, and component styling                 | Company/design owner |
| C-02 | **Needs confirmation**            | Final product name: FLOOR / Floor / DormFlow                                                                                | `src/config/index.ts`, `README.md`, task          | Affects shell brand, cover, docs                                                    | Company              |
| C-03 | **Verified**                      | Active app does not use Airtable or Merriweather                                                                            | Imports/fonts inspection                          | Prototype-to-app handoff cannot assume Airtable is active                           | Engineering/design   |
| C-04 | **Verified / Needs confirmation** | Raw Airtable tokens fail several contrast checks; prototype uses adaptation tokens                                          | QA calculations, C00                              | Token file must be revised before implementation; current exceptions are unapproved | Design owner         |
| C-05 | **Proposal**                      | Role model and permission names are proposals                                                                               | `02-roles-permissions.md`, proposal 08            | UI role labels must remain visibly provisional                                      | Company              |
| C-06 | **Needs confirmation**            | Gender policy, stay limits, extension approval, resident logins, room-leader method, SLA, API, WhatsApp, hosting, retention | Proposal 08, PRD open questions                   | Screens must not present example thresholds or channels as policy                   | Company/IT/HR        |
| C-07 | **Needs confirmation**            | Hierarchy assumptions (≤2 bedrooms/unit, ≤4 residents/bedroom, bunk beds, every unit in a tower)                            | `00-product-context.md`, `07-database.md`         | Sample data and floor plan are illustrative only                                    | Operations/company   |
| C-08 | **Verified**                      | Live system lacks most modules shown in prototype                                                                           | `schema.ts`, routes                               | Prototype is a target proposal, not a current-state reference                       | Product/engineering  |
| C-09 | **Needs confirmation**            | Page 02 naming mismatch and prototype naming conventions                                                                    | Live share `02 · Dasbor` vs task `02 • Dashboard` | Report both; align in Stage 3 if approved                                           | Design owner         |
| C-10 | **Needs confirmation**            | DESIGN.md says “no hover” and 96px section spacing; operational UI needs hover/focus and compact spacing                    | `DESIGN.md`                                       | Adopt principles contextually, not literally                                        | Design owner         |

### 7.2 Assumptions carried into this audit

- Sample residents, units, dates, counts, ticket numbers, and assignments are fictional examples.
- `P00`, `P01`, and `C00` are supporting artifacts, not product workflow screens.
- The shared link reflects the current intended prototype better than the local file, because it was directly accessible; parity remains unproven.
- QA export observations from 21 Dec 2026 remain representative of the live share where visually corroborated.

### 7.3 Gaps and inaccessible references

- **No desktop MCP access:** Pencil desktop bridge unavailable; local `.pen` not inspectable through MCP.
- **No local CLI document read:** `pen interactive` rejected schema version 2.28 vs expected 2.26; no upgrade approved.
- **No click-through prototype:** navigation is represented by frame design and map, not interactive links.
- **No formal accessibility testing:** contrast is calculated, not browser-audited; keyboard/focus/screen-reader behavior unverified.
- **No live runtime or database query:** current-state claims rely on inspected code/schema and canonical docs.
- **No local-to-shared parity proof:** cannot confirm the shared link exactly matches the local file hash.
- **Font availability inside Pen:** Merriweather/JetBrains Mono rendering and exact loading could not be confirmed; QA treats as a risk.
- **Responsive coverage gap:** only resident mobile frame exists; admin responsive behavior is a design requirement without prototype evidence.

---

## 8. Risks and recommended priorities

### 8.1 Risks

1. **Policy misrepresentation:** example values (gender, stay, SLA, WhatsApp, integration) could be mistaken for approved business rules. Mitigation: consistent `Proposal` and `Contoh` labels plus a consolidated assumptions register.
2. **Brand-direction rework:** choosing palette/type before resolving C-01 risks redoing tokens and every frame.
3. **Accessibility regression through tokens:** reusing raw Airtable tokens would ship failed contrast and undersized text. Mitigation: revise tokens and set 16px body / 14px table minimum with visible focus.
4. **Density retuning scope explosion:** redesigning all 34 frames without a shared foundation would repeat inconsistency. Mitigation: foundations → shell/components → pages.
5. **Prototype-to-code mismatch:** designs relying on patterns not present in the app stack increase implementation cost. Mitigation: map to available shadcn/Radix primitives and existing dependencies; no new packages without approval.
6. **Interaction expectations:** static Pen frames cannot prove navigation or drag-and-drop. Mitigation: label flows and states explicitly; validate interaction in Stage 4/implementation as approved.
7. **Data/privacy exposure:** prototype and audit must not carry real personal data. Mitigation: fictional examples only; keep `.env` and credentials out.
8. **Tool version drift:** local Pen CLI mismatch could block later Stage 3 editing. Mitigation: establish safe duplicate/version path and approved tool setup after Stage 3 approval.

### 8.2 Recommended priorities for the redesign plan

| Priority | Recommendation                                                                                              | Why first                                                             |
| -------- | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| P0       | Resolve brand direction and token rules (C-01, C-04) and lock readable typography scale                     | Prevents rework across all nine tabs; addresses accessibility blocker |
| P1       | Standardize shell, page header, spacing rhythm, density, buttons, status, form controls, empty/error states | Root cause of inconsistency and crowding                              |
| P2       | Rebuild the highest-frequency operational pages: Dasbor, Unit & Denah, Penghuni & Penempatan, Operasional   | Daily admin impact; highest density debt                              |
| P3       | Rebuild data/governance pages: Data & Laporan, Tata Kelola                                                  | Complex tables/forms benefit from standardized primitives             |
| P4       | Refine supporting frames: Akses, cover/map, resident mobile, design-system board                            | Improves coherence and handoff after core rules are settled           |
| P5       | Stage 3 artifact edit + Stage 4 verification, only after approval                                           | Respects approval gate; enables measurable QA                         |

---

## 9. What was not verified

- No Pencil/MCP edit, save, or click-through test.
- No local `.pen` content inspection due to CLI schema mismatch and unavailable desktop pipe.
- No application build, lint, typecheck, test, runtime, or database query.
- No formal WCAG audit, browser contrast scan, or assistive-technology session.
- No usability testing with client or operations staff.
- No confirmation of Google Fonts/Merriweather availability in Pen.
- No proof that shared link and local `.pen` are identical.
- No approval of any proposal, policy, role, or visual direction.

---

## 10. Links

- [FLOOR documentation index](../../README.md)
- [Product context](../../context/00-product-context.md)
- [PRD](../../context/01-prd.md)
- [Roles and permissions](../../context/02-roles-permissions.md)
- [User flows](../../context/03-user-flows.md)
- [Database](../../context/07-database.md)
- [Design system context](../../context/11-design-system.md)
- [Roadmap](../../context/12-roadmap.md)
- [Open questions](../../proposal/08-pertanyaan-konfirmasi.md)
- [Prior screen plan](../../plan/09-floor-prototype-screen-plan.md)
- [Prior readiness audit](09-floor-prototype-readiness-audit.md)
- [Prior prototype QA report](../testing/04-floor-prototype-qa-report.md)
- [Companion redesign plan](../../plan/10-floor-prototype-redesign-plan.md)
