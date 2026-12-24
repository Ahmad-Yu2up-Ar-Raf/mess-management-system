# FLOOR Prototype — Redesign Plan and Best-Practice Proposal

**Date:** 22 December 2026  
**Stages covered:** Stage 2 — redesign plan and best-practice proposal  
**Status:** **Proposal only.** No Stage 3 work has started. This document does not approve or authorise changes to the Pen.dev/Pencil artifact, application code, style files, design tokens, dependencies, database, or configuration.  
**Input audit:** [10-floor-prototype-design-audit.md](../reports/analysis/10-floor-prototype-design-audit.md)

**Labels used:** **Verified** · **Proposal** · **Needs confirmation**

> **Approval gate:** Stage 3 begins only after explicit user approval of this plan, the target FLOOR repository, the target Pen.dev/Pencil artifact, and the exact scope of files/screens to change. Until then this plan is a recommendation.

---

## 1. Purpose and design direction in one page

The current prototype proves that the FLOOR proposal covers a large, serious operating model. It does not yet feel calm enough for daily use. The redesign should make the product **quiet, legible, predictable, and fast to scan** without removing the workflows and edge states that make the prototype valuable.

**Recommended direction — Proposal:** _quiet ink on a warm-neutral canvas, olive identity in controlled accents, clear type, and generous operational spacing_.

| Principle                      | What it means in the UI                                                                                                    | Source                                                          |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Calm canvas first              | White/near-white content surfaces; warm neutral sidebar; fewer nested borders; whitespace separates groups before lines do | Airtable observation; `DESIGN.md`; prototype P00/S04m strengths |
| Ink for primary action         | Near-black primary buttons and strong text; lime is no longer the default action fill                                      | `DESIGN.md` near-black CTA observation; prototype noise finding |
| Olive identity, not lime noise | Retain Airtable’s olive/neutral grounding and selected-state washes; use bright lime sparingly or not at all               | Airtable proposal; contrast evidence                            |
| Readable operations            | 16px body, 14px minimum for tables/controls/metadata, consistent scale, max three weights                                  | FLOOR design context; audit typography finding                  |
| One obvious next step          | One primary action per page region; secondary actions in outline/ghost/overflow; clear status and next transition          | Audit hierarchy finding; shadcn/ui patterns                     |
| Reusable rhythm                | Same shell, page header, section spacing, card, table, form, state, and dialog patterns across all nine tabs               | Audit consistency finding                                       |
| Honest about status            | Proposal markers, “contoh” data labels, “perlu konfirmasi” vendor/policy notes, and no fake approved values                | FLOOR proposal guardrails                                       |

**Needs confirmation before Stage 3:**

1. Whether FLOOR adopts this ink + olive synthesis, a pure neutral direction closer to Airtable, a fuller Airtable identity, or stays with the current blue app theme. See Section 2.
2. Approval of the revised accessibility tokens in Section 3.4.
3. Approval of the revised typography approach in Section 4.2 (including limiting Merriweather to optional editorial accents rather than all operational body text).
4. The target Pen artifact path/duplicate method and whether Stage 3 includes only the Pen prototype or also application/design-token files.

---

## 2. Interpreting `DESIGN.md` and resolving the brand conflict

### 2.1 What `DESIGN.md` actually is — Verified

`DESIGN.md` is an untracked 607-line extraction of the Airtable **marketing website**, not a FLOOR application specification. Its observed rules include a white canvas, near-black `#181d26` primary/ink, 96px section spacing, a no-hover policy, signature coral/forest cards, and licensed Haas Grotesk typography.

**Do not carry into FLOOR:** Haas Grotesk font files, Airtable logos or assets, exact marketing sections, 96px spacing tokens for tables/forms, the no-hover rule (operational controls need hover/focus feedback), or Airtable’s branded card compositions.

**Do carry as principles:** confident negative space, a neutral canvas, restrained type weight, strong dark action colour, clear hierarchy between a page’s main idea and supporting detail, and a small number of memorable accents rather than many competing colours.

### 2.2 Conflict with current sources — Verified

| Source                                                         | Current role                           | Direction                                                                  |
| -------------------------------------------------------------- | -------------------------------------- | -------------------------------------------------------------------------- |
| `src/styles/globals.css` + active app                          | Verified running app                   | Blue primary, neutral shadcn, `0.65rem` radius                             |
| `src/styles/Airtable.css` + `docs/context/11-design-system.md` | Canonical **proposal**                 | Lime/olive, Merriweather, `0.45rem`, light default; not imported           |
| `DESIGN.md`                                                    | Untracked reference introduced by task | Airtable marketing extraction, not FLOOR-specific                          |
| Current Pen prototype                                          | **Proposal** artifact                  | Airtable-derived tokens with adaptive overrides and crowded 1440px layouts |

### 2.3 Recommended visual direction — Proposal (Needs confirmation)

**Name:** **FLOOR Quiet Operations** (working label only).

- **Canvas:** white content, warm-neutral app/sidebar (`#F4F4F0`/`#FBFBF9`) rather than pure grey.
- **Ink:** `#181D26` for primary action fill and strong headings where appropriate; `#0C0C09` retained for standard foreground text.
- **Identity:** olive (`#35530E`, `#5EA500`) for selected indicators, focus/brand marks, and occasional highlights. Lime `#9AE600` is retained only as a non-essential brand/wash accent, never as the default button fill or as text/icon colour on white.
- **Typography:** Geist (already loaded) for operational UI; optional Merriweather only for cover/resident greeting after approval; Geist Mono for IDs and masked identifiers. No Haas Grotesk.
- **Geometry:** moderate 8px control radius and 12px cards; no oversized pills except compact status badges and chips.
- **Density:** comfortable default, not airy marketing spacing and not compressed spreadsheet density.

This synthesis uses the **principles** of Airtable and the **olive identity** of Airtable without copying either brand. If the company chooses a different option, Section 3 documents the alternatives cleanly:

| Option                                           | Palette / type                                                  | Trade-off                                                                                                | Gate                   |
| ------------------------------------------------ | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------- |
| **A — Quiet Operations synthesis (recommended)** | Ink actions, white/warm-neutral canvas, olive accents, Geist UI | Best balance of calm operability and FLOOR identity; requires revised tokens                             | **Needs confirmation** |
| B — Pure neutral benchmark                       | Ink/white, minimal olive, neutral accent                        | Most restrained and closest to Airtable principles; risks feeling generic and severing Airtable proposal | **Needs confirmation** |
| C — Airtable-led identity                        | More olive/lime and Merriweather across headings/body           | Distinctive; higher risk of noise, larger font loading/rendering change, need careful lime restrictions  | **Needs confirmation** |
| D — Keep current blue app                        | Active blue shadcn tokens                                       | Least handoff change; abandons prototype direction and still needs density/type fixes                    | **Needs confirmation** |

---

## 3. Airtable tokens and patterns: retain, revise, retire

The table below treats `Airtable.css` values and prototype adaptation tokens as inputs to a **proposed** revision. No token file is changed in Stages 1–2.

### 3.1 Token-level decisions

| Token / pattern                             | Current value or use                                                      | Decision                               | Proposed treatment and reason                                                                                                                                                                                                                                                |
| ------------------------------------------- | ------------------------------------------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `background`, `card`, `popover`             | `#ffffff`                                                                 | **Retain**                             | Clean neutral canvas; pairs with quiet spacing and fewer bordered boxes                                                                                                                                                                                                      |
| `foreground`                                | `#0c0c09`                                                                 | **Retain**                             | 19.59:1 on white; strong base for text                                                                                                                                                                                                                                       |
| `muted` / `accent`                          | `#f4f4f0`                                                                 | **Retain**                             | Warm-neutral grouping surface for headers, table stripes sparingly, and section bands                                                                                                                                                                                        |
| `sidebar`                                   | `#fbfbf9`                                                                 | **Retain**                             | Subtle separation from white content without a heavy dark rail                                                                                                                                                                                                               |
| `primary`                                   | Lime `#9ae600`                                                            | **Revise / repurpose**                 | Retire lime as the main CTA fill. Use ink `#181d26` for primary (`#ffffff` text, 16.90:1). Lime becomes optional decorative/brand wash only; 1.53:1 on white means it must never carry meaning alone or act as text                                                          |
| `primary-foreground`                        | `#35530e`                                                                 | **Retain as dark-olive text / accent** | Useful for lime/olive washes (5.72:1 on `#9ae600`, 8.12:1 on `#EFFBD6`, 7.53:1 on `#E8F1DB`); not the text on the new ink primary                                                                                                                                            |
| `primary-ink` (new role)                    | —                                                                         | **Add (Proposal)**                     | `#181d26` primary action/solid neutral; white text 16.90:1; grounded in `DESIGN.md` near-black CTA observation, not a copy of Airtable layouts                                                                                                                               |
| `secondary` / `secondary-foreground`        | `#f4f4f5` / `#18181b`                                                     | **Revise**                             | Replace cool grey with warm neutral `#f4f4f0`/`#0c0c09` for consistency; outline/ghost secondary buttons use control border and no fill                                                                                                                                      |
| `muted-foreground`                          | `#7c7c67`                                                                 | **Revise**                             | Raw value fails AA for small text (4.25:1 on white, 3.86:1 on muted). Replace with `#555553` (7.47:1 on white, 6.78:1 on `#f4f4f0`) for secondary text; use `#41413F` where extra emphasis is needed                                                                         |
| `destructive`                               | `#e7000b`                                                                 | **Revise semantically**                | Keep red recognisability for error marks but text/wash pairs must pass AA; proposed danger text `#B42318` on wash `#FDECEC` (5.76:1) and on white (6.57:1). Raw destructive may remain for icons/borders only with 3:1 verification                                          |
| `border` / `input`                          | `#e8e8e3`                                                                 | **Revise role split**                  | Keep `#e8e8e3` as decorative hairline only (1.23:1 on white fails UI boundary contrast). Introduce `--control-border` `#76766a` (4.60:1) or a verified ≥3:1 equivalent for inputs, secondary buttons, and essential boundaries                                               |
| `ring`                                      | `#abab9c`                                                                 | **Revise**                             | Raw focus ring is 2.32:1 on white and fails 3:1. Use a 2px high-contrast focus ring (`#35530e` or ink `#181d26`) with 2px offset; raw ring retired for focus                                                                                                                 |
| `sidebar-primary`                           | `#5ea500`                                                                 | **Retain narrowly**                    | 3.06:1 on white is acceptable for a non-text indicator; use as optional olive accent only, not as active text background                                                                                                                                                     |
| `sidebar-primary-foreground`                | `#f7fee7`                                                                 | **Retire for active navigation**       | On `#5ea500` it is 2.96:1 and fails AA normal text. Active nav uses `#E8F1DB` wash + `#0C0C09` text + 3px dark-olive indicator (`#35530e`)                                                                                                                                   |
| `sidebar-active`                            | Prototype adaptation `#E8F1DB`                                            | **Retain / formalise**                 | Promising accessible active wash with dark text (7.53:1 with `#35530e`, higher with `#0C0C09`). Document as an approved token if synthesis accepted, not an ad hoc override                                                                                                  |
| `adapt-fg-2`, `adapt-fg-3`                  | `#41413F`, `#555553`                                                      | **Retain / formalise**                 | Fold into semantic secondary/tertiary text tokens instead of implementation-specific names                                                                                                                                                                                   |
| `adapt-lime-wash`                           | `#EFFBD6`                                                                 | **Retain sparingly**                   | Success/selected wash candidate with dark olive text (8.12:1); use for low-emphasis highlights, not as a large page banner by default                                                                                                                                        |
| `adapt-danger-wash`                         | `#FDECEC`                                                                 | **Retain with revised text**           | Pair only with accessible danger text (`#B42318`) and icon/label                                                                                                                                                                                                             |
| `adapt-white`                               | `#FFFFFF`                                                                 | **Retain**                             | Same as card/background                                                                                                                                                                                                                                                      |
| Chart tokens `chart-1..5`                   | Neutral olive-greys `#d8d8d0`, `#7c7c67`, `#5b5b4b`, `#474739`, `#2b2b22` | **Revise**                             | Too similar for multi-series charts and some fail non-text distinction. Propose an olive→ink sequential set with patterns/labels/direct data labels; never rely on colour alone                                                                                              |
| `radius: 0.45rem`                           | Small tight radius                                                        | **Revise slightly**                    | Adopt a clear scale: 4px (`--radius-xs`), 6px (`--radius-sm`), 8px (`--radius-md`, default controls/cards), 12px (`--radius-lg`, dialogs/feature cards), 999px only for badges/chips. Retire mixed bespoke radii                                                             |
| Merriweather body/headings                  | Proposed for all text                                                     | **Revise**                             | Not loaded in app; small tables benefit from a UI sans. Use Geist for operations; keep Merriweather only as optional cover/resident greeting accent, subject to approval and rendering verification. If Airtable-led option chosen, expand to headings only after loading/QA |
| `Airtable.css` as a whole                   | Not imported                                                              | **Revise before adoption**             | Do not import as-is. Fold rewritten tokens into approved canonical source during Stage 3 only if token files are in approved scope                                                                                                                                           |
| C00 prototype “6 adaptation tokens” pattern | Ad hoc overrides on top of raw tokens                                     | **Retire as permanent architecture**   | Replace with a single documented accessible token set; C00 should show approved tokens, not raw tokens plus exceptions                                                                                                                                                       |

### 3.2 Prototype patterns to keep, simplify, or remove

| Pattern                                               | Decision                       | Reason                                                                                  |
| ----------------------------------------------------- | ------------------------------ | --------------------------------------------------------------------------------------- |
| Role-aware sidebar/topbar shell and scope label       | **Retain**                     | Clear orientation; essential for scoped roles                                           |
| “Prototype · Proposal” badge and assumption notes     | **Retain, tone down visually** | Necessary honesty; should be a quiet banner/badge, not repeated loud green pills        |
| Text + icon statuses                                  | **Retain and standardise**     | Accessible and scannable                                                                |
| Good coverage of conflict/success/permission states   | **Retain**                     | Core strength; preserve content meaning                                                 |
| Floor-plan + list alternative                         | **Retain**                     | Meets accessibility and practical fallback for LAY-04                                   |
| Nested bordered cards inside card grids               | **Remove / reduce**            | Main source of visual noise; prefer spacing, section headers, and single-level surfaces |
| Multiple filled green CTAs per screen                 | **Remove**                     | Replaced by one ink primary action per region; secondary outline/ghost/overflow         |
| Tiny KPI labels and 11–13.5px metadata                | **Remove**                     | Fails comfort and documented type floor                                                 |
| Green wash applied to every success/confirmation slab | **Reduce**                     | Reserve washes for inline feedback; success pages use quiet result layout               |
| Large marketing-like 96px spacing in operations       | **Do not adopt**               | `DESIGN.md` spacing is for marketing sections, not data apps                            |
| Decorative large serif on every admin page            | **Do not adopt**               | Keep editorial tone for cover and resident welcome only if brand confirms               |

### 3.3 Proposed semantic state palette (Proposal — verify before adoption)

No success/warning/info tokens exist in the current system; raw red/green cannot carry every meaning. These pairs are proposed for validation in Stage 4 (ratios calculated from the hexes shown; not browser-audited):

| State                 | Text/icon | Surface   | Contrast | Usage                                                                                      |
| --------------------- | --------- | --------- | -------: | ------------------------------------------------------------------------------------------ |
| Neutral               | `#0C0C09` | `#F4F4F0` |  17.76:1 | Default metadata, inactive tabs, secondary badges                                          |
| Info                  | `#1D4E63` | `#EAF4F7` |   8.09:1 | Informational notices; never required policy announcement                                  |
| Success               | `#2F5D16` | `#EEF8E4` |   7.11:1 | Completed status, saved toast, healthy occupancy                                           |
| Warning               | `#7A4B00` | `#FFF5E6` |   6.87:1 | Expiring lease, overdue assignment, conflict attention                                     |
| Danger                | `#B42318` | `#FDECEC` |   5.76:1 | Failed validation, destructive confirmation, blocked state                                 |
| Selected / brand wash | `#35530E` | `#E8F1DB` |   7.53:1 | Active nav, selected row, restrained olive highlight; 2px indicator or icon accompanies it |

Each state always combines **text + icon + colour**. Status names and transition labels remain source-driven; this palette does not invent policy thresholds.

---

## 4. Proposed foundations

### 4.1 Layout and spacing

| Token / rule  | Proposal                                                                                                                                                    |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base unit     | 4px; primary rhythm 8px                                                                                                                                     |
| Spacing scale | 4, 8, 12, 16, 24, 32, 48, 64px (use 64 sparingly for empty states/cover)                                                                                    |
| Page padding  | 32px desktop (`≥1280`), 24px tablet (`768–1279`), 16px mobile (`<768`); content max-width 1440px, forms capped at 720–800px unless paired with summary rail |
| Section gap   | 32px between major page sections; 24px between cards; 16px inside compact cards; 24px inside primary cards                                                  |
| Grid          | 12-column fluid grid; main content + optional 320–360px inspector/summary rail only when it adds decision value                                             |
| Sidebar       | 240px desktop; 64px icon rail or sheet/overlay at tablet; mobile sheet from hamburger/topbar                                                                |
| Topbar        | 56px; breadcrumbs left, scope chip, search/command hint, notifications/help, user menu right                                                                |
| Card nesting  | Maximum one bordered surface level; use section headings, dividers, and surface tint instead of nested boxes                                                |
| Table density | Comfortable default: 44–48px rows; 14px/20px text; sticky header on long tables; no forced horizontal scroll when responsive list can represent rows        |

### 4.2 Typography hierarchy (Proposal)

**Font families**

- **Operational UI:** `Geist` (already loaded in `src/lib/fonts.ts`) with system sans fallback. No Haas Grotesk/ghost licensed fonts.
- **Monospace:** `Geist Mono` (already loaded) for ticket IDs, unit/bed codes, masked NIK/external IDs, timestamps in audit tables.
- **Editorial accent (optional):** `Merriweather` only on P00 cover and S04/S04m resident greeting if the brand direction approves it; must be verified as loaded/rendered before use. Not used in admin tables/forms.

| Role                                   | Size / line-height | Weight            | Notes                                                         |
| -------------------------------------- | ------------------ | ----------------- | ------------------------------------------------------------- |
| Display (optional cover/greeting only) | 36px / 44px        | 600 serif or sans | Not used for admin page titles                                |
| Page title (H1)                        | 28px / 36px        | 600               | One per page; paired with one-line context and primary action |
| Section title (H2)                     | 20px / 28px        | 600               | Groups major content; no uppercase                            |
| Card/section title (H3)                | 16px / 24px        | 600               | Compact headers; avoid redundant titles inside cards          |
| Body                                   | 16px / 24px        | 400               | Long copy, descriptions, detail fields                        |
| Body strong / key value                | 16px / 24px        | 600               | Balances emphasis without size jump                           |
| Control / table / label / helper       | 14px / 20px        | 400–500           | **Minimum UI text size**; table headers 500, body 400         |
| Metric value                           | 28px / 32px        | 600               | `font-variant-numeric: tabular-nums`; label 14px/20px 500     |
| Overline/eyebrow (if needed)           | 14px / 20px        | 500               | No text below 14px; prefer sentence case                      |

**Rules:** maximum three sans weights (400/500/600); line length ≤ 72ch for prose; dates use `16 Des 2026`, 24-hour time, Asia/Jakarta; use tabular numbers for counts, dates, and IDs; no all-caps paragraphs.

### 4.3 Radii, borders, elevation, icons

- **Radii:** default controls and inputs 8px; small badges 4–6px or pill only for status/category chips; cards 8–12px; dialogs 12px; avoid mixing arbitrary values.
- **Borders:** decorative hairline `#E8E8E3` at 1px; essential boundaries use `--control-border #76766A`; active row uses 2px olive/ink left indicator plus wash, not a glowing outline.
- **Elevation:** flat by default. Shadow only for overlays (dialog/sheet/popover/toast): soft neutral shadow plus subtle border. No card drop shadows in dense tables.
- **Icons:** Lucide `16px` inline/status, `20px` navigation/header, `1.75–2px` stroke. Decorative icons `aria-hidden`; icon-only buttons have accessible labels and tooltips; status icons always paired with text.

### 4.4 Density and interaction

- **Default admin density:** comfortable, not compact. Dense screens rely on clear grouping and sticky headers rather than tiny text.
- **Touch targets:** minimum 44×44px on mobile and for primary interactive controls; desktop compact controls minimum 32px height but primary inputs/buttons 40–44px.
- **Hover/focus:** hover is allowed and expected for operational control; focus-visible ring 2px ink/olive with 2px offset; selected, hover, active, disabled, and error states use distinct treatments beyond colour.
- **Motion:** 120–180ms ease-out for menus/drawers/toasts only; no decorative motion in operational tables; honour `prefers-reduced-motion`.
- **Loading:** skeletons for page-level content; inline spinners only inside buttons; optimistic states never hide server validation for assignments/transfers/imports.

---

## 5. Shared shell, page structure, components, and content rules

### 5.1 Shared application shell

**Desktop (≥1280px)**

- Left sidebar (240px): FLOOR mark, scope selector (“Tower Melati”), grouped navigation with section labels and one-line role-appropriate items; active item uses olive wash + ink text + 2px indicator; collapsed option optional.
- Topbar (56px): breadcrumb/context, global search/command entry, scope badge, notification/help icons, user menu.
- Page header: breadcrumb/title/one-line description and primary action right; secondary actions in outline or overflow.
- Content: 12-col grid with optional right inspector/summary rail (320–360px); sticky rail only for forms/selected detail.
- Footer utility: quiet “Prototype · Proposal” label and version/environment context; no repeated loud badges in every card.

**Tablet (768–1279px)**

- Sidebar collapses to 64px icon rail or slide-over; inspector becomes right drawer; two-column content becomes stacked; KPI tiles 2×2; data tables keep essentials and push secondary fields to row detail.

**Mobile (<768px)**

- Topbar with menu button, title, and primary icon action; navigation in sheet; one-column content; responsive list/card rows replace wide tables; sticky bottom action bar for long forms; 44px targets and safe-area padding. Resident portal uses bottom navigation (S04m) rather than admin drawer.

### 5.2 Role navigation and scope

**Proposal** — why each role sees which shell group (labels remain provisional until company confirms roles):

| Role (proposed)         | Primary navigation emphasis                                                              | Scope display         |
| ----------------------- | ---------------------------------------------------------------------------------------- | --------------------- |
| Super Admin             | Dashboard, Unit & Denah, Penghuni & Penempatan, Operasional, Data & Laporan, Tata Kelola | Global                |
| Admin Area / Admin Unit | Dashboard, Unit & Denah, Penghuni & Penempatan, Operasional, Laporan                     | Tower/unit scope chip |
| Staf Fasilitas          | Dashboard/queue, Kamar & Fasilitas, Jadwal Tugas, Pemeliharaan, Lapor Masalah            | Tower/unit scope      |
| Pimpinan Kamar          | Beranda kamar, Jadwal tugas, Kamar & fasilitas, Lapor masalah                            | One bedroom           |
| Penghuni                | Beranda penghuni, Aturan, Jadwal, Lapor masalah                                          | Self                  |
| Auditor                 | Dashboard read-only, Laporan, Riwayat Penempatan, Audit                                  | Global read-only      |
| Layanan Integrasi       | No screen required; admin sees integration status only                                   | Field-limited API     |

Do not show navigation items a role cannot access; never rely on hidden links for security. Out-of-scope URLs return the shared permission-denied pattern (S02).

### 5.3 Page templates

| Template                | Used by                         | Anatomy                                                                                                         |
| ----------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Overview                | S03, S04/S04m                   | Header → attention band (if any) → 3–4 KPI tiles → primary work list → secondary cards                          |
| Directory               | S05, S08, S15, S20              | Header → search/filter toolbar → table/list → row action; detail opens page or drawer                           |
| Detail                  | S06, S09, S16                   | Breadcrumb → identity/status header → main content sections/timeline → compact side meta/actions                |
| Create/Edit             | S10, S11, S17, S22, S23         | Header → sectioned single-column or two-column form → inline validation → sticky summary/action bar             |
| Queue/Board             | S12, S14                        | Header → filters/week control → queue or grid → contextual inspector/action panel                               |
| Report                  | S19                             | Header/filters → KPI summary → chart/table tabs → export menu → footnote                                        |
| Result/State            | S01.1, S02, S12.1, S17.1, S18.1 | Quiet result layout with icon, title, explanation, key details, one primary action, secondary link              |
| Design system reference | C00                             | Foundations → specimens → components → states → accessibility rules; visibly labelled reference, not product UI |

### 5.4 Component inventory — status of availability

**Verified installed dependencies in repo (from `package.json`):** shadcn/Radix UI primitives, Lucide, TanStack Table 8, Recharts, dnd-kit, ExcelJS, Zod 4, `nuqs`.  
**Verified available on shadcn/ui public docs (not proof of local installation):** the components listed below.  
**Proposal:** reuse existing local components where they already exist; add/adapt missing shadcn components only during an approved implementation. No packages or registry blocks were added in Stages 1–2.

| Need                  | shadcn/ui reference component/block                                                                                | Existing/local status                                                            | Proposed FLOOR use                                                                |
| --------------------- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| App shell/navigation  | Sidebar, Dropdown Menu, Command, Breadcrumb, Avatar, Tooltip, Sheet                                                | Existing app has custom sidebar/header; shadcn components available by reference | Shared desktop/tablet/mobile shell; command search; user/scope menus              |
| Page header/actions   | Button, Dropdown Menu, Separator                                                                                   | Likely existing UI primitives; verify before reuse                               | Titles, descriptions, primary CTA, overflow actions                               |
| Directory/table       | Table, Data Table, Pagination, Badge, Checkbox, Scroll Area                                                        | TanStack Table installed; shadcn Table/Data Table available by reference         | S05, S08, S15, S19, S20; sort/filter/selection and responsive list fallback       |
| Forms                 | Field, Label, Input, Input Group, Textarea, Select, Combobox, Checkbox, Radio Group, Switch, Calendar, Date Picker | Radix/shadcn primitives in stack; verify local                                   | S10, S11, S17, S22, S23, S01                                                      |
| Filters/search        | Input Group, Select, Combobox, Popover, Calendar, Tabs, Toggle Group, Badges                                       | Reference available                                                              | Toolbars on directories/reports; sticky filter summaries; no filter chip overload |
| Feedback/states       | Alert, Empty, Skeleton, Progress, Badge, Toast, Alert Dialog                                                       | shadcn Alert/Empty/etc. available by reference                                   | Inline errors, empty states, loading skeletons, permission result, confirmations  |
| Overlays              | Dialog, Alert Dialog, Sheet, Drawer, Popover, Tooltip                                                              | Radix/shadcn available by reference                                              | Inspectors on tablet, conflict confirmation, detail drawer, mobile nav            |
| Data display          | Card, Item, Tabs, Accordion/Collapsible, Chart, Separator                                                          | Card/Tabs exist conceptually; Recharts installed                                 | Sections, KPI tiles, report charts, collapsible rules/help                        |
| Assignment/floor plan | Custom SVG/HTML floor plan + dnd-kit optional; List/Table alternative                                              | dnd-kit installed; floor plan is bespoke                                         | S07/S07b; keyboard/button assignment alternative; no drag-only requirement        |
| Import                | Input, Alert, Progress, Table, Tabs, Toast                                                                         | ExcelJS installed                                                                | S18/S18.1 stepper, file validation, row table, error download                     |
| Stepper               | Tabs or custom lightweight stepper (no new library needed)                                                         | —                                                                                | S18 import steps; avoid adding dependency                                         |
| Auth                  | Login blocks `login-03`/`login-04` as visual reference only; Button, Field, Input, Alert, Card                     | Existing `/sign-in` app route; prototype screen                                  | Simplified S01; no auth behaviour changes                                         |
| Dashboard block       | `dashboard-01` as composition reference; Sidebar/Card/Chart/Data Table                                             | Reference only; not run/installed                                                | S03 layout inspiration; domain content preserved                                  |

**Block references are design inspiration only.** Do not run `npx shadcn add` or copy block markup during Stages 1–2. Compatibility check in Stage 3/implementation must verify local component exports, Tailwind theme bridge, React 19 compatibility, and whether adding a component requires new dependencies.

### 5.5 Shared state patterns

| State                | Pattern                                                                                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Loading              | Layout-preserving skeleton (header, 3 KPI tiles, 6 table rows); button-level spinner + disabled label for writes; no full-page spinner for quick loads |
| Empty (first use)    | Illustrated/icon result, one sentence of purpose, one primary action; no fake data rows                                                                |
| Empty (filtered)     | Short “Tidak ada hasil untuk filter ini” plus “Hapus filter”; preserve filter controls                                                                 |
| Error                | Inline Alert above affected region with plain-language cause, retry, and support/audit note where relevant; page-level error only for failed load      |
| Permission denied    | Shared S02 result with role/scope context and safe next step; no data leakage; back to permitted home                                                  |
| Validation           | Error text directly below field, icon plus text, `aria-describedby`, focus moves to first error                                                        |
| Conflict (write)     | Preserve entered values; explain what changed; offer alternatives (S10.1); confirm rollback for transfer                                               |
| Success              | Toast for in-place saves; result page for multi-step/assignment/import; reference/audit ID and next step                                               |
| Proposal/unconfirmed | Quiet info strip or inline label, not a loud badge on every card; all policy examples marked “contoh”                                                  |

### 5.6 Content, terminology, and privacy rules

- Indonesian UI with canonical glossary: **tower, unit, kamar tidur, tempat tidur, penghuni, penempatan, rencana keluar, pindah kamar**; use “kamar” only if company terminology confirms it; avoid legacy “mess/room” in new UI except explicit legacy context.
- Mask sensitive identifiers in lists and examples (`3171••••••0012`); use fictional sample names/data only; never use production data in designs.
- Dates `16 Des 2026`; 24-hour times; Asia/Jakarta; show timezone where ambiguity matters.
- Status labels text + icon; destructive actions state consequence and require confirmation.
- Every unconfirmed business rule/vendor/role/limit carries a concise visible note or relies on a nearby assumptions page; no invented SLA, gender policy, stay limit, WhatsApp template, or API endpoint.

---

## 6. Screen-by-screen redesign recommendations

All 34 frames across all nine live tabs are covered below. Frame names use the live shared-link spelling (`02 · Dasbor`); the task alias `02 • Dashboard` is noted in the audit. Each row keeps the screen’s purpose and content while applying the foundations and shell above.

### 6.1 Page 00 — `00 · Sampul & Peta` (2 frames)

| Frame                          | Purpose & hierarchy                                                              | Key components, data, content                                                                                                                 | Actions                                                                   | States & notes                                                                                                                                |
| ------------------------------ | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `P00 · Sampul Prototipe`       | Calm cover that states what the prototype is and its proposal status             | FLOOR mark; tight headline; 2–3 line description; date/version; small olive/lime accent; explicit “Prototype · Proposal”; reviewer guide link | “Lihat peta prototipe”; “Mulai dari Dasbor Admin” if clickable in future  | Static cover; no loading/error/permission states. Keep editorial tone but reduce oversized blocks; verify product name **Needs confirmation** |
| `P01 · Peta Prototipe & Peran` | Replace dense text index with scan-friendly map of nine pages, frames, and roles | 9 page groups/cards; short purpose per tab; frame range; role chips; legend for core/state/support frames; link to C00 and assumptions        | Jump target per page/role when supported; otherwise explicit frame labels | Static/informational; no auth. Explicitly note navigation is static in Pen if click-through is unavailable; no long paragraph walls           |

### 6.2 Page 01 — `01 · Akses` (3 frames)

| Frame                                      | Purpose & hierarchy                                                                  | Key components, data, content                                                                                                                                                                       | Actions                                                                                   | States & notes                                                                                                                                                                              |
| ------------------------------------------ | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `S01 · Masuk`                              | Focused authentication screen; form is hero, brand panel secondary                   | Centered/left card: title, short instruction, email/username field, password with show/hide, forgot link, primary ink button; compact brand panel only on wide screens; FLOOR mark; proposal footer | “Masuk”; “Lupa kata sandi?”; link to sign-up/onboarding if relevant                       | Loading: button spinner + disabled; inline validation; auth error Alert; session-expired info; no permission state. No social login unless product approves; SSO/MFA **Needs confirmation** |
| `S01.1 · Masuk — galat, validasi & memuat` | State specimen showing error, validation, loading without mixing into default screen | Separate labelled specimens: empty validation, invalid email/password Alert, loading button, expired-session notice; annotations for focus and announcement                                         | None (specimen)                                                                           | Keep as documentation frame or split into clearly labelled sub-variants; use accessible error text/icon, not colour only                                                                    |
| `S02 · Akses ditolak`                      | Calm permission-denied result with safe next step                                    | Centered result card: lock icon, title “Akses ditolak”, plain explanation, current role/scope, reference ID, support/contact line if confirmed                                                      | Primary “Kembali ke beranda”; secondary “Minta akses” (mailto/link if approved); sign out | Covers 403/404-for-scope, no active grant, revoked session; loading skeleton if verifying; no data preview. Never reveal whether out-of-scope resource exists                               |

### 6.3 Page 02 — `02 · Dasbor` (3 frames)

| Frame                              | Purpose & hierarchy                                                             | Key components, data, content                                                                                                                                                                           | Actions                                                                                                    | States & notes                                                                                                                                                                            |
| ---------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `S03 · Dasbor Admin`               | Answer “what needs attention now?” in one screen; work queues before statistics | Header with greeting/scope/date; attention band (overdue, expiring lease, open urgent tickets); 3–4 KPI tiles (terisi, tersedia, perlu tindakan, tiket terbuka); priority list; compact secondary cards | Primary “Penempatan baru” (if permitted); “Lihat semua” per queue; row links; date/scope filters if needed | Loading skeleton; empty attention (“Tidak ada tindakan mendesak”); no-assigned-scope onboarding; partial card error with retry; read-only role variant; empty data uses honest zero state |
| `S04 · Beranda penghuni`           | Personal home prioritising own bed/room, next duty, rules, and report issue     | Greeting (optional serif), assignment card (tower/unit/bedroom/bed + dates + leader), next duty card, open ticket/status card, house rules summary, help link                                           | “Lapor masalah”; “Lihat aturan”; duty confirmation only if permitted; “Lihat tiket”                        | Loading skeleton; unassigned resident empty state; no duty/open ticket empty; load error retry; self-only permission notice; avoid showing other residents’ private data                  |
| `S04m · Beranda penghuni (ponsel)` | Mobile-optimised resident home with bottom navigation                           | Sticky top greeting, stacked cards in priority order, 44px actions, bottom nav (Beranda, Aturan, Jadwal, Lapor) with safe-area inset                                                                    | Same as S04, thumb-reachable primary CTA                                                                   | Loading/empty/error responsive variants; one-column; no horizontal scroll; focus order matches visual order; bottom nav labels always visible                                             |

### 6.4 Page 03 — `03 · Unit & Denah` (4 frames)

| Frame                            | Purpose & hierarchy                                                                           | Key components, data, content                                                                                                                                                                                                               | Actions                                                                                                                     | States & notes                                                                                                                                                                                                                                                                                   |
| -------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `S05 · Unit & kapasitas`         | Scannable unit inventory with capacity/occupancy status; table is hero, summary secondary     | Header; compact filter/search toolbar (tower, status, search); small KPI strip (4 max); table columns: unit, tower, bedrooms, active beds, occupied/available, status, update; row overflow menu; footer count                              | Primary “Tambah unit” where permitted; row open; row overflow (edit/archive); clear filters                                 | Loading row skeleton; empty no units + add; filtered no-results; load error retry; read-only/auditor hides create; scope notice; inactive unit badge + reason; 14px table text                                                                                                                   |
| `S06 · Detail unit`              | Single unit’s occupancy and lease story: summary header then occupancy, then facilities/rules | Breadcrumb; title (unit code/name + tower) + status; meta strip (lease period/status, unit type, gender policy if confirmed); 2-column content: occupancy by bedroom/bed, facility list, rules; side panel with lease/alert/actions         | Primary contextual action (“Tempati bed”/“Kelola unit” per role); “Pindah kamar”/row links; overflow archive; back          | Loading section skeletons; not-found/permission denied; empty bedrooms/beds with configure CTA; no facilities/rules empty; lease-expiring warning; archive-blocked conflict alert; read-only mode; explain derived capacity                                                                      |
| `S07 · Denah interaktif`         | Spatial unit plan that shows bedrooms/beds clearly; plan is main canvas, inspector secondary  | Unit selector/breadcrumb; legend (available/occupied/reserved/inactive with text+icons); schematic plan with distinct bedroom zones and bed tiles showing label/status; selected bed inspector rail; list toggle; zoom/pan only if approved | Select bed (click/Enter/Space); “Tempati”/“Lihat detail” in inspector; switch to “Tampilan daftar”; fit/zoom if implemented | Loading skeleton; empty unit not configured → set up beds; render error fallback link to list; permission read-only; focus-visible bed tiles and keyboard navigation; never rely on colour alone; selection has 2px outline + check icon; drag-and-drop is optional enhancement, never sole path |
| `S07b · Denah — tampilan daftar` | Compact, parseable equivalent of plan for accessibility and speed                             | Same unit/filter context; table/list of bedrooms and beds with status text+icon, occupant (masked as appropriate), bed type/bunk, actions; shared legend/filter summary                                                                     | Select row; same actions as S07; switch back to plan                                                                        | Loading/empty/no-results/error/permission same as S07; data parity with plan; focus preserved when toggling views; responsive list on mobile                                                                                                                                                     |

### 6.5 Page 04 — `04 · Penghuni & Penempatan` (7 frames)

| Frame                                            | Purpose & hierarchy                                                            | Key components, data, content                                                                                                                                                                                                                                                                           | Actions                                                                                                                                   | States & notes                                                                                                                                                                                                                                                                    |
| ------------------------------------------------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `S08 · Penghuni`                                 | Resident directory; search and status scannability dominate                    | Header; primary search + compact status/employment/unit filters; table columns: name + masked ID, employment/status, current unit/bedroom/bed, assignment status/end date, actions; small summary counts above/below; row overflow                                                                      | Primary “Tambah penghuni” and secondary “Impor” (permission-based); search; row open; overflow transfer/move-out; clear filters           | Loading rows; empty directory with add/import; no-results filter; error retry; scope-limited results; auditor read-only; former/inactive resident status; no bulk PII export without approval; avoid cramming 10 columns                                                          |
| `S09 · Detail penghuni`                          | Understand who the resident is and where/when they live now; history secondary | Breadcrumb; profile header with avatar/initials, name, masked NIK, employment status; current placement card as hero (tower/unit/bedroom/bed, start/planned end, leader flag, status); tabs/sections: riwayat penempatan timeline/table, data pribadi (role-gated), catatan/audit summary; side actions | Primary contextual action: “Pindah kamar” or “Rencanakan keluar”/“Perpanjang”; “Edit data”; overflow archive if permitted; back           | Loading; not-found/permission; empty history (“Belum ada riwayat”); error retry; inactive/unassigned state with assign CTA; disabled actions when no active assignment; sensitive fields hidden for roles without need                                                            |
| `S10 · Penempatan baru`                          | Guided assignment with clear resident/location/date logic and side summary     | Stepper or numbered sections: 1) resident picker/selected chip, 2) tower→unit→bedroom→bed selection with availability text, 3) start date + optional planned end date + notes; sticky summary rail (resident, location, dates, policy warning); inline required labels                                  | Primary “Simpan penempatan”; secondary “Batal”; choose available bed; clear selection; submit loading state                               | Loading refs; no eligible residents/beds empty with guidance; validation errors; policy warning; server conflict routes to S10.1 preserving inputs; permission denied; success result/redirect with audit reference; policy assumptions labelled “contoh” when unconfirmed        |
| `S10.1 · Penempatan baru — konflik & alternatif` | Recover from concurrent/unavailable bed without losing work                    | Conflict Alert (bed taken/inactive/lease/resident already assigned); compact alternative list: unit, bedroom, bed, availability/policy fit, reason; preserved resident/date summary; inline radio/select or “Pilih” per alternative                                                                     | “Pilih alternatif lalu coba lagi” (primary once chosen); “Pindah kamar” if resident already assigned; “Ubah tanggal”; “Batal”             | Alternatives loading; no alternatives empty state suggesting another unit/date; retry; permission; announce conflict via alert/live region; single primary action; never silently reassign                                                                                        |
| `S11 · Pindah kamar`                             | Atomic transfer with explicit before → after and effective-date rule           | Breadcrumb/detail header; current placement summary card (read-only); target tower/unit/bedroom/bed; effective date with no-gap helper; optional reason; compact “Dari → Ke” comparison; confirmation summary                                                                                           | Primary “Pindah kamar”; secondary “Batal”; choose target; back to resident                                                                | Loading current/targets; no available beds empty; validation (same bed, date before start); conflict rollback Alert preserves old assignment; submit loading; permission; success result with audit note; future-dated transfer out-of-pilot limitation clearly labelled if shown |
| `S12 · Rencana keluar & perpanjangan`            | Queue of upcoming/overdue assignments needing a decision                       | Header; filter tabs (Semua, ≤30 hari, Terlambat, Perpanjangan); summary count cards secondary; table: resident, current unit/bedroom/bed, planned end, days/status (text+icon), last action; row overflow                                                                                               | Row primary contextual action (“Tindak lanjut” menu: Perpanjang, Rencana keluar, Pindah kamar); batch not required; export per permission | Loading; empty no upcoming exits (“Tidak ada rencana keluar”); no-results; error retry; read-only auditor; overdue status warning; reminders/WhatsApp marked unconfirmed; no auto-eviction wording                                                                                |
| `S12.1 · Rencana keluar — konfirmasi`            | Confirm/communicate successful move-out or extension with consequences         | Quiet result/summary: success icon + title; key details (resident, old bed, date, status “Selesai”, next status); audit/log and notification note; reference                                                                                                                                            | Primary “Selesai”/“Kembali ke daftar”; secondary “Lihat riwayat”; optional “Lihat tiket terkait” if any                                   | Submission loading occurs before result; if server fails show inline error on S12 form with retry (do not show success); notification channel labelled unconfirmed where applicable; permission/read-only; avoid full-width loud green slab                                       |

### 6.6 Page 05 — `05 · Operasional` (6 frames)

| Frame                                      | Purpose & hierarchy                                             | Key components, data, content                                                                                                                                                                                                                               | Actions                                                                                                                                                                             | States & notes                                                                                                                                                                                                                                                               |
| ------------------------------------------ | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `S13 · Kamar & fasilitas`                  | Operate a bedroom/unit’s facilities and rules from one place    | Location selector (tower/unit/bedroom); header with occupancy/status; facilities list/table: item, condition, note, linked ticket count; rules block with effective date and read-only clarity; add facility/rule actions permission-gated                  | Primary “Tambah fasilitas” or “Lapor masalah” depending role; row action “Buat tiket”/edit; add/edit rule; back                                                                     | Loading selectors/list; empty no facilities or rules with CTA; error retry; role read-only; inactive/archived location notice; condition status text+icon; no invented condition scale beyond confirmed values                                                               |
| `S14 · Jadwal tugas`                       | Weekly duty schedule understandable at a glance                 | Week navigator (range, prev/next/today); 7-day grid/list; duty cards with resident, task, status text+icon; selected day/resident inspector or side action panel; leader note                                                                               | Primary “Tambah tugas” where permitted; mark complete/report issue; navigate weeks; select duty; filter by resident if needed                                                       | Loading grid skeleton; empty week with add/duplicate guidance; error retry; read-only resident/auditor; status conflict (already completed); appointment method marked provisional; avoid lime highlighting as only selected cue; responsive list on mobile                  |
| `S15 · Pemeliharaan`                       | Triage and track maintenance queue; queue first, metrics second | Header; compact KPI strip (terbuka, prioritas tinggi, selesai minggu ini, umur tiket); tabs/filters (Semua/Rusak/Pemeliharaan/Selesai); table: ticket ID, title, location, reporter, assignee, priority, status, age; overflow                              | Primary “Buat tiket” (if permitted); row open; quick filter presets; clear filters                                                                                                  | Loading rows; empty queue with create CTA; no-results; error retry; role variants (facilities vs read-only/auditor/resident); priority/SLA examples marked “SLA belum ditetapkan”; status text+icon; no auto-priority claims                                                 |
| `S16 · Detail tiket`                       | Understand issue, evidence, timeline, and next valid transition | Breadcrumb; title/ID + status + priority + location; description + reporter/time; photos/media (thumbnails, alt text, placeholder if none); timeline/status history with actor/timestamp; resolution details; side metadata (assignee, linked facility/bed) | One primary action matching current state (e.g. “Ambil tugas”, “Tandai selesai”, “Tutup tiket”); secondary “Tugaskan”, “Tunda”, “Buka kembali” as permitted with confirmation; back | Loading; not-found/permission; empty photos/resolution; invalid transition disabled with reason; error on transition preserves state + retry; closed state read-only; reopen requires reason; photo upload pending/error states; media storage policy **Needs confirmation** |
| `S17 · Lapor masalah`                      | Fast, low-friction resident/staff report form                   | Header/context; single-column form: location (prefilled, editable if permitted), category select, title, description, priority (if policy confirmed; else omit), optional photo upload with dropzone/list, reporter read-only; short side guidance          | Primary “Kirim laporan”; secondary “Batal”; add/remove photo; save draft not required                                                                                               | Validation inline; submitting loading/disabled; upload failure retry; server error; permission/out-of-scope; no fabricated category/priority rules beyond confirmed; mobile single-column                                                                                    |
| `S17.1 · Lapor masalah — laporan terkirim` | Confirm ticket receipt and set next expectation                 | Result layout with success icon/title, ticket number, location/category/status, submitted time, next step explanation, notification caveat if unconfirmed                                                                                                   | Primary “Lihat tiket”; secondary “Lapor masalah lain”/“Kembali ke beranda”                                                                                                          | Success after server confirmation; loading of ticket reference if fetched; fallback if reference fetch fails; self-only ticket access; avoid large tinted banner; status “Baru” + clock icon                                                                                 |

### 6.7 Page 06 — `06 · Data & Laporan` (4 frames)

| Frame                                    | Purpose & hierarchy                                                            | Key components, data, content                                                                                                                                                                                                                         | Actions                                                                                                                       | States & notes                                                                                                                                                                                                                                     |
| ---------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `S18 · Impor penghuni`                   | Validate a master-data import safely before any commit                         | Header; stepper (Unggah, Validasi, Selesai); validation summary hero (valid/invalid/conflict counts); per-row table with row number/name/NIK masked/reason/status; side/folded rules: “tidak membuat penempatan”, duplicate handling, permission note | Primary “Unggah & validasi” / “Impor baris valid”; secondary “Unduh template”, “Ganti berkas”, “Batal”; download error report | Loading upload/validation; file type/size error; empty file; validation errors; duplicate/conflict decisions; permission admin-only; commit loading; failure preserves preview; all-or-nothing rule explained; no assignment created               |
| `S18.1 · Impor penghuni — impor selesai` | Summarise committed/skipped rows and provide audit trail                       | Quiet result/summary card: status, batch/reference ID, file name, processed/succeeded/skipped counts, timestamp, actor; skipped rows link; next actions                                                                                               | Primary “Lihat daftar penghuni”; secondary “Unduh laporan hasil (CSV)”, “Kembali ke impor”                                    | Success after server commit; summary loading; partial-commit failure shown as failed state with no success claim; export permission; counts consistent with S18; log/audit note                                                                    |
| `S19 · Laporan hunian`                   | Management reporting: occupancy, capacity, upcoming exits; no default crowding | Header + filter bar (tower, period, status); KPI row (capacity, terisi, tersedia, pemeliharaan); tabbed content: Ringkasan (tower bars + chart), Unit (table), Akan keluar (list), Perlu perhatian; export menu                                       | Primary “Ekspor PDF/XLSX/CSV” (respect scope; label format); filter/apply; tab switch; unit row open                          | Loading skeleton; empty scope/no data; error retry; no-results filter; export loading/error; auditor read-only; chart has data labels/table fallback and non-colour cues; scope/time watermark; RPT trend labelled if historical data insufficient |
| `S20 · Log audit`                        | Read-only, filterable history of critical actions; detail on demand            | Header + filter bar (search, actor, action, entity, period); table: timestamp, actor, action, entity/ID, result badge; selected row detail drawer/panel with before/after; read-only cue; total count                                                 | Apply/reset filters; open row detail; export CSV if permitted; no edit/delete actions                                         | Loading rows/detail; empty no events or no-results; error retry; permission auditor read-only / admin scoped; export permission note; long values truncate with detail; timestamps 24h + timezone; sensitive before/after values masked            |

### 6.8 Page 07 — `07 · Tata Kelola` (4 frames)

| Frame                      | Purpose & hierarchy                                                                                   | Key components, data, content                                                                                                                                                                                                                                                                                    | Actions                                                                                                                                                | States & notes                                                                                                                                                                                                                   |
| -------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `S21 · Notifikasi`         | Keep up with relevant activity and manage channel preferences; in-app confirmed, WhatsApp provisional | Header; tabs (Semua, Perlu perhatian, Penempatan, Pemeliharaan); notification feed grouped by date with unread indicator (text/icon), type, timestamp, link; compact preference panel (in-app on; WhatsApp disabled/marked “Perlu konfirmasi”)                                                                   | Mark as read/all read; open linked record; save preferences; request WhatsApp info disabled/not available                                              | Loading list; empty inbox; error retry; self-only permissions; tab empty; save pending/error; do not imply WhatsApp is active; notification templates/opt-in **Needs confirmation**                                              |
| `S22 · Pengaturan`         | Configure profile, regional/display format, and review assumptions transparently                      | Sectioned layout: Profil (name, email, role read-only), Tampilan & regional (language, timezone Asia/Jakarta, date format), Asumsi & konfirmasi (table/list of assumptions/status, collapsible), System/security links if approved                                                                               | Primary “Simpan perubahan” contextual/sticky; “Batal”; reset per section; edit profile                                                                 | Dirty-state indicator; save loading/success/error; validation; permission split (profile self vs super-admin settings); unsaved leave warning; assumptions remain read-only and clearly labelled                                 |
| `S23 · Peran & wilayah`    | Manage whom has which proposed role/scope with clear audit trail                                      | Header; directory toolbar/search; table: name/email, role badge, scope chips (tower/unit), granted date, status, actions; side drawer/dialog for “Tambah pemberian peran” with user picker, role select (marked usulan), scope multi-select, effective dates; compact role legend                                | Primary “Tambah peran”; row edit/revoke; confirm revocation dialog; export if permitted                                                                | Loading table; empty no grants; no-results; error retry; super-admin-only/permission denied; validation (user/role/scope required); revoke confirmation; audit note; never present proposed role model as approved final RBAC    |
| `S24 · Integrasi karyawan` | Preview eventual employee sync honestly while disconnected/unconfirmed                                | Header with status Alert (“Belum dikonfigurasi”); connection facts (provider/endpoint/owner marked “Perlu konfirmasi”); tabs: Pemetaan bidang (field mapping table with source→FLOOR field, mode, note), Antrean tinjau (conflict items, accept/reject/defer), Riwayat sinkronisasi (log); safe read-only states | Primary “Uji koneksi”/“Tinjau konflik” only when enabled/approved; otherwise disabled with reason; refresh status; field actions; no invented endpoint | Loading status; disconnected/unconfigured empty; error retry; permission super-admin/auditor; sync disabled until approved; conflicts require human decision; assignments and roles never changed note; no vendor facts invented |

### 6.9 Page 08 — `08 · Sistem Desain` (1 frame)

| Frame                            | Purpose & hierarchy                                                                              | Key components, data, content                                                                                                                                                                                                                                                                                   | Actions          | States & notes                                                                                                                                                                                                                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `C00 · Sistem desain & komponen` | Single reference board for the approved design system; must demonstrate what product screens use | Foundation sections: colour roles with hex/contrast notes; typography specimens at real sizes; spacing/radius scale; buttons/badges/inputs/selects/checkboxes; cards/tables/tabs/dialogs/toasts/empty/loading/error/permission states; icon rules; accessibility notes; revision/version and source annotations | None (reference) | Static reference; no loading/error/permission states; reflect only approved tokens; show accessible state tokens not raw-plus-exceptions; remove 13.5px table specimen below minimum; note “not app runtime”; update only if Stage 3 includes C00 and token source changes are approved |

---

## 7. Responsive and accessibility requirements

### 7.1 Responsive behaviour

| Width                 | Required behaviour                                                                                                                                                                                                                                                                                               |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `360–767px` (mobile)  | Single column; sheet navigation; 16px page padding; responsive list rows replace wide tables; form fields full-width; sticky bottom action bar; dialogs become full-width sheets; 44px targets; resident portal bottom nav; no horizontal scrolling except explicitly labelled data table region with affordance |
| `768–1279px` (tablet) | Collapsed icon sidebar or overlay; 24px padding; 2-column KPI grid; inspector as right Sheet/Drawer; tables hide low-priority columns and expose them in detail; floor plan fits or scrolls inside a labelled canvas with list fallback                                                                          |
| `1280px+` (desktop)   | Full 240px sidebar + 56px topbar; 32px page padding; optional 320–360px summary/inspector rail; 12-column grid; max content width 1440px                                                                                                                                                                         |

**Required responsive specimens in Stage 3:** at least S03/S05/S08/S10/S15/S19 admin screens at 360px and 768px, plus the existing S04m mobile resident frame reviewed at 360px. Do not assume desktop tables “just scroll” without a visible affordance and accessible alternative.

### 7.2 Accessibility requirements (WCAG 2.2 AA target)

- **Contrast:** normal text ≥ 4.5:1; large text ≥ 3:1; essential UI boundaries, focus indicators, and meaningful graphics ≥ 3:1. Do not use raw Airtable failures.
- **Typography:** body 16px; all controls/tables/metadata ≥ 14px; no fixed-height text containers that clip when text zooms to 200%; support browser/text zoom and reflow at 320 CSS px equivalent.
- **Keyboard:** every interactive element reachable in logical order; visible focus ring; no keyboard traps; modal/drawer focus containment and return; floor-plan bed tiles operable with Enter/Space; drag-and-drop has explicit button/keyboard alternative; skip link to main content.
- **Screen reader semantics:** landmark regions (`nav`, `main`, `header`), one `h1`, logical headings, table headers/caption, form labels/descriptions, error `role="alert"` or live region, status not conveyed by colour alone, icon-only controls named.
- **Targets:** mobile/touch targets ≥ 44×44px; desktop pointer controls comfortably spaced and not icon-only ambiguous.
- **Forms:** visible labels (no placeholder-only), required indicators, inline errors linked to inputs, submit/loading states announced, confirmation for destructive/irreversible actions, preserved values on error.
- **Data visualisation:** every chart has title/summary, legend, direct labels or table equivalent; status colour paired with icon/text; no red/green-only distinctions.
- **Motion:** respects `prefers-reduced-motion`; no flashing; overlays animate briefly and only function.
- **Content readability:** plain Indonesian; consistent date/time format; truncation has full value access via tooltip/detail; uppercase avoided for long text.

**Verification limit:** Stage 1–2 ran no browser accessibility audit or assistive-technology test. Requirements above become acceptance checks for Stage 4.

---

## 8. Phased implementation sequence, dependencies, and rollback

This sequence is **Proposal** and starts only after the approval gate.

### 8.1 Preconditions and decisions

| Gate | Decision / action needed                                                                                            | Owner             |
| ---- | ------------------------------------------------------------------------------------------------------------------- | ----------------- |
| G-01 | Approve visual direction (Section 2.3: synthesis, neutral, Airtable-led, or keep blue)                              | User/company      |
| G-02 | Approve token set and typography foundation (Sections 3–4)                                                          | User/design owner |
| G-03 | Confirm target Pen artifact, safe duplicate/version method, and whether local or shared copy is canonical           | User/design owner |
| G-04 | Confirm Stage 3 scope: Pen frames only, or also application token/code files                                        | User              |
| G-05 | Confirm policy/vendor labels needed before screen edits (roles, WhatsApp, API, SLA, gender/stay)                    | Company           |
| G-06 | Resolve local tooling access (Pen CLI support or desktop MCP availability); do not upgrade/install without approval | User              |

If G-03 or G-06 is unresolved and no safe preservation/edit path exists, **stop before editing the Pen artifact** and request direction.

### 8.2 Recommended sequence

| Wave                                     | Scope                                                                                                                                                  | Why here                                                                                                                     | Exit check                                                                                                                     |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **Stage 3 prep**                         | Duplicate/version the approved original Pen artifact; snapshot baseline exports; confirm target path, schema access, and preserved repo dirty state    | Reversibility and proof of preservation                                                                                      | Original untouched; duplicate/version path recorded; baseline export comparison available                                      |
| **Wave 0 — Foundations & C00**           | Finalise tokens, type scale, spacing, radii, states; rebuild C00 as reference; establish reusable shell/header/card/table/form/status/state components | Every screen depends on these rules                                                                                          | C00 matches approved tokens; contrast/size checklist passes; shell component set published                                     |
| **Wave 1 — Cover, map, access & shell**  | P00, P01, S01, S01.1, S02; apply shell/nav/scope patterns                                                                                              | Entry experience and shared frame; fixes page-name map and role framing                                                      | All three access frames and two cover/map frames consistent; role/scope labels checked; map accurately lists live pages/frames |
| **Wave 2 — Dashboard & unit/floor plan** | S03, S04, S04m, S05, S06, S07, S07b                                                                                                                    | High-frequency landing/inventory; establishes Overview, Directory, Detail, floor-plan/list parity                            | Hierarchy/density resolved; S07/S07b data parity; S04m mobile shell verified                                                   |
| **Wave 3 — Residents & placements**      | S08, S09, S10, S10.1, S11, S12, S12.1                                                                                                                  | Highest data sensitivity and write-flow risk; depends on shell/forms/status/alerts                                           | Conflict and confirmation flows preserved; policy assumptions labelled; task/history hierarchy clear                           |
| **Wave 4 — Operations**                  | S13, S14, S15, S16, S17, S17.1                                                                                                                         | Depends on shared queue/detail/form/photo states; resident/leader flows                                                      | Maintenance transitions and duty/report states preserved; no invented SLA/priority rules                                       |
| **Wave 5 — Data, reports & governance**  | S18, S18.1, S19, S20, S21, S22, S23, S24                                                                                                               | Data tables/import/settings need settled form/table/toast/empty patterns; governance is most sensitive to unconfirmed policy | Import validation/success consistent; audit read-only; every unconfirmed vendor/role/notification label explicit               |
| **Wave 6 — Consistency sweep**           | All 34 frames; responsive specimens; state coverage; typography/spacing audit; link/map sync; final C00 sync                                           | Eliminates cross-tab drift introduced during batches                                                                         | All 34 frames present and consistent; acceptance checklist Section 11 passes or deviations documented                          |
| **Stage 4 — QA & handoff**               | Export/preview read-only validation; compare against plan; document deviations and limitations; update approved docs only                              | Required before claiming success                                                                                             | QA evidence recorded; limitations listed; no unsupported success claims                                                        |

### 8.3 Dependencies

- Wave 0 must precede all screen work; Waves 2–5 depend on shared shell and component patterns.
- S07/S07b parity depends on one shared data structure and filters; floor-plan implementation remains proposal-level without new libraries.
- S10/S10.1, S11, S12/S12.1 depend on the conflict/confirmation/result patterns from Wave 0/1.
- S18/S18.1, S19, S20, S23, S24 depend on consistent table, filter, disclosure, badge, and permission patterns.
- Application implementation, if ever approved later, depends on confirming actual installed shadcn components, font loading, schema/API readiness, and security baseline; prototype redesign does not imply implementation readiness.
- No shadcn block/component installation is implied by this plan.

### 8.4 Preservation and rollback

| Risk                                    | Mitigation                                                                                                                 | Rollback trigger / action                                                                                |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Accidentally altering original artifact | Create approved duplicate/version before any edit; record path/ID/hash; keep original frames/artifact intact               | If preservation cannot be verified, stop; do not edit                                                    |
| Tool mismatch blocks editing            | Verify schema/version and supported edit path before starting; no unapproved upgrade/install                               | If Pen tool cannot open/edit duplicate, stop and request approved tooling choice                         |
| Uncommitted user work overwritten       | Preserve pre-existing `D TASK_FOR_AI_AGENT_2.md`, `?? DESIGN.md`, `?? TASK_FOR_AI_AGENT.md`; no reset/clean/force commands | Use targeted new-file/report edits only; restore unintended edits from safe copy if needed               |
| Batches drift from tokens               | Update/check C00 and shared components before each wave; run spacing/type/contrast checklist per wave                      | Roll back affected frame batch from prior version/export and reapply pattern                             |
| Review feedback expands scope           | Restrict to approved nine tabs/34 frames and selected responsive specimens; log out-of-scope requests                      | Revert out-of-scope frames/files; obtain new approval                                                    |
| Wrong design direction chosen late      | Resolve G-01 before Wave 0; document chosen option                                                                         | If direction changes, restore preserved original duplicate/version rather than retrofitting mixed tokens |
| Unapproved policy invented in copy      | Maintain checklist from proposal 08; mark examples; review data strings each wave                                          | Remove/replace unsupported copy before completion                                                        |
| Original `sawit.pen` or GSK touched     | Never reference them in edit scope; verify files untouched                                                                 | Stop and report immediately; restore only from approved backup without destructive commands              |

---

## 9. Requirement and audit-finding → proposed change map

| Requirement area (source IDs)                                                                                        | Affected screens                             | Proposed design response                                                                                                                                                               |
| -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LOC-01–LOC-08: towers, units, leases, bedrooms, beds, derived capacity, no hard delete                               | S05, S06, S07, S07b, S13                     | Inventory/table + unit detail hierarchy; derived-capacity explanation; archive-blocked conflict state; floor plan/list parity; schematic labels marked illustrative                    |
| EMP-01–EMP-07: resident master data, search, status, duplicate, archive, privacy, import/sync                        | S08, S09, S18, S18.1, S24                    | Search-led directory; role-gated personal data; masked IDs; history preserved; import validation and integration review states                                                         |
| ASG-01–ASG-10: assign, uniqueness, active bed/unit/lease, transfer, move-out, expiry, extension, scheduling, policy  | S03, S08–S12.1, S19                          | Clear placement form + summary; conflict alternatives (S10.1); before→after transfer; decision queue; quiet confirmation; policy examples labelled; overdue warnings not auto-eviction |
| FAC-01–FAC-04: facilities, condition, rules effective dates, ticket linkage                                          | S13, S16                                     | Facility list/table with condition + linked ticket; rules block; CTA prefilled from facility                                                                                           |
| LED-01–LED-05: room leader, term, transfer/leave closure, duties, completion/issue                                   | S04, S13, S14                                | Leader card with term; week duty board; status text+icon; appointment method marked provisional                                                                                        |
| IMP-01–IMP-06 and RPT-03: import mapping, validation, duplicates, commit rules, idempotence, exports                 | S18, S18.1, S19, S20                         | Validation hero + row reasons; no-assignment guarantee; result counts/audit reference; export scope/permission notes                                                                   |
| LAY-01–LAY-04 and DND-01–DND-04: floor plan, legend, keyboard, list alternative, drag-and-drop confirmation/rollback | S07, S07b, S10, S10.1                        | Shared plan/list data; accessible bed tiles; non-drag alternative; confirmation/conflict fallback; no drag-only workflow                                                               |
| MED-01–MED-05: uploads for locations/facilities/tickets, validation, permission, lifecycle                           | S16, S17                                     | Photo thumbnails with alt/placeholder; upload pending/error states; no Cloudinary claim; media policy note                                                                             |
| MNT-01–MNT-06: ticket creation, photos, assignment, transitions, closure, bed out-of-service                         | S15, S16, S17, S17.1                         | Queue/detail templates; state-specific primary transition; transition history; reopen reason; bed-vacate via transfer flow; SLA unconfirmed label                                      |
| NOT-01–NOT-05: optional WhatsApp, opt-in/out, templates, retries, in-app notifications                               | S21, S22, S12.1, S17.1                       | In-app feed confirmed; WhatsApp disabled/labelled unconfirmed; preference states; no invented templates/provider                                                                       |
| RPT-01–RPT-04, AUD-01–AUD-03: occupancy, 30/60/90 exits, exports, trend, append-only audit                           | S03, S19, S20                                | Tabbed report to cut density; chart/table alternatives; export scope; read-only audit table/detail; masked before/after                                                                |
| IAM-01–IAM-06: auth, app roles separate from job roles, scope, server-side authz, RLS, SSO/MFA                       | S01, S01.1, S02, S22, S23, S24, shared shell | Focused sign-in; permission-denied result; role/scope context; proposal labels on role model; role-specific navigation; SSO/MFA noted pending                                          |
| NFR: WCAG 2.2 AA, keyboard, focus, contrast, responsive 360/768/1280+, Indonesian, privacy                           | All frames, C00                              | Accessible token set, type floor, focus/target rules, responsive specimens, table/list alternatives, masking, quiet proposal labels                                                    |

### 9.1 Audit finding → design change summary

| Audit finding                                             | Plan change                                                                                                          |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Dense operational screens, crowded KPI/table/action zones | Shared templates, fewer competing panels, one primary action, compact KPI strips, progressive disclosure             |
| 11–13.5px typography                                      | 16px body / 14px minimum UI text / consistent heading scale; C00 specimens corrected                                 |
| Raw Airtable token contrast failures                      | Revised accessible ink/olive palette, semantic state pairs, control-border/focus tokens; formalise adaptation tokens |
| Nested cards and border/pill noise                        | Max one card level, hairline decorative borders, spacing-led grouping, controlled badge use                          |
| Inconsistent button hierarchy                             | Ink primary CTA, outline/ghost secondary, destructive via outline/confirm; overflow for tertiary actions             |
| Multiple competing status colours/greens                  | Semantic text+icon state system; selected wash with indicator; no lime as meaning carrier                            |
| Weak responsive coverage                                  | Responsive rules and required admin mobile/tablet specimens; planned drawer/list adaptations                         |
| Static/non-clickable prototype                            | P01 map becomes clear scan-friendly navigation substitute; flows/states labelled; no claim of interactive navigation |
| Spec conflict (`DESIGN.md` vs Airtable vs active blue)    | Explicit options and recommended synthesis; approval gate G-01 before edits                                          |
| Unconfirmed policies/vendors                              | Persistent proposal labels, assumptions register, disabled/provisional WhatsApp/API/SLA states                       |

---

## 10. Verification checklist and measurable acceptance criteria

All items below apply to approved Stage 3/4 work; none are claimed complete in Stages 1–2.

### 10.1 Foundations and design-system compliance

- [ ] Approved visual direction recorded; `DESIGN.md`/Airtable/active-app conflict explicitly resolved in writing.
- [ ] C00 lists every approved colour role with hex and measured contrast; no raw-plus-exceptions ambiguity.
- [ ] Body text is 16px minimum; all controls, tables, and metadata are at least 14px; weights limited to approved set.
- [ ] Text contrast ≥ 4.5:1 normal and ≥ 3:1 large; essential UI/focus boundaries ≥ 3:1; measured values recorded.
- [ ] Focus ring is ≥ 2px, high contrast, and visible on all control surfaces.
- [ ] Spacing/radius values come only from documented scales; no orphan 11/13/15px spacing or arbitrary radii.
- [ ] Semantic states (neutral/info/success/warning/danger/selected) each use text + icon + accessible pair; no colour-only status.
- [ ] No Haas Grotesk or Airtable proprietary assets/logo/cards copied.

### 10.2 Shell, consistency, and coverage

- [ ] All **9 tabs and 34 frames** remain present and are reviewed after redesign; no screen silently deleted.
- [ ] Page names reconcile live names (`02 · Dasbor`) with any updated map/title; task alias noted in documentation.
- [ ] Shared 240px sidebar/topbar/page-header/action rules applied across admin screens; role-specific navigation variant checked.
- [ ] Every page has one clear H1 and one primary action per page region; secondary actions are visually subordinate.
- [ ] Max one bordered card-level per section; repeated card/pill stacks removed from dense screens.
- [ ] Directory/report tables use 14px text, comfortable rows, clear sorting/filter affordance, and responsive fallback.
- [ ] S07 and S07b show equivalent unit/bed data and preserve selection when toggling.
- [ ] P01 accurately indexes all tabs, frames, and roles.

### 10.3 States, content, and policy honesty

- [ ] Every interactive screen defines applicable loading, empty, no-results, error, permission/read-only, validation, and success states.
- [ ] Conflict recovery (S10.1), transfer rollback message (S11), import validation/completion (S18/S18.1), and maintenance transitions (S16) remain complete.
- [ ] No unconfirmed policy/vendor fact is shown as final; all such items labelled “Proposal”/“Perlu konfirmasi”/“contoh”.
- [ ] Indonesian copy uses canonical glossary; dates `16 Des 2026`, 24-hour time, Asia/Jakarta; no legacy labels without reason.
- [ ] Sample data is fictional; identifiers masked; no credentials, `.env`, production data, or real employee records included.
- [ ] No WhatsApp channel, employee API endpoint, SLA, gender/stay policy, or role model invented beyond documented proposals.

### 10.4 Accessibility and responsive checks

- [ ] Keyboard paths defined for navigation, dialogs, tables, forms, floor-plan beds, tabs, and drag-and-drop alternative.
- [ ] Focus order, modal focus containment/return, skip link, landmarks, headings, labels, error announcements specified.
- [ ] Touch targets ≥ 44×44px on mobile; controls usable at 200% zoom and 320px reflow without content loss.
- [ ] Charts have table/data-label alternatives; status and chart series do not rely on colour alone.
- [ ] Required responsive specimens at 360px, 768px, and 1280px+ produced and checked for clipping, overlap, scroll traps, and lost actions.
- [ ] Reduced-motion behaviour specified for any transition used.

### 10.5 Toolchain, feasibility, and preservation

- [ ] Component choices map to existing local/shadcn/Radix/TanStack/Recharts/dnd-kit/Lucide capabilities; any new component/dependency flagged for approval.
- [ ] No new dependency, registry install, or config change occurs without explicit approval.
- [ ] Original Pen artifact duplicate/version preserved and recorded before edits; `sawit.pen` and GSK files untouched.
- [ ] Pre-existing repo changes (`TASK_FOR_AI_AGENT_2.md` deletion, untracked `DESIGN.md`, untracked `TASK_FOR_AI_AGENT.md`) preserved.
- [ ] Stage 4 export/preview validation performed through available read-only capabilities; exact tool limits stated honestly.
- [ ] Final git/diff check lists only approved files changed.

### 10.6 Stage 4 evidence to record

- [ ] Exact frames reviewed/exported and their timestamps/versions.
- [ ] Measured contrast table and typography/spacing audit.
- [ ] Pass/fail/not-tested checklist with limitations (e.g. static Pen navigation, no screen-reader run).
- [ ] Deviations from this plan and remaining company decisions.
- [ ] Files changed, commands/checks run with exact results, and preservation proof.

---

## 11. Open decisions required before Stage 3

| ID   | Decision needed                                                                                                         | Current proposal in this plan                                                  | Blocks                                 |
| ---- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------- |
| O-01 | Visual direction: Quiet Operations synthesis vs neutral vs Airtable-led vs current blue                                 | Synthesis (ink primary, warm neutral canvas, olive accents)                    | Tokens, C00, every screen              |
| O-02 | Typography: Geist operations + optional Merriweather accent vs Merriweather-led headings/body                           | Geist operations, optional Merriweather cover/resident accent                  | C00, all screens, font loading         |
| O-03 | Scope of Stage 3: Pen artifact only or application/token files too                                                      | Pen artifact only unless separately approved                                   | Preservation path, repo edits          |
| O-04 | Canonical Pen file and safe duplicate/version method                                                                    | Duplicate approved original before edits; never overwrite without backup       | Stage 3 start                          |
| O-05 | Role model, resident login, room leader appointment, gender/stay rules, SLA, WhatsApp, API ownership, hosting/retention | All remain proposal/needs confirmation with visible labels                     | Screen copy/state wording              |
| O-06 | Product name FLOOR/Floor/DormFlow                                                                                       | Use FLOOR as prototype label; mark naming pending                              | Cover, shell mark, metadata            |
| O-07 | Whether click-through/interactive prototype is expected                                                                 | Treat Pen prototype as static screen/state set unless tooling support verified | Flow/navigation annotations, QA claims |
| O-08 | Whether responsive variants beyond existing resident mobile are in Stage 3                                              | Add selected admin mobile/tablet specimens as recommended                      | Wave 6 QA scope                        |

---

## 12. Links

- [Audit report](../reports/analysis/10-floor-prototype-design-audit.md)
- [Documentation index](../README.md)
- [Product context](../context/00-product-context.md)
- [PRD](../context/01-prd.md)
- [Roles and permissions](../context/02-roles-permissions.md)
- [User flows](../context/03-user-flows.md)
- [Database](../context/07-database.md)
- [Design system context](../context/11-design-system.md)
- [Roadmap](../context/12-roadmap.md)
- [Open questions](../proposal/08-pertanyaan-konfirmasi.md)
- [Prior screen plan](09-floor-prototype-screen-plan.md)
- [Prior readiness audit](../reports/analysis/09-floor-prototype-readiness-audit.md)
- [Prior prototype QA report](../reports/testing/04-floor-prototype-qa-report.md)
