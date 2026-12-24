# Design System — FLOOR Quiet Operations

**Status:** the running app's tokens are **Verified current state**; **FLOOR Quiet Operations** is the documented **Proposal** and is not active in the app. The direction is approved as the proposal to document; production adoption remains **Needs company confirmation**.
**Last verified:** 23 December 2026.
**Design inputs:** [Stage 1 audit](../reports/analysis/10-floor-prototype-design-audit.md) and [Stage 2 redesign plan](../plan/10-floor-prototype-redesign-plan.md). Those documents are supporting evidence and a plan; this document is the canonical design-system context.

> **Labels:** **Verified current state** (verified) · **Proposal** · **Needs company confirmation** (needs confirmation)
>
> A label describes the status of a claim, not approval to implement it. **Proposal** values are not production tokens. Do not copy GSK branding, colours, or assets.

---

## 1. Current state (verified)

- `src/app/layout.tsx` imports `@/styles/globals.css` and `@/styles/theme.css`. It does **not** import `Airtable.css`.
- `src/styles/globals.css` defines the active base palette: a blue primary (`oklch(0.623 0.214 259.815)`), neutral surfaces, and `--radius: 0.65rem`. `src/styles/theme.css` contains alternate theme classes, but neither file imports `Airtable.css`.
- `src/styles/Airtable.css` exists but is **not imported anywhere under `src/`** (verified 23 December 2026). Its values do not affect the running app. It has been rewritten as the non-imported FLOOR Quiet Operations proposal/reference file; the filename is retained for existing documentation references.
- `src/lib/fonts.ts` loads Geist and Geist Mono, plus Inter, Nunito, Mulish, Instrument Sans, Noto Sans Mono, and Delius Swash Caps. **Merriweather is not loaded.**
- Existing dependencies declared in `package.json` include shadcn/Radix primitives, Tailwind CSS `^4.3.5`, TanStack Table `^8.21.3`, Recharts `^3.11.3`, dnd-kit `^6.3.1`, and Lucide icons `^0.487.0`.
- `docs/context/11-design-system.md` (this file) is the canonical design-system context. `docs/DESIGN_SYSTEM.md` is a superseded stub that points here.
- `DESIGN.md` at the repository root is an untracked Airtable marketing-site extraction. It is **not** the FLOOR application design system and is used only as design-direction inspiration. Do not copy Airtable assets or Haas Grotesk.
- No browser visual-regression, formal accessibility audit, or component-gallery result is recorded for this proposal in this repository.

**Consequence:** everything in Sections 2–12 is a target direction, not the current look of the app. `src/styles/globals.css` and the running blue theme remain unchanged.

---

## 2. Proposed direction: FLOOR Quiet Operations

**Status: Proposal.** FLOOR Quiet Operations is a working label for the proposed direction; final branding and production adoption are **Needs company confirmation**.

The direction is _quiet ink on a warm-neutral canvas, restrained olive identity in controlled accents, clear type, and comfortable operational spacing_.

| Principle                            | What it means in the UI                                                                                                                                                                 | Status   |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| Calm canvas first                    | White content surfaces and a warm-neutral sidebar; fewer nested borders; whitespace separates groups before lines do                                                                    | Proposal |
| Ink for primary action               | Near-black ink (`#181D26`) is the default primary button and strong text colour; lime is no longer the default action fill                                                              | Proposal |
| Restrained olive identity            | Dark olive (`#35530E`) carries selected states, focus rings, indicators, and brand marks; mid olive (`#5EA500`) is for non-text accents only                                            | Proposal |
| Lime is not a text or CTA colour     | Raw bright lime (`#9AE600`) is 1.53:1 on white. It must not be small text, an icon colour on white, or the default CTA fill; keep any lime use to non-essential wash/decorative accents | Proposal |
| Geist for operations                 | Geist is the operational UI face; Geist Mono is for IDs and technical data. No Haas Grotesk or copied Airtable assets                                                                   | Proposal |
| Moderate geometry and honest density | 8px default controls/cards, 12px feature cards/dialogs, pills only for compact status/category chips; comfortable spacing without hiding needed operational content                     | Proposal |
| States before decoration             | Loading, empty, error, permission, validation, conflict, and success states are designed alongside the happy path; colour is never the only signal                                      | Proposal |

This direction supersedes the raw Airtable lime/Merriweather preset as the documented proposal. The filename `src/styles/Airtable.css` is retained for compatibility; its contents are now the FLOOR Quiet Operations reference tokens.

---

## 3. Colour and contrast

**Status: Proposal.** Hex values are the proposed reference values in `src/styles/Airtable.css`, which is **not imported**.

**Reference-file limit:** `src/styles/Airtable.css` declares CSS custom properties in `:root` only. It does not include Tailwind `--color-*` theme mapping, font loading, or `.dark` overrides. Adoption requires explicit approval and an integration change outside this document's scope.

All ratios below were recalculated on 23 December 2026 from opaque sRGB hex values using the WCAG 2.x relative-luminance formula: linearise each sRGB channel at `0.04045`, compute `L = 0.2126R + 0.7152G + 0.0722B`, then `ratio = (L1 + 0.05) / (L2 + 0.05)`. Values are rounded to two decimals. These are calculations, not a browser audit or a formal WCAG conformance claim. Opacity, overlays, gradients, or non-opaque fills change contrast and must be rechecked.

Target thresholds to verify in implementation: **4.5:1** for normal text, **3:1** for large text and for UI components, focus indicators, and meaningful graphics. This target is a **Proposal**; final accessibility sign-off and any tooling are **Needs company confirmation**.

### 3.1 Core token roles

| Token                                       | Value                | Proposed role                                                                     |
| ------------------------------------------- | -------------------- | --------------------------------------------------------------------------------- |
| `--background`                              | `#FFFFFF`            | Page and content canvas                                                           |
| `--foreground`                              | `#0C0C09`            | Primary body and heading text                                                     |
| `--foreground-secondary`                    | `#41413F`            | Emphasised secondary text and labels where `--muted-foreground` needs more weight |
| `--card`, `--card-foreground`               | `#FFFFFF`, `#0C0C09` | Cards and card text                                                               |
| `--popover`, `--popover-foreground`         | `#FFFFFF`, `#0C0C09` | Menus, popovers, and dialogs                                                      |
| `--primary`                                 | `#181D26`            | Single ink primary action; strong headings where appropriate. Not lime            |
| `--primary-foreground`                      | `#FFFFFF`            | Text/icon on ink primary                                                          |
| `--secondary`, `--secondary-foreground`     | `#F4F4F0`, `#0C0C09` | Secondary surfaces and text                                                       |
| `--muted`, `--muted-foreground`             | `#F4F4F0`, `#555553` | Muted surfaces; helper, metadata, and secondary text                              |
| `--accent`, `--accent-foreground`           | `#F4F4F0`, `#0C0C09` | Hover/selection background and text                                               |
| `--destructive`, `--destructive-foreground` | `#B42318`, `#FFFFFF` | Destructive/error text and actions, and text on destructive fill                  |
| `--border`                                  | `#E8E8E3`            | Decorative hairline/divider **only**; not an essential boundary                   |
| `--control-border`                          | `#76766A`            | Inputs, secondary buttons, tabs/segmented controls, and essential boundaries      |
| `--input`                                   | `#76766A`            | Form control border (same value as `--control-border`)                            |
| `--ring`                                    | `#35530E`            | 2px focus ring with 2px offset                                                    |

### 3.2 Olive identity and sidebar roles

| Token                                             | Value                | Proposed role                                                                                                                 |
| ------------------------------------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `--brand-olive`                                   | `#5EA500`            | Optional olive accent for non-text indicators/graphics only; never normal text on white                                       |
| `--accent-olive`                                  | `#35530E`            | Dark-olive text, icon, or indicator on washes                                                                                 |
| `--lime-wash`                                     | `#EFFBD6`            | Low-emphasis highlight wash only; not a large page banner                                                                     |
| `--lime-wash-foreground`                          | `#35530E`            | Text/icon on lime wash                                                                                                        |
| `--sidebar`                                       | `#FBFBF9`            | Warm-neutral sidebar surface                                                                                                  |
| `--sidebar-foreground`                            | `#0C0C09`            | Sidebar text and icons                                                                                                        |
| `--sidebar-primary`                               | `#5EA500`            | Optional non-text accent only; **not** an active text background                                                              |
| `--sidebar-primary-foreground`                    | `#0C0C09`            | Compatibility token replacing the retired `#F7FEE7` (6.40:1 on `#5EA500` if ever paired); not the active-navigation treatment |
| `--sidebar-active`                                | `#E8F1DB`            | Active navigation wash                                                                                                        |
| `--sidebar-active-foreground`                     | `#0C0C09`            | Active navigation text                                                                                                        |
| `--sidebar-active-indicator`                      | `#35530E`            | Dark-olive left indicator (at least 2px) for the active item                                                                  |
| `--sidebar-accent`, `--sidebar-accent-foreground` | `#F4F4F0`, `#0C0C09` | Sidebar hover/quiet grouping                                                                                                  |
| `--sidebar-border`                                | `#E8E8E3`            | Decorative sidebar divider only                                                                                               |
| `--sidebar-ring`                                  | `#35530E`            | Focus ring inside the sidebar                                                                                                 |

Raw bright lime `#9AE600` is not a proposed text, icon, or button-fill token. If a future decorative use is approved, it must remain non-essential and never carry meaning alone.

### 3.3 Semantic state palette

**Status: Proposal.** Every state must pair a text label and an icon or pattern with colour; never rely on colour alone. A state badge must not imply a policy that is still **Needs company confirmation**.

| State            | Token pair           | Foreground/icon | Surface   | Recalculated contrast | Proposed use                                               |
| ---------------- | -------------------- | --------------- | --------- | --------------------- | ---------------------------------------------------------- |
| Neutral          | `--state-neutral-*`  | `#0C0C09`       | `#F4F4F0` | 17.76:1               | Default metadata, inactive items, secondary badges         |
| Info             | `--state-info-*`     | `#1D4E63`       | `#EAF4F7` | 8.09:1                | Informational notices and explanatory callouts             |
| Success          | `--state-success-*`  | `#2F5D16`       | `#EEF8E4` | 7.11:1                | Completed status, saved confirmation, healthy occupancy    |
| Warning          | `--state-warning-*`  | `#7A4B00`       | `#FFF5E6` | 6.87:1                | Expiring lease, attention needed, conflict warning         |
| Danger           | `--state-danger-*`   | `#B42318`       | `#FDECEC` | 5.76:1                | Failed validation, destructive confirmation, blocked state |
| Selected / olive | `--state-selected-*` | `#35530E`       | `#E8F1DB` | 7.53:1                | Selected row, active item, restrained olive highlight      |

### 3.4 Candidate chart tokens

**Status: Proposal — candidate only, not series-validated.** These values are drawn from the Quiet Operations palette for evaluation. Pairwise separation among the five series is not established, so use direct labels, patterns or line styles, a clear legend, and a table alternative; never rely on colour alone. Validate the final chart palette before adoption.

| Token       | Candidate value | Recalculated on white |
| ----------- | --------------- | --------------------- |
| `--chart-1` | `#35530E`       | 8.77:1                |
| `--chart-2` | `#5EA500`       | 3.06:1                |
| `--chart-3` | `#76766A`       | 4.60:1                |
| `--chart-4` | `#181D26`       | 16.90:1               |
| `--chart-5` | `#555553`       | 7.47:1                |

### 3.5 Recalculated contrast pairs

**Normal-text pairs — Proposal.** Every listed pair is at or above 4.5:1 for opaque normal text.

| Pair                   | Recalculated ratio | Proposed use                                |
| ---------------------- | ------------------ | ------------------------------------------- |
| `#0C0C09` on `#FFFFFF` | 19.59:1            | Body and heading text on canvas/cards       |
| `#0C0C09` on `#F4F4F0` | 17.76:1            | Text on muted/secondary surfaces            |
| `#0C0C09` on `#FBFBF9` | 18.90:1            | Sidebar text                                |
| `#0C0C09` on `#E8F1DB` | 16.82:1            | Active navigation text                      |
| `#0C0C09` on `#EFFBD6` | 18.13:1            | Text on lime wash                           |
| `#41413F` on `#FFFFFF` | 10.23:1            | Emphasised secondary text                   |
| `#41413F` on `#F4F4F0` | 9.28:1             | Emphasised secondary text on muted surfaces |
| `#555553` on `#FFFFFF` | 7.47:1             | Helper, metadata, and secondary text        |
| `#555553` on `#F4F4F0` | 6.78:1             | Helper/secondary text on muted surfaces     |
| `#555553` on `#FBFBF9` | 7.21:1             | Helper/secondary text in the sidebar        |
| `#FFFFFF` on `#181D26` | 16.90:1            | Text/icon on ink primary action             |
| `#181D26` on `#FFFFFF` | 16.90:1            | Ink text/icon on light surfaces             |
| `#181D26` on `#FBFBF9` | 16.31:1            | Ink text/icon in the sidebar                |
| `#35530E` on `#EFFBD6` | 8.12:1             | Text/icon on lime wash                      |
| `#35530E` on `#E8F1DB` | 7.53:1             | Selected-state text/icon                    |
| `#B42318` on `#FFFFFF` | 6.57:1             | Error/destructive text                      |
| `#FFFFFF` on `#B42318` | 6.57:1             | Text/icon on destructive fill               |
| `#B42318` on `#FDECEC` | 5.76:1             | Danger state text/icon                      |

**Non-text and UI pairs — Proposal.** The target for these roles is at least 3:1, except where explicitly marked decorative-only.

| Pair                   | Recalculated ratio | Role and restriction                                                             |
| ---------------------- | ------------------ | -------------------------------------------------------------------------------- |
| `#76766A` on `#FFFFFF` | 4.60:1             | Essential control border on white                                                |
| `#76766A` on `#F4F4F0` | 4.17:1             | Essential control border on muted surface                                        |
| `#76766A` on `#FBFBF9` | 4.44:1             | Essential control border in sidebar                                              |
| `#35530E` on `#FFFFFF` | 8.77:1             | Focus ring or dark-olive icon on white                                           |
| `#35530E` on `#F4F4F0` | 7.95:1             | Focus ring or icon on muted surface                                              |
| `#35530E` on `#FBFBF9` | 8.46:1             | Focus ring or icon in sidebar                                                    |
| `#35530E` on `#E8F1DB` | 7.53:1             | Selected indicator/icon on active wash                                           |
| `#5EA500` on `#FFFFFF` | 3.06:1             | Optional non-text indicator/graphic only; not normal text                        |
| `#9AE600` on `#FFFFFF` | 1.53:1             | **Decorative only**; never small text, icon colour on white, or default CTA fill |
| `#E8E8E3` on `#FFFFFF` | 1.23:1             | **Decorative hairline only**; never an essential boundary                        |

### 3.6 Raw Airtable values retired from the proposal

The raw Airtable hex values previously represented by `src/styles/Airtable.css` failed or were unsuitable for several operational roles. They are listed here so the reason for the revision is auditable; they are not proposed tokens.

| Raw value/pair                                      | Recalculated ratio | Reason retired or restricted                                                                   |
| --------------------------------------------------- | ------------------ | ---------------------------------------------------------------------------------------------- |
| Lime `#9AE600` on `#FFFFFF`                         | 1.53:1             | Fails text and 3:1 UI/graphic use; never text, icon on white, or default CTA fill              |
| Muted foreground `#7C7C67` on `#FFFFFF` / `#F4F4F0` | 4.25:1 / 3.86:1    | Fails normal-text threshold; replaced by `#555553`                                             |
| Ring `#ABAB9C` on `#FFFFFF`                         | 2.32:1             | Fails 3:1 focus-indicator target; replaced by `#35530E`                                        |
| Border `#E8E8E3` on `#FFFFFF`                       | 1.23:1             | Fails 3:1 essential-boundary target; now decorative hairline only, with `#76766A` for controls |
| Sidebar primary foreground `#F7FEE7` on `#5EA500`   | 2.96:1             | Fails normal text; active nav uses `#E8F1DB` wash + `#0C0C09` text + `#35530E` indicator       |
| Sidebar primary `#5EA500` on `#FFFFFF`              | 3.06:1             | Acceptable only as a non-text indicator; not an active text background                         |

### 3.7 Dark mode

**Needs company confirmation.** No `.dark` token values are proposed. The previous dark values were not revalidated for FLOOR Quiet Operations and have been removed from the reference token file. If dark mode is required, define and contrast-verify a separate palette; do not infer it by inverting the light tokens.

---

## 4. Typography

**Status: Proposal.** Geist and Geist Mono are already loaded (`src/lib/fonts.ts`), which is **Verified current state**. Using Merriweather for optional editorial accents is **Needs company confirmation**; it is not currently loaded.

| Role                          | Size / line height | Weight  | Proposed use                                                                 |
| ----------------------------- | ------------------ | ------- | ---------------------------------------------------------------------------- |
| Display                       | 36px / 44px        | 600     | Optional cover or resident greeting only; not admin page titles              |
| Page title (H1)               | 28px / 36px        | 600     | One per page                                                                 |
| Section title (H2)            | 20px / 28px        | 600     | Group headings, drawers, and cards                                           |
| Card title (H3)               | 16px / 24px        | 600     | Compact headers; avoid redundant titles                                      |
| Body                          | 16px / 24px        | 400     | Descriptions, forms, and long copy                                           |
| Body strong / key value       | 16px / 24px        | 600     | Emphasis without a size jump                                                 |
| Control, table, label, helper | 14px / 20px        | 400–500 | Minimum UI text size for controls, tables, labels, helper text, and metadata |
| Metric value                  | 28px / 32px        | 600     | KPI numbers only; use `font-variant-numeric: tabular-nums`                   |
| Overline/eyebrow, if needed   | 14px / 20px        | 500     | Sentence case; no text below 14px                                            |

**Rules — Proposal:**

- Use **Geist** for operational UI and headings. Use **Geist Mono** for ticket IDs, unit/bed codes, masked IDs, and audit timestamps/technical codes. Do not use a serif face for dense admin tables, forms, or controls.
- Merriweather may be used **only** for optional cover/resident-greeting display text after approval and rendering verification. It is not loaded today, so do not rely on it in this proposal.
- Keep sans weights to 400, 500, and 600. Do not add Haas Grotesk or copy Airtable typography assets.
- Body size is **16px**; **14px is the minimum** for controls, tables, metadata, and helper text. Support text zoom/reflow and avoid text baked into images.
- Prefer sentence case for headings and labels; avoid long uppercase strings. Keep readable text around 60–72 characters per line.
- Use tabular numerals for tables, counts, and metrics.
- For Indonesian UI, use clear labels and short helper text. Dates use the Indonesian format such as `16 Des 2026`, timestamps use 24-hour time, and masked identifiers are shown where the data is sensitive; exceptions are **Needs company confirmation**.

---

## 5. Spacing, layout, shape, and depth

### 5.1 Spacing and layout

**Status: Proposal.**

| Rule                         | Proposed value                                                                                           |
| ---------------------------- | -------------------------------------------------------------------------------------------------------- |
| Base unit and rhythm         | 4px base; rhythm mostly 8px                                                                              |
| Spacing scale                | 4, 8, 12, 16, 24, 32, 48, 64px                                                                           |
| Page padding                 | 16px mobile, 24px tablet, 32px desktop                                                                   |
| Maximum layout/content width | 1440px; forms max 720px; readable text max ~72ch                                                         |
| Section gap                  | 24–32px desktop, 16–24px mobile                                                                          |
| Card gap and padding         | 16–24px gap; 16–20px padding; one bordered surface level at a time                                       |
| Sidebar and topbar           | 240–264px desktop sidebar; 56–64px topbar                                                                |
| Dense table rows             | 44–48px comfortable rows; no interactive row height below 40px                                           |
| Grouping                     | Use whitespace and headings before lines or extra cards; avoid nested cards and stacked KPI/action bands |

### 5.2 Radii

**Status: Proposal.** These are proposed radius tokens; the reference file does not activate them.

| Token           | Value            | Proposed use                                                                                     |
| --------------- | ---------------- | ------------------------------------------------------------------------------------------------ |
| `--radius-xs`   | `0.25rem` (4px)  | Compact badges/tags and small chips where a pill is too loud                                     |
| `--radius-sm`   | `0.375rem` (6px) | Small controls and compact secondary elements                                                    |
| `--radius-md`   | `0.5rem` (8px)   | Default controls, inputs, and cards                                                              |
| `--radius-lg`   | `0.75rem` (12px) | Dialogs and feature cards                                                                        |
| `--radius`      | `0.5rem` (8px)   | Base shadcn radius for the proposed system                                                       |
| `--radius-pill` | `999px`          | Compact status/category badges and chips only; no oversized pills for cards, tabs, or major CTAs |

Use one consistent radius family per component. Do not mix arbitrary values or turn large surfaces into pills.

### 5.3 Borders, elevation, focus, and icons

**Status: Proposal.**

- **Borders:** `#E8E8E3` is a decorative hairline only. Use `#76766A` (`--control-border`) wherever a border is essential to identify an input, secondary button, segment, or state. Avoid double borders and nested card outlines.
- **Elevation:** keep the interface mostly flat; use a subtle shadow only for floating layers such as dialogs, popovers, and toasts. Do not stack card shadows or use glassmorphism.
- **Focus:** show a visible `--ring` (`#35530E`) outline of 2px with 2px offset on every keyboard-focusable element. Do not remove focus outlines; if a dark surface is introduced later, re-verify the focus colour.
- **Icons:** use the existing Lucide set. Default to 16px inline/status icons and 20px navigation/header icons, with a 1.75–2px stroke that matches the type weight. Decorative icons are `aria-hidden`; icon-only buttons need an accessible name and tooltip. Status icons always appear with a text label.
- **Selection/active state:** active navigation uses the `--sidebar-active` wash plus `--sidebar-active-foreground` text and a dark-olive left indicator. Active rows use a wash plus a 2px olive/ink indicator. Do not rely on colour alone.

---

## 6. Components and shared states

**Status: Proposal.** Continue using the existing shadcn/Radix primitives and installed dependencies; no new dependency is proposed by this document.

### 6.1 Component rules

| Component                | Proposed rule                                                                                                                                                                                                                     |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Button                   | One primary ink action per region. Use outline/ghost for secondary actions and destructive styling only for destructive actions. Never use lime as the default button fill. Icon-only buttons need an accessible label.           |
| Primary action           | `#181D26` fill with `#FFFFFF` text. Do not place multiple competing primary actions in the same region.                                                                                                                           |
| Input                    | Visible label above, hint below, and error message replacing the hint. Never use a placeholder as the only label. Use `--control-border` and preserve entered values on failure.                                                  |
| Select                   | Use the existing accessible combobox/select primitive; make long lists searchable; define empty and loading states; do not build a click-only custom dropdown.                                                                    |
| Checkbox/radio/switch    | Use native or Radix accessibility semantics; label text is always visible for settings; destructive or permission-changing switches need explanatory text.                                                                        |
| Table                    | Use 14px/20px text minimum and comfortable 44–48px rows. Sticky headers for long tables, right-aligned tabular numbers, row actions at the end, and a list/card fallback on small screens.                                        |
| Card                     | One idea per card; one bordered surface level; avoid card grids inside cards. Use 8px default radius and 12px for feature/dialog-level surfaces.                                                                                  |
| Tabs                     | Tabs represent views of the same object, not unrelated pages. Keep labels short and preserve state where practical.                                                                                                               |
| Dialog/sheet             | Include a clear title and description; trap focus, close on Escape, and return focus to the trigger. Destructive confirmations name the exact object and consequence. High-impact actions require typed confirmation or a reason. |
| Badge/chip               | Always text + optional icon; pill only for compact status/category labels; never communicate state by colour alone.                                                                                                               |
| Toast                    | For success or failure confirmations, not as a substitute for inline validation or permission errors. Failure messages include enough context or a reference ID to find help.                                                     |
| Empty state              | Explain what is missing and show one clear next action. Distinguish first-use emptiness from filtered no-results and show a reset when filters are active.                                                                        |
| Skeleton/loading         | Preserve the final layout; do not show fake metrics or indefinite spinners. Avoid flashing skeletons for very fast responses.                                                                                                     |
| Pagination               | Show the current range and total; preserve filters and page size; keep the control type consistent across list views.                                                                                                             |
| Forms and validation     | Validate on blur/submit, attach errors to fields, focus the first error, and never clear values after a failed submit. Conflict review is a human decision, not auto-overwrite.                                                   |
| Floor plan (if approved) | Provide a keyboard-accessible bed list/table equivalent; zoom/pan only if needed; keep labels readable; drag-and-drop is optional and never the only path.                                                                        |

### 6.2 Shared state patterns

| State                  | Required behaviour — Proposal                                                                                                                               |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Loading                | Layout-preserving skeleton or status; navigation and filters remain understandable; no invented numbers.                                                    |
| Empty (first use)      | Explain the purpose of the area and show a single appropriate next step.                                                                                    |
| Empty (filtered)       | State that no records match; show active filters and a reset action.                                                                                        |
| Error                  | Plain-language summary, retry where safe, and a reference ID for support; keep existing input.                                                              |
| Permission denied      | Explain what is restricted and the appropriate route/role without leaking sensitive data. Disabled actions state their reason when unclear.                 |
| Validation             | Specific field message; summary for long forms; icon plus text, not red alone.                                                                              |
| Conflict               | Show current record versus submitted change; offer accept/reject/defer or reload; never overwrite silently; record decision and reason where audit applies. |
| Success                | Name the affected object and effect; confirm saved, created, moved, or cancelled; reference ID where useful.                                                |
| Proposal / unconfirmed | Label items that are proposals or unconfirmed. Do not invent policies, owners, endpoints, costs, dates, or SLAs to fill the UI.                             |

### 6.3 Motion

**Status: Proposal.**

- Use 120–180ms ease-out transitions for menus, drawers, dialogs, and toasts only.
- No decorative or looping motion in operational tables or dashboards.
- Respect `prefers-reduced-motion`; never block a task on an animation.
- Loading and status transitions must remain understandable without motion.

---

## 7. Responsive behaviour

**Status: Proposal.** The existing app is not being changed by this document, and no prototype responsive frames were created or edited here.

| Width                     | Proposed behaviour                                                                                                                                                                                              |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mobile: 360–767px         | Single column; off-canvas navigation; cards or list rows instead of dense tables; single-column forms; touch targets at least 44×44px; actions wrap without shrinking text.                                     |
| Tablet: 768–1279px        | Content-first layout with collapsible navigation; tables may become compact lists or keep a horizontal scroll region; detail panes become sheets/drawers when needed; keep at least 24px page padding.          |
| Desktop: 1280px and above | Max content width 1440px; persistent sidebar where appropriate; optional right-hand detail pane; do not design only for 1440px fixed screens.                                                                   |
| All widths                | No page-level horizontal scroll; wide tables own their scroll region with a visible affordance; paginate or virtualise large sets; never truncate essential labels, dates, or actions; preserve keyboard order. |

Required prototype responsive specimens in the Stage 2 plan remain a **Proposal**; they were not produced in this documentation task.

---

## 8. Accessibility constraints and verification limit

**Status: Proposal.** Target: **WCAG 2.2 AA** for the product UI, subject to company sign-off. This document does not claim formal WCAG compliance.

- **Contrast:** meet 4.5:1 for normal text, 3:1 for large text, and 3:1 for UI components, focus indicators, and meaningful graphics. Use the recalculated pairs above; never lower opacity on text or essential borders without rechecking.
- **Type and zoom:** body 16px; controls/tables/metadata at least 14px; support 200% zoom and reflow at 320px CSS width without loss of content or function; avoid clipping and fixed-height text containers.
- **Keyboard:** every interactive control is keyboard reachable in a logical order, with a visible 2px `#35530E` focus ring and 2px offset. Modal focus is trapped and returned on close; Escape closes dismissible layers.
- **Semantics:** prefer native elements and the semantics supplied by Radix/shadcn. Every form control has a persistent visible label; errors are programmatically associated; dynamic status messages use appropriate live-region behaviour without over-announcing.
- **Touch and pointer:** touch targets at least 44×44px on touch layouts; dense desktop controls retain a comfortable hit area. Never require hover or drag alone.
- **Forms:** visible labels, clear error text with icon, error summary for long forms, preserve values, and explain disabled actions.
- **Status and meaning:** use text + icon/pattern + colour. Never use colour or lime alone to communicate occupancy, warning, or state.
- **Data visualisation:** every chart has a title/summary, direct labels or legend, and a table alternative where practical; never rely on a red/green or olive-only distinction.
- **Motion:** respect `prefers-reduced-motion`; no flashing or purely decorative motion in operational workflows.
- **Verification limit:** the ratios in this document are calculations from hex values. No browser accessibility audit, screen-reader test, keyboard walkthrough, or user test is recorded for this proposal. Complete those checks before making any conformance or release claim.

---

## 9. Content and language

**Status: Proposal.**

- The UI language is Indonesian by default; keep copy short, specific, and in sentence case. Use the repository glossary for domain terms rather than inventing synonyms.
- Mark unconfirmed information as “Perlu konfirmasi” or equivalent explicit text; never invent company policy, costs, SLAs, dates, vendors, endpoints, or owners to fill a screen.
- Use clear dates, 24-hour times, and tabular numbers. Mask sensitive identifiers where the data is sensitive; access to full identifiers must follow the approved role model, not the presence of `profiles.role` alone.
- Use fictional, clearly non-production sample data in future prototypes and demos; do not expose real personal or credential data.
- Do not promise features as shipped when they are proposals. Use status labels consistently with this document.

---

## 10. Brand separation and source files

**Verified current state:** the active runtime styles remain `src/styles/globals.css` and `src/styles/theme.css`. `src/styles/Airtable.css` is not imported.

| File or document                                                                                            | Role                                                                                    | Status                                                      |
| ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `src/styles/globals.css`, `src/styles/theme.css`                                                            | Active runtime styles (blue base theme, `--radius: 0.65rem`)                            | Verified current state; not changed by this document        |
| `src/styles/Airtable.css`                                                                                   | Non-imported FLOOR Quiet Operations proposal/reference tokens; legacy filename retained | Proposal; not active                                        |
| `docs/context/11-design-system.md`                                                                          | Canonical design-system context and proposal                                            | This document                                               |
| `docs/DESIGN_SYSTEM.md`                                                                                     | Superseded stub pointing to this document                                               | Superseded                                                  |
| `DESIGN.md` (repository root)                                                                               | Untracked Airtable marketing-site extraction used for design-direction inspiration only | Not FLOOR design system; do not copy assets or Haas Grotesk |
| `docs/reports/analysis/10-floor-prototype-design-audit.md`, `docs/plan/10-floor-prototype-redesign-plan.md` | Stage 1 audit and Stage 2 plan behind this proposal                                     | Historical/supporting inputs; not production evidence       |

- **GSK separation:** do not copy GSK branding, colours, assets, or layouts.
- **Airtable inspiration only:** do not copy Airtable logos, copy, components, or Haas Grotesk. The only reused ideas are general design principles (white canvas, ink action, generous spacing) applied to FLOOR.
- **Prior Airtable preset:** <https://www.shadcn.io/design/airtable> (accessed 16 December 2026 as a historical reference) is not the direction documented here. The lime/Merriweather preset has been superseded for proposal purposes.
- **Product naming:** FLOOR is the configured app name (`src/config/index.ts`); the final product name (**Floor**, **FLOOR**, or **DormFlow**) is **Needs company confirmation**.

---

## 11. Open decisions (Needs company confirmation)

1. Final approval of **FLOOR Quiet Operations** for production UI, and any mandatory company brand guidelines that override it.
2. Final product name and external brand usage.
3. Whether dark mode is required at launch; if so, a separate dark token palette and contrast verification.
4. Whether optional Merriweather editorial accents (cover/resident greeting only) are approved; if approved, load and verify the font without regressing performance or readability.
5. Final chart-series palette: validate separability, patterns, labels, and table alternatives for the candidate tokens.
6. Accessibility sign-off: target conformance scope, testing tools, assistive-technology coverage, and owner for review.
7. Whether a component gallery, visual-regression setup, or design-owner review process is required before adoption.

---

## 12. Related references

- [Technical decisions](05-tech-decisions.md) — stack, ORM, and repository constraints.
- [Product context](00-product-context.md), [PRD](01-prd.md), and [Roles and permissions](02-roles-permissions.md) — product and role context; proposals are not approval.
- [Feature context](../proposal/03-fitur.md) and [Confirmation questions](../proposal/08-pertanyaan-konfirmasi.md) — Indonesian proposal context and open company decisions.
- [Stage 1 prototype design audit](../reports/analysis/10-floor-prototype-design-audit.md) and [Stage 2 redesign plan](../plan/10-floor-prototype-redesign-plan.md) — supporting audit and plan.
- `src/styles/Airtable.css` — non-imported proposal/reference token file.
- `src/styles/globals.css` and `src/styles/theme.css` — active runtime styles; do not import the proposal file without approval.
