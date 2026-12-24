# FLOOR — Mess Management: Prototype QA Report

**Date:** 21 December 2026
**Status:** **Proposal** prototype QA — the prototype is not approved product scope, policy, or an implementation commitment.
**Plan:** [`docs/plan/09-floor-prototype-screen-plan.md`](../../plan/09-floor-prototype-screen-plan.md)
**Prerequisite audit:** [`docs/reports/analysis/09-floor-prototype-readiness-audit.md`](../analysis/09-floor-prototype-readiness-audit.md)

> Labels used in this report: **Verified** = directly observed in the Pen document, tool responses, or repository on 21 December 2026; **Proposal** = prototype/design recommendation; **Needs company confirmation** = open company decision; **Blocked / unverified** = could not be proven with the available tools.

---

## 1. Verdict

**Verified**

- The new Pen document exists, is saved, and is open in Pen as the most recently focused document.
- Document structure matches the plan inventory: **9 pages, 34 top-level frames, 37 variables**.
- All **34 frames** were exported to PNG outside the repository and visually inspected. No text or control clipping, overlap, or collapsed-size layout problems remain in the final frames; the only reported clipping is on four intentional decorative circles.
- Every documented role, primary workflow, and required state is represented by at least one screen or annotated state panel.
- No application source, database, dependency, or unrelated configuration was changed. `sawit.pen` is untouched. The pre-existing `M TASK_FOR_AI_AGENT.md` change was preserved.

**Proposal**

- The prototype demonstrates a light-mode Airtable direction with Indonesian copy, desktop-oriented screens, one resident mobile frame, and explicit “Prototipe · Proposal” and “Perlu konfirmasi” markers.

**Blocked / unverified**

- Click-through playback cannot be built or tested because the `.pen` schema exposes no frame-to-frame navigation links.
- The document is local-only; no cloud project link was created or verified.
- Exact installed-font availability for Merriweather and JetBrains Mono in Pen is unverified, and the type scale is denser than the plan target (see Section 8).
- No formal accessibility certification, screen-reader test, or browser/runtime test was performed.

---

## 2. Artifacts and environment

### 2.1 Pen document (Verified)

| Item                   | Evidence                                                                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Requested project name | `FLOOR — Mess Management` (Needs company confirmation as final product name; FLOOR is the working label)                      |
| Actual Pen file name   | `floor-mess-management.pen` — normalized to kebab-case by `open_document`                                                     |
| Actual local path      | `C:/Users/Ahmad Yusuf Ar rafi/.pencil/documents/b43b7904-e729-4940-b40e-dffb19095649/floor-mess-management.pen`               |
| Document URI in Pen    | `file:///C:/Users/Ahmad%20Yusuf%20Ar%20rafi/.pencil/documents/b43b7904-e729-4940-b40e-dffb19095649/floor-mess-management.pen` |
| Saved file size        | 3,765,587 bytes                                                                                                               |
| Saved at               | 2026-12-21 09:59:05 +07:00 (final save)                                                                                       |
| Cloud link             | **Blocked:** local document only; no cloud project/link was created or verified                                               |
| `sawit.pen`            | Untouched — verified 5,044,453 bytes, modified 2026-12-10 10:52:38 +07:00                                                     |
| Other open document    | `pencil-shadcn.pen` remained open and was not used or modified                                                                |

**Needs company confirmation:** final product name, whether a cloud Pen project is required, and whether the kebab-case local filename is acceptable.

### 2.2 Tooling (Verified)

- **Pen desktop:** running; auto-updated to `2.0.5` during the work.
- **Native `tools.pencil` connector:** restored after relaunch and verified at the end; `get_app_state` returned the open documents with `floor-mess-management.pen` first/most recently focused.
- **`pen` CLI:** `0.3.22` installed and active; update `0.3.25` available but not installed.
- **No paid AI generation:** no `pen` CLI `--out --prompt --agent` generation was used.
- **No global config changes:** no OpenCode or MCP configuration was edited; no backup was required.
- **Connector lapse handled:** the native connector became unavailable once after a Pen relaunch. Work continued through the official Pen MCP server binary over stdio (`pencil-mcp.js` bridge in the temp QA directory) and the native connector was restored afterward with no config edit.
- **Pen log note:** `Pen/logs/main.1.log` recorded `Uninstalled MCP server for openCodeCLI` during launch; this did not match the untouched OpenCode configuration, and the native connector responded normally after relaunch. Recorded here as an unexplained Pen-side event, not as a config change.

### 2.3 Repository files (Verified)

| Path                                                          | Role                                                       |
| ------------------------------------------------------------- | ---------------------------------------------------------- |
| `docs/reports/analysis/09-floor-prototype-readiness-audit.md` | Stage 1 evidence and tool audit (new, untracked)           |
| `docs/plan/09-floor-prototype-screen-plan.md`                 | Stage 2 canonical screen/flow plan (new, untracked)        |
| `docs/reports/testing/04-floor-prototype-qa-report.md`        | This QA report (new, untracked)                            |
| `TASK_FOR_AI_AGENT.md`                                        | Pre-existing uncommitted modification, preserved untouched |
| Pen document                                                  | Outside the repository at the path in Section 2.1          |

No `src/`, schema, migration, dependency, lockfile, config, or existing Pen document was changed.

---

## 3. Structure verification (Verified)

**Final fresh MCP read after the last save:** `PAGES=9 FRAMES=34 VARIABLES=37 ACTIVE=07 · Tata Kelola`.

| Page (id)                              | Frames | Frames with final id and size                                                                                                                                                                                                                                                                                                                                       |
| -------------------------------------- | -----: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `00 · Sampul & Peta` (`page`)          |      2 | `P00 · Sampul Prototipe` (`JN4By`, 1440×1024); `P01 · Peta Prototipe & Peran` (`qsm94`, 1440×1240)                                                                                                                                                                                                                                                                  |
| `01 · Akses` (`ROe80`)                 |      3 | `S01 · Masuk` (`WG0Xu`, 1440×900); `S01.1 · Masuk — galat, validasi & memuat` (`Lm91K`, 960×420); `S02 · Akses ditolak` (`kjLWO`, 1440×900)                                                                                                                                                                                                                         |
| `02 · Dasbor` (`yObke`)                |      3 | `S03 · Dasbor Admin` (`Whk9E`, 1440×900); `S04 · Beranda penghuni` (`T1yHOX`, 1440×900); `S04m · Beranda penghuni (ponsel)` (`IR4sC`, 390×844)                                                                                                                                                                                                                      |
| `03 · Unit & Denah` (`CtxJx`)          |      4 | `S05 · Unit & kapasitas` (`sKAfI`, 1440×900); `S06 · Detail unit` (`fQC3j`, 1440×900); `S07 · Denah interaktif` (`XqsGQ`, 1440×900); `S07b · Denah — tampilan daftar` (`B5Smim`, 1440×900)                                                                                                                                                                          |
| `04 · Penghuni & Penempatan` (`Gtbgd`) |      7 | `S08 · Penghuni` (`ug9mV`, 1440×900); `S09 · Detail penghuni` (`mrQKs`, 1440×900); `S10 · Penempatan baru` (`UHIJj`, 1440×900); `S10.1 · Penempatan baru — konflik & alternatif` (`p80tU`, 980×350); `S11 · Pindah kamar` (`uiyXg`, 1440×900); `S12 · Rencana keluar & perpanjangan` (`K3Z6IH`, 1440×900); `S12.1 · Rencana keluar — konfirmasi` (`R9hjn`, 980×399) |
| `05 · Operasional` (`gja72`)           |      6 | `S13 · Kamar & fasilitas` (`D6iuv`, 1440×900); `S14 · Jadwal tugas` (`lDSwZ`, 1440×900); `S15 · Pemeliharaan` (`aQqU5`, 1440×900); `S16 · Detail tiket` (`T2gKsI`, 1440×900); `S17 · Lapor masalah` (`Kdpre`, 1440×900); `S17.1 · Lapor masalah — laporan terkirim` (`sc6uE`, 980×410)                                                                              |
| `06 · Data & Laporan` (`h39PDT`)       |      4 | `S18 · Impor penghuni` (`KxLTn`, 1440×900); `S18.1 · Impor penghuni — impor selesai` (`u192b`, 980×400); `S19 · Laporan hunian` (`vFzq7`, 1440×900); `S20 · Log audit` (`OjFmQ`, 1440×900)                                                                                                                                                                          |
| `07 · Tata Kelola` (`bKzZa`)           |      4 | `S21 · Notifikasi` (`SczGC`, 1440×900); `S22 · Pengaturan` (`JdsYz`, 1440×900); `S23 · Peran & wilayah` (`qgiA6`, 1440×900); `S24 · Integrasi karyawan` (`i0mL1B`, 1440×900)                                                                                                                                                                                        |
| `08 · Sistem Desain` (`kIJe3`)         |      1 | `C00 · Sistem desain & komponen` (`FgH8D`, 1440×2000)                                                                                                                                                                                                                                                                                                               |

**Inventory match:** 34 frames = 24 core screens `S01`–`S24` + 5 compact state frames (`S01.1`, `S10.1`, `S12.1`, `S17.1`, `S18.1`) + 3 supporting frames (`S04m` resident mobile, `S07b` list alternative, `C00` design board) + 2 cover/map frames (`P00`, `P01`). Every frame in the plan index is present.

**Page visibility note:** `Pages()` reported `07 · Tata Kelola` as the active page at save time; MCP cannot switch the page the user sees, and the last pages edited were on page 07 and page 08. Pen documentation states a `.pen` file opens on its first page; **open `00 · Sampul & Peta` first** and use `P01` as the index. If Pen restores the last active page, select `00` manually.

---

## 4. Visual and layout QA

### 4.1 Export manifest (Verified)

All 34 final frame PNGs were exported to `C:/Users/Ahmad Yusuf Ar rafi/AppData/Local/Temp/opencode/floor-qa/` and inspected. Each PNG is named by frame id; every file exists (smallest 108,627 bytes; `C00` 976,598 bytes). The ids are listed in Section 3. The `final-summary.txt`, `problems-scan.txt` (and `structure-probe.txt` partial run) are in the same temporary folder; the temp folder is outside the repository and is not a deliverable.

### 4.2 Layout problem scan (Verified)

Final MCP problem scan across all 9 pages returned **4 nodes**, all labeled `"partially clipped"`:

- `P00 · Sampul Prototipe` — `Lingkaran dekoratif 1`, `Lingkaran dekoratif 2`
- `S01 · Masuk` — `Lingkaran dekoratif kiri atas`, `Lingkaran dekoratif kiri bawah`

These are intentional decorative background circles clipped by their frames. No text, input, button, badge, table cell, or control node was reported clipped or collapsed in the final scan.

### 4.3 Visual inspection findings (Verified)

- Every frame was rendered and visually checked at export time for overlap, truncation, and alignment.
- One defect was found and fixed during the build: `S14 · Jadwal tugas` task cards initially collapsed the assignee row (`fill_container` inside a `fit_content` row), wrapping names vertically and overflowing the bottom panels. The row was set to `fill_container`, the draft frame was deleted and rebuilt, and the final export (`lDSwZ.png`) was re-inspected and is clean.
- Other interim layout fixes (recorded here for traceability): `S05` table alignment, `S03`/`S04` post-build fixes, and `S13` icon checks. Final exports reflect the corrected frames.
- Long tables use horizontal column alignment and truncation-free fixed widths at 1440px; compact state frames stop at 980px width and 350–420px height where appropriate (except `C00`, a 1440×2000 board).
- `S21 · Notifikasi` has no highlighted sidebar item because notifications are opened from the top-bar bell rather than a role-navigation item; this is intentional and consistent with the shell.
- `S22 · Pengaturan` shows the saved-success state inline as an alert banner rather than a floating overlay; `C00` includes dedicated **Stepper** and **Toast** (success/error) examples plus the five-state feedback row. Toast motion is static only (no animation exists in the `.pen` document).
- During final board QA, `C00` was extended with Stepper and Toast rows. The appended nodes initially carried stale Pen layout cache flags until the row was re-inserted and the frame height was fixed at 2000px; the final problem scan and final export (`FgH8D.png`) are clean.

### 4.4 Visual QA limitations

- PNG exports are static; hover, pressed, animated loading, and toast enter/exit motion cannot be verified.
- `C00` is tall (1440×2000; exported PNG 2882×4002); review it zoomed or by section.
- Visual inspection is not a formal accessibility audit.

---

## 5. Coverage matrix (Verified against document frames)

### 5.1 Roles and landing experiences

| Role label used in prototype (Proposal) | Landing / representative frames                                                                                                                                                 | Scope shown           |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| Admin Area (Rani Puspita)               | `S03` Admin dashboard; `S05`–`S13` (inventory, residents/assignments, unit facilities) and `S18` import; `S21` notifications; admin nav also exposes Laporan, Audit, Pengaturan | Tower Melati          |
| Staff Fasilitas (Arif Hidayat)          | `S15` maintenance queue and `S16` ticket detail; role nav exposes Pemeliharaan, Fasilitas, Unit, Laporan                                                                        | Tower Melati          |
| Pimpinan Kamar (Nadia Salsabila)        | `S14` duty board; role nav exposes Kamar Saya, Jadwal Tugas, Aturan, Lapor Kondisi (room view also shown from Admin side in `S13`)                                              | Kamar 1 · Unit A-1203 |
| Penghuni (Bagas Pratama)                | `S04` resident home desktop, `S04m` mobile home, `S17`/`S17.1` report flow; nav includes Beranda, Kamar Saya, Aturan, Jadwal, Lapor Masalah                                     | Kamar 1 · Unit A-1203 |
| Super Admin (Raka Mahendra)             | `S22` settings, `S23` roles & scopes, `S24` integration preview; nav exposes global operational and administration scope                                                        | Global                |
| Auditor (Maya Kusuma)                   | `S19` occupancy report, `S20` audit log; nav includes Laporan, Riwayat Penempatan, Audit                                                                                        | Global · read-only    |

**Needs company confirmation:** final role names, Area/Unit split, whether residents receive login accounts, leader appointment method, MFA/SSO.

### 5.2 Required workflows

| Flow                                                | Frames                                | Proof in the prototype                                                                                                                                                                                                                         |
| --------------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sign-in and access denial                           | `S01`, `S01.1`, `S02`                 | Default form, validation/loading/error compact state, denial screen explaining no active role, incomplete profile, and revoked role cases                                                                                                      |
| Dashboard and overview                              | `S03`, `S04`, `S04m`                  | Role-aware KPI cards, tower capacity, action queue, recent activity, data provenance; resident mobile bottom navigation                                                                                                                        |
| Tower/unit/accommodation and room inventory         | `S05`, `S06`, `S07`, `S07b`           | Unit capacity table, unit detail, interactive schematic floor plan with selected-bed detail, list alternative                                                                                                                                  |
| Residents and assignments                           | `S08`, `S09`                          | Search/filter directory with masked NIKs, duplicate warning, pagination, profile and placement history with masked personal data and audit note                                                                                                |
| Move-in / transfer / scheduled move-out / extension | `S10`, `S10.1`, `S11`, `S12`, `S12.1` | Availability-checked form, 409 conflict with named alternatives, transfer with no-gap summary, expiry review tabs and leader-ending warning, confirmed move-out state                                                                          |
| Facilities, rules, room leader, duty schedule       | `S13`, `S14`                          | Facility tiles, rules 3.1–3.4 with effective dates, leader panel, archive-blocked note; weekly duty board with done/scheduled/issue states                                                                                                     |
| Maintenance reporting and tracking                  | `S15`, `S16`, `S17`, `S17.1`          | Queue tabs/KPIs, 5-row ticket table, no-SLA notes, empty-filter state; on-hold ticket with mandatory reason, evidence placeholders, timeline, valid/invalid transition note; resident report form with validation and success ticket `MT-0243` |
| Import and validation results                       | `S18`, `S18.1`                        | Four-step stepper, counts 24 valid / 3 errors / 1 conflict, flagged rows, commit-success state with audit reference and skipped rows                                                                                                           |
| Reports                                             | `S19`                                 | Occupancy by tower and unit, leaving residents, maintenance/overdue attention, scope and export, read-only auditor treatment                                                                                                                   |
| Audit log                                           | `S20`                                 | Append-only table including rejected invalid transition, selected-entry before/after detail, empty-filter guidance                                                                                                                             |
| Notifications                                       | `S21`                                 | Unread/read list, tabs/counts, in-app channel active, email/WhatsApp marked unconfigured/needs confirmation, channel-unavailable and empty states                                                                                              |
| Settings                                            | `S22`                                 | Profile, Light theme selected, Dark marked unavailable in prototype, locale/timezone/date format, saved-success state, six-item assumptions register                                                                                           |
| Roles and regions                                   | `S23`                                 | Grants table, add-grant form preview, conflict state, Super Admin warning, audit note                                                                                                                                                          |
| Employee integration                                | `S24`                                 | Unconfigured status, disabled connection test, field-mapping proposal, empty sync history, conflict review sample, missing-contract/API notes                                                                                                  |
| System design foundations                           | `C00`                                 | 12 color tokens with hex values, typography, buttons/badges, radii/spacing, inputs/default/focus/error, selection controls, data components, five states, dialog, stepper, success/error toast examples, accessibility constraints             |

### 5.3 States represented

| State                       | Evidence frames / panels                                                                                                                                                                 |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Empty                       | `S15` filter-empty panel; `S17` “no tickets yet”; `S20` empty-filter guidance; `S21` empty unread panel; `S24` no sync history; `C00` empty, table-mini, and skeleton states             |
| Loading                     | `S01.1` loading state; `C00` loading card and skeleton bars                                                                                                                              |
| Validation / error          | `S01.1`; `S02` access denied; `S10.1` 409 bed conflict; `S17` inline validation errors; `S18` invalid rows; `S20` rejected transition; `S23` duplicate grant conflict; `C00` error state |
| Success / confirmation      | `S12.1` move-out confirmation; `S17.1` report submitted; `S18.1` import committed; `S22` saved state; `C00` success card                                                                 |
| On-hold / warning / caution | `S16` on-hold ticket with reason; `S23` two-Super-Admin warning; `S12` leader-ending warning; `S13` archive-blocked note; `S24` unconfigured warning                                     |

---

## 6. Token, contrast, and typography QA

### 6.1 Variables (Verified)

`GetVariables()` returned **37 variables**: 31 Airtable base tokens (including `chart1`–`chart5`) plus 6 prototype accessibility adaptations:

| Adaptation token       | Value     | Purpose                               |
| ---------------------- | --------- | ------------------------------------- |
| `adapt-fg-2`           | `#41413F` | Higher-contrast secondary text        |
| `adapt-fg-3`           | `#555553` | Higher-contrast micro labels/metadata |
| `adapt-sidebar-active` | `#E8F1DB` | Pale active navigation tint           |
| `adapt-lime-wash`      | `#EFFBD6` | Soft highlight / success wash         |
| `adapt-danger-wash`    | `#FDECEC` | Error wash                            |
| `adapt-white`          | `#FFFFFF` | Text/icon on strong fills             |

Base token values read from the document include `primary #9AE600`, `primaryFg #35530E`, `fg #0C0C09`, `bg #FFFFFF`, `muted #F4F4F0`, `border #E8E8E3`, `destructive #E7000B`, `sidebar #FBFBF9`, `ring #ABAB9C`.

### 6.2 Contrast treatment (Proposal, derived from audit calculations)

The audit (Section 6.3) calculated that raw `muted-foreground` on background (4.25:1), `muted-foreground` on muted (3.86:1), `sidebar-primary-foreground` on `sidebar-primary` (2.96:1), raw `ring` focus (2.32:1), and raw `border`/`input` boundaries (1.23:1) fail their intended contrast thresholds. The prototype therefore:

- uses `$fg`, `$adapt-fg-2`, and `$adapt-fg-3` for essential small text and metadata;
- uses `$primary` fill with `$primaryFg` text for active navigation, primary buttons, and selected states (audit: 5.72:1);
- uses `$muted-fg` for input boundaries and a 2px `$primaryFg` focus border instead of raw `ring`;
- uses `$destructive` with icons/text for errors/overdue and never as the only signal;
- keeps card/dividing borders as decorative separators, not sole input boundaries.

**Needs company/design confirmation:** whether to adjust the canonical Airtable token values or accept these prototype adaptations. No canonical style file was edited.

### 6.3 Typography (Verified actual, deviation recorded)

- Pen document uses `Merriweather` for text and `JetBrains Mono` for IDs/mono text.
- **Font availability is unverified** (Pen's installed font list was not queried); exports show a serif body and mono-ID rendering, but exact font matching/substitution cannot be proven from MCP.
- **Type scale deviation:** implemented screen title 24/700, section 14.5–22/700, body/content 11.5–13.5/400–600, tables 11–12.5, micro labels 9.5–11.5. The plan target was 16px minimum body and 14px table text. The denser scale was used to fit 1440×900 desktop frames; it is legible in exports but **should be reviewed or scaled before implementation** (Proposal follow-up).

---

## 7. Data and assumption consistency QA

**Verified sample-data checks:**

- Capacity totals are consistent across `S03`, `S05`, `S19`, and the `P01`/`C00` annotations: 148 active beds = 128 occupied + 16 available + 4 maintenance; Tower Melati 81/92, Tower Kenanga 47/56; 2 towers, 18 units.
- `S08` directory counts (128 active, 6 unplaced, 3 expiring, 2 overdue; 8 of 134 rows shown) are consistent with `S12` review counts (6 rows: 3 leaving, 2 overdue, 1 extension) and `S19` leaving list (Rizky, Dewi, Hendra on 31 Dec 2026).
- `S12` leader-ending warning names Rizky Ramadhan (A-1104) consistently with the directory and report lists.
- `S15` ticket set is consistent with `S16` (`MT-0241` on hold, Arif Hidayat, bed A-1203 Kamar 2 Bed D) and `S17.1` (`MT-0243` new, separate ticket).
- `S20` audit entries match narrative events shown elsewhere: `MT-0241` on-hold transition, schedule publication, rule 3.4 update, water-line announcement, and ticket assignment; the rejected direct close `Ditahan → Ditutup` matches the transition rule stated in `S16`.
- `S22` assumptions register and inline “Perlu konfirmasi” notes repeat the audit/plan open decisions; no assumption is presented as company policy.

**Residual sample-data seam (minor, not blocking):** `S03`/`S05`/`S19` show **4** beds flagged maintenance, while `S15` has **2** open tickets (1 new, 1 on hold) and 3 completed/closed tickets. The remaining maintenance-flag beds are not individually traceable to tickets in the prototype. Clarify the maintenance-flag lifecycle in implementation; do not treat the sample numbers as policy.

**Data provenance:** all names, NIKs (masked), units, dates, and counts are fictional December 2026 sample data. No real employee/resident personal data was used.

---

## 8. Deviations, limitations, and follow-ups

| ID   | Item                        | Status                                                                                                                                    | Follow-up                                                                                  |
| ---- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Q-01 | Click-through playback      | **Blocked** — `.pen` schema has no documented frame-to-frame linking; static map `P01` and role-nav labels provide navigation logic only  | Validate navigation in a clickable prototype tool or implemented UI later                  |
| Q-02 | Cloud project link          | **Blocked** — local `.pen` only; filename normalized to `floor-mess-management.pen`; cloud workspace not linked                           | Confirm whether local file is sufficient; if not, create cloud project separately          |
| Q-03 | Font availability           | **Unverified** — Merriweather/JetBrains Mono requested but installed-font substitution not checkable via MCP                              | Confirm fonts in Pen or implementation environment; re-check metrics after substitution    |
| Q-04 | Type scale density          | **Deviation from plan** — body/table text is 11–13.5px vs 16px/14px target                                                                | Design review; scale type up or widen frames before implementation                         |
| Q-05 | Active page at save         | **Verified limitation** — `Pages()` reported `07 · Tata Kelola` active (last pages edited were 07/08; MCP cannot switch the visible page) | Open `00 · Sampul & Peta` first; do not treat the saved active page as a defect in content |
| Q-06 | Static motion / toast       | **Blocked** — hover/pressed/loading animation and enter/exit toast motion are static only                                                 | Specify interaction motion separately; no animation claims made                            |
| Q-07 | Accessibility certification | **Not performed** — token contrast calculated in audit; visual checks only; no screen-reader/keyboard test                                | Formal accessibility review before build                                                   |
| Q-08 | Responsive variants         | **Partial by plan** — only `S04m` is mobile; all other screens are desktop 1440×900                                                       | Design responsive tables/drawers per plan when needed                                      |
| Q-09 | Maintenance count seam      | **Minor sample-data inconsistency** — 4 maintenance beds vs 2 open tickets                                                                | Align ticket/flag lifecycle in future data model or annotation                             |
| Q-10 | Native connector lapse      | **Resolved** — restored and verified; no config change                                                                                    | Monitor after Pen updates; no config backup was needed                                     |

---

## 9. Acceptance checklist against plan Section 12

| #   | Criterion                                                            | Result                          | Evidence                                                                                                                  |
| --- | -------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| 1   | Audit and plan exist before design creation                          | **Pass (Verified)**             | Audit and plan files dated 21 Dec 2026 precede the Pen document creation; links at top                                    |
| 2   | New document exists separately; `sawit.pen` untouched                | **Pass (Verified)**             | Local path and saved bytes in §2.1; `sawit.pen` bytes/mtime unchanged                                                     |
| 3   | Light Airtable tokens used with documented accessibility adaptations | **Pass with caveat (Proposal)** | 37 variables; 6 adaptations; raw-token caveats recorded; typography density deviation Q-04                                |
| 4   | Screens cover every required area                                    | **Pass (Verified)**             | Inventory §3 and coverage matrix §5                                                                                       |
| 5   | Empty/loading/validation/success/error states represented            | **Pass (Verified)**             | State matrix §5.3                                                                                                         |
| 6   | Assumptions and unresolved decisions marked, not policy              | **Pass (Verified)**             | `S22` register, inline badges, `S24` unconfirmed status, `C00` footer                                                     |
| 7   | QA report records actual evidence and blocked checks                 | **Pass (Verified)**             | This report                                                                                                               |
| 8   | No application code, DB, dependencies, or unrelated config changed   | **Pass (Verified)**             | `git status` shows only pre-existing `TASK_FOR_AI_AGENT.md` modification and the three new docs; Pen file is outside repo |

---

## 10. Evidence index

- Pen document: `C:/Users/Ahmad Yusuf Ar rafi/.pencil/documents/b43b7904-e729-4940-b40e-dffb19095649/floor-mess-management.pen`
- QA exports and logs (temp, outside repo): `C:/Users/Ahmad Yusuf Ar rafi/AppData/Local/Temp/opencode/floor-qa/`
  - 34 final PNGs named by frame id (see §3)
  - `final-summary.txt` — final page/frame/variable counts
  - `problems-scan.txt` — final layout problem scan (4 decorative clips)
  - `structure-probe.txt` — earlier partial structure probe (superseded by `final-summary.txt` for page 08)
- Build helper/bridge (temp, outside repo): `C:/Users/Ahmad Yusuf Ar rafi/AppData/Local/Temp/opencode/floor-build/`, `pencil-mcp.js`
- Canonical design and scope inputs: `docs/context/11-design-system.md`, `src/styles/Airtable.css`, `AGENTS.md`, `docs/README.md`

---

## 11. What can and cannot be claimed

**Can claim (Verified/Proposal):** a complete, saved, locally available 34-frame Indonesian light-theme Pen prototype covering all documented roles and workflows, with visible assumptions, accessible color adaptations, and successful visual/layout QA.

**Cannot claim:** cloud availability, click-through playback, final product name, font installation parity, formal WCAG conformance, policy/SLA/vendor approval, or runtime behavior of the proposed product.
