# Design System

**Status:** the current tokens are verified; the Kodama Grove direction is a proposal.
**Last verified:** 16 December 2026.

> **Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**
>
> This document describes implementation tokens, not brand approval. Do not copy GSK branding, colors, or assets.

---

## 1. Current state (verified)

- `src/styles/globals.css` defines the active palette: a blue primary (`oklch(0.623 0.214 259.815)`), neutral surfaces, and `--radius: 0.65rem`.
- `src/app/layout.tsx` loads `globals.css` and `theme.css`; `src/lib/fonts.ts` loads Geist, Geist Mono, Inter, Nunito, Mulish, Instrument Sans, Noto Sans Mono, and Delius Swash Caps.
- `src/styles/Kodama-Grove.css` exists but is **not imported** by `globals.css` or the root layout. Its values therefore do not affect the running app.
- The app uses shadcn/Radix primitives, Tailwind CSS `4.3.5`, TanStack Table, Recharts, and dnd-kit.
- There is no documented component library page, no visual regression test, and no formal accessibility audit in the repository.

**Consequence:** the proposal below is a target direction. Do not describe it as the current look.

---

## 2. Proposed direction: Kodama Grove (Lime on Olive)

Kodama Grove is a warm, quiet, nature-derived shadcn preset: lime accent on olive-neutral surfaces, Merriweather serif for body and headings, the soft Luma style, small radii (`0.45rem`), and Lucide icons. Source: <https://www.shadcn.io/theme/kodama-grove> (accessed 16 December 2026; the page title describes it as "a Lime and Olive shadcn Theme in Merriweather"). It suits an operational tool that should feel calm rather than corporate.

**Why it fits:** the product deals with physical places, routines, and care. A soft neutral base with one high-salience accent keeps attention on primary actions and occupancy states.

**Tradeoff:** lime is loud. Limit it to primary actions, selected states, and key figures. Never use it for large backgrounds or body text.

**Needs company confirmation:** whether a non-corporate visual direction is acceptable, and whether the company has a brand guideline that overrides it.

---

## 3. Color tokens

Source of truth: `src/styles/Kodama-Grove.css`. Values are OKLCH and match the shadcn.io preset (accessed 16 December 2026).

**Verified implementation caveat:** unlike `src/styles/globals.css`, the Kodama Grove file declares only the CSS variables and an `@theme inline` block for fonts. It has no `--color-*` token mapping for Tailwind CSS v4 and does not load the fonts. Adopting it requires adding that mapping and loading Merriweather.

### 3.1 Light

| Token | Value | Proposed use |
| --- | --- | --- |
| `--background` | `oklch(1 0 0)` | Page background |
| `--foreground` | `oklch(0.153 0.006 107.1)` | Body text |
| `--card` | `oklch(1 0 0)` | Cards, panels |
| `--card-foreground` | `oklch(0.153 0.006 107.1)` | Card text |
| `--popover` | `oklch(1 0 0)` | Menus, popovers |
| `--popover-foreground` | `oklch(0.153 0.006 107.1)` | Popover text |
| `--primary` | `oklch(0.841 0.238 128.85)` | Primary action, selection |
| `--primary-foreground` | `oklch(0.405 0.101 131.063)` | Text on primary |
| `--secondary` | `oklch(0.967 0.001 286.375)` | Secondary surface |
| `--secondary-foreground` | `oklch(0.21 0.006 285.885)` | Text on secondary |
| `--muted` | `oklch(0.966 0.005 106.5)` | Muted surface |
| `--muted-foreground` | `oklch(0.58 0.031 107.3)` | Secondary text |
| `--accent` | `oklch(0.966 0.005 106.5)` | Hover, subtle highlight |
| `--accent-foreground` | `oklch(0.228 0.013 107.4)` | Text on accent |
| `--destructive` | `oklch(0.577 0.245 27.325)` | Errors, destructive actions |
| `--border` | `oklch(0.93 0.007 106.5)` | Dividers, card borders |
| `--input` | `oklch(0.93 0.007 106.5)` | Input borders |
| `--ring` | `oklch(0.737 0.021 106.9)` | Focus ring |
| `--chart-1` | `oklch(0.88 0.011 106.6)` | Charts, series 1 |
| `--chart-2` | `oklch(0.58 0.031 107.3)` | Charts, series 2 |
| `--chart-3` | `oklch(0.466 0.025 107.3)` | Charts, series 3 |
| `--chart-4` | `oklch(0.394 0.023 107.4)` | Charts, series 4 |
| `--chart-5` | `oklch(0.286 0.016 107.4)` | Charts, series 5 |
| `--sidebar` | `oklch(0.988 0.003 106.5)` | Sidebar surface |
| `--sidebar-foreground` | `oklch(0.153 0.006 107.1)` | Sidebar text |
| `--sidebar-primary` | `oklch(0.648 0.2 131.684)` | Active sidebar item |
| `--sidebar-primary-foreground` | `oklch(0.986 0.031 120.757)` | Text on active sidebar item |
| `--sidebar-accent` | `oklch(0.966 0.005 106.5)` | Sidebar hover |
| `--sidebar-accent-foreground` | `oklch(0.228 0.013 107.4)` | Sidebar hover text |
| `--sidebar-border` | `oklch(0.93 0.007 106.5)` | Sidebar divider |
| `--sidebar-ring` | `oklch(0.737 0.021 106.9)` | Sidebar focus ring |

### 3.2 Dark

| Token | Value |
| --- | --- |
| `--background` | `oklch(0.153 0.006 107.1)` |
| `--foreground` | `oklch(0.988 0.003 106.5)` |
| `--card` | `oklch(0.228 0.013 107.4)` |
| `--card-foreground` | `oklch(0.988 0.003 106.5)` |
| `--popover` | `oklch(0.228 0.013 107.4)` |
| `--popover-foreground` | `oklch(0.988 0.003 106.5)` |
| `--primary` | `oklch(0.768 0.233 130.85)` |
| `--primary-foreground` | `oklch(0.405 0.101 131.063)` |
| `--secondary` | `oklch(0.274 0.006 286.033)` |
| `--secondary-foreground` | `oklch(0.985 0 0)` |
| `--muted` | `oklch(0.286 0.016 107.4)` |
| `--muted-foreground` | `oklch(0.737 0.021 106.9)` |
| `--accent` | `oklch(0.286 0.016 107.4)` |
| `--accent-foreground` | `oklch(0.988 0.003 106.5)` |
| `--destructive` | `oklch(0.704 0.191 22.216)` |
| `--border` | `oklch(1 0 0 / 10%)` |
| `--input` | `oklch(1 0 0 / 15%)` |
| `--ring` | `oklch(0.58 0.031 107.3)` |
| `--chart-1` … `--chart-5` | Same as light |
| `--sidebar` | `oklch(0.228 0.013 107.4)` |
| `--sidebar-foreground` | `oklch(0.988 0.003 106.5)` |
| `--sidebar-primary` | `oklch(0.768 0.233 130.85)` |
| `--sidebar-primary-foreground` | `oklch(0.274 0.072 132.109)` |
| `--sidebar-accent` | `oklch(0.286 0.016 107.4)` |
| `--sidebar-accent-foreground` | `oklch(0.988 0.003 106.5)` |
| `--sidebar-border` | `oklch(1 0 0 / 10%)` |
| `--sidebar-ring` | `oklch(0.58 0.031 107.3)` |

### 3.3 Status colors

**Verified:** Kodama Grove defines no `success`, `warning`, or `info` tokens. Do not invent them silently.

**Proposal:** use neutral badges with explicit text and an icon for status. If semantic tokens are later needed, add them through a reviewed design change, define light and dark values, and verify contrast. Never rely on color alone.

| State | Suggested treatment |
| --- | --- |
| Available | Neutral badge + “Available” text |
| Full | Strong neutral badge + “Full” text |
| Maintenance | Muted badge + wrench icon + text |
| Overdue | `--destructive` text/border + text |
| Completed | Muted badge + check icon + text |

---

## 4. Typography

| Role | Proposal |
| --- | --- |
| Heading | Merriweather Variable (`--font-heading`) |
| Body | Merriweather Variable (`--font-serif`) |
| UI labels | Merriweather Variable at smaller sizes; keep weights limited |
| Monospace | A system or Geist Mono fallback for codes and IDs |

`Kodama-Grove.css` declares:

```css
--font-serif: 'Merriweather Variable', serif;
--font-heading: var(--font-serif);
```

**Gap:** Merriweather is not currently loaded by `src/lib/fonts.ts`. Add it through `next/font` only when the theme is adopted.

**Rules:**

- Use no more than three weights (regular, semibold, bold).
- Keep body text at `16px` minimum; table text may be `14px` only if contrast and spacing are adequate.
- Avoid long paragraphs in all-serif small sizes; use comfortable line height.
- Numbers in tables use tabular figures where supported.
- Do not use serif for dense numeric grids if it hurts scanning; test with real data.

---

## 5. Shape, spacing, and elevation

`--radius: 0.45rem` is defined in `src/styles/Kodama-Grove.css`. The `--radius-sm/md/lg/xl` utilities below are derived in `src/styles/globals.css`.

| Token | Value | Use |
| --- | --- | --- |
| `--radius` | `0.45rem` | Base radius |
| `--radius-sm` | `calc(var(--radius) - 4px)` | Inputs, small chips |
| `--radius-md` | `calc(var(--radius) - 2px)` | Buttons, badges |
| `--radius-lg` | `var(--radius)` | Cards, dialogs |
| `--radius-xl` | `calc(var(--radius) + 4px)` | Large panels |

Rules:

- Prefer borders and spacing over shadows.
- Use one elevation level for dialogs and popovers; avoid stacked shadows.
- Keep the 4/8px spacing rhythm; dense tables may use 4px increments.
- Page padding: 16px mobile, 24–32px desktop.
- Maximum content width for forms: ~720px; tables may use the full width.

---

## 6. Components

Use shadcn/ui primitives with the Luma style and Lucide icons.

| Component | Convention |
| --- | --- |
| Button | Primary for the single main action; outline for secondary; ghost for row actions; destructive only with confirmation |
| Input | Label above, hint below, error text replaces hint; never placeholder-only |
| Select | Searchable when more than ~10 options; show empty state |
| Table | Sticky header for long lists; row actions at the end; numeric columns right-aligned |
| Card | One idea per card; avoid nested cards |
| Dialog | Title, description, clear primary/cancel; destructive confirmations name the object |
| Toast | Success and failure only; include a reference id for failures |
| Badge | Text + optional icon; no color-only meaning |
| Tabs | Use for views of the same object, not for unrelated pages |
| Empty state | Explain what is missing and the next action; no decorative illustration required |
| Skeleton | Match the final layout; do not flash for very fast requests |
| Pagination | Show total and range; preserve filters |

**Forms:** validate on blur and submit; keep server errors attached to fields; never clear a form on failure.

**Destructive actions:** require confirmation and, for high-impact changes, typed confirmation or a reason. Assignment moves require confirmation because they affect a resident.

**Floor plan:** SVG with zoom/pan, keyboard-accessible bed list as an equivalent path, and text labels for status. Drag-and-drop is an enhancement, never the only way.

---

## 7. Layout

- Desktop: persistent sidebar, page header, content, optional detail drawer.
- Tablet: collapsible sidebar.
- Mobile: sheet navigation; tables become stacked cards or horizontally scroll with a clear affordance.
- Keep filters in the URL so views are shareable.
- Do not hide primary actions behind hover-only menus.

---

## 8. Motion

- Use motion for state change, not decoration.
- Duration: 120–200ms for small transitions; 200–300ms for dialogs and drawers.
- Respect `prefers-reduced-motion`; disable non-essential movement.
- Avoid animating large tables or charts on every data refresh.
- No parallax, autoplay video, or ambient animation in operational screens.

---

## 9. Accessibility

Target: WCAG 2.2 AA.

- Every input has a visible label and programmatic name.
- Focus is always visible; never remove the focus ring without a replacement.
- Keyboard reaches every action, including drag-and-drop alternatives.
- Dialogs trap focus and restore it on close.
- Errors are announced and linked to fields.
- Status is not conveyed by color alone.
- Contrast is verified with a tool for both themes; do not assume OKLCH values pass.
- Tables have headers and captions where useful.
- Charts have a text summary or data table alternative.
- Touch targets are at least 24×24 CSS px, preferably 44×44.

**Verified:** no formal accessibility audit exists. **Proposal:** add one before pilot acceptance.

---

## 10. Content and language

- UI language: Indonesian, concise and consistent with the domain glossary.
- Use “unit”, “kamar tidur”, “tempat tidur”, “penghuni” in new UI copy; keep “mess”/“room” only for legacy labels.
- Dates: `16 Des 2026` in UI; store ISO dates.
- Times: Asia/Jakarta, 24-hour format.
- Errors: say what happened and what to do next; no blame, no stack traces.
- Avoid English technical jargon in resident-facing text.

---

## 11. Brand separation

- Do not copy GSK colors, logos, typography, imagery, or layout.
- Kodama Grove is an open shadcn theme; the company may still require its own mark.
- If company branding is mandatory, keep the token structure and replace values after approval.
- Do not use GSK assets even as placeholders in demos.

---

## 12. Open questions

1. Is Kodama Grove approved as the visual direction?
2. Does the company have a mandatory brand guideline?
3. Is Merriweather acceptable for dense operational tables?
4. Are dark-mode screens required at go-live?
5. Who owns design review and visual QA?
6. Is a component gallery or Storybook required?
7. What contrast tool and threshold are accepted?
8. Are custom illustrations or photography required?

---

## 13. Links

- Technology decisions: [05-tech-decisions.md](05-tech-decisions.md)
- Product context: [00-product-context.md](00-product-context.md)
- Requirements: [01-prd.md](01-prd.md)
- Business view: [03-fitur.md](../proposal/03-fitur.md)
- Theme source: <https://www.shadcn.io/theme/kodama-grove> (accessed 16 December 2026)
- Local token file: `src/styles/Kodama-Grove.css`
