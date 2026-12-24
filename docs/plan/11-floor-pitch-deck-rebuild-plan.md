# FLOOR Pitch Deck — Rebuild Plan

**Repository:** `C:\Dev\Projects\Web\mess-management-system`
**Date:** 23 December 2026
**Status:** implementation plan authorized by `MAIN_TASK_FOR_AI_AGENT.md`. It records intended work; it is not company approval of the FLOOR proposal, roadmap, or scope.
**Inputs:** [audit report](../reports/analysis/11-floor-pitch-deck-audit.md), `FINNAL_ROADMAP_METHOD.md`, `docs/proposal/07-outline-presentasi.md`, `docs/proposal/08-pertanyaan-konfirmasi.md`, and existing deck in `docs/pdf/` (preserved as reference only).

> **Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**

---

## 1. Objectives

1. Reconcile the three authorized roadmap documents and the presentation with `FINNAL_ROADMAP_METHOD.md` and measurable project evidence.
2. Rebuild the 14-slide deck in clear, professional Bahasa Indonesia for management, with plain-language explanations and concise on-slide copy.
3. Rewrite all speaker notes as a friendly, natural, easy-to-say script with transitions and a respectful tone.
4. Deliver a cohesive, polished, editable PPTX and a matching PowerPoint-exported PDF in `docs/presentation/`, without touching the original deck in `docs/pdf/`.
5. Verify every slide visually and re-check Git state before reporting.

---

## 2. Scope and constraints

### In scope

- New Markdown audit report and rebuild plan under `docs/reports/analysis/` and `docs/plan/` (the files created here).
- Updates to exactly these three roadmap documents:
  - `docs/context/12-roadmap.md`
  - `docs/06-roadmap-pengembangan.md`
  - `docs/proposal/06-roadmap-dan-estimasi.md`
- A new isolated PPT Master project under `C:\Dev\Tools\floor-rebuild-work\` (outside the repository), producing:
  - `docs/presentation/floor-pitch-deck-rebuilt-20261223.pptx`
  - `docs/presentation/floor-pitch-deck-rebuilt-20261223.pdf`
- Local visual QA outputs under `C:\Dev\Tools\floor-rebuild-work\` only.

### Out of scope / prohibited

- No change to application code, database/schema, migrations, prototype, design tokens, dependencies, skills, fonts, or unrelated docs.
- No overwrite of original `docs/pdf/floor-pitch-deck.pptx` / `.pdf` or the possible lock file `docs/pdf/~$floor-pitch-deck.pptx`.
- No edits to `docs/proposal/07-outline-presentasi.md` or `docs/proposal/08-pertanyaan-konfirmasi.md` (not authorized). Their divergence on old target phrasing is recorded in the audit.
- No invented screenshots, metrics, costs, dates, approvals, or technical details. Keep labeled blank screenshot frames.
- No secrets/`.env` access, no installs, no authentication, no paid services.

---

## 3. Roadmap document updates (synchronized)

All three documents will use the same method, stage sequence, dates, scope caveats, and labels. Dates come from `FINNAL_ROADMAP_METHOD.md` and are explicitly indicative/proposed, not commitments.

### 3.1 `docs/context/12-roadmap.md` (English technical context)

- Keep phase definitions F0–F5 with their indicative effort ranges and verified-current-state statement ("none of F0–F5 implemented; live schema has only `profiles`, `mess`, `rooms`, `employes`").
- Replace the schedule/feasibility sections with the reconciled sequence:
  - Dec 2026 concept and documents; 28–30 Dec concept presentation and approval.
  - 4–6 Jan kickoff/scope; 4–8 Jan requirements confirmation and design.
  - 11–15 Jan Sprint 0 foundation; 18–22 Jan Sprint 1 core data/location; 25–29 Jan Sprint 2 placement/history.
  - ~29 Jan staging deploy and test preparation — explicitly not production.
  - 1–5 Feb system testing/fixes; 8–12 Feb UAT and security; ~15–17 Feb go/no-go and production deploy (only if conditions met); 18–26 Feb monitoring and closure.
- Add the effort boundary: F0 3–4 pw + F1 10–14 pw is very tight for January; limit January scope to priority core flows and defer interactive floor plan, drag-and-drop, WhatsApp, HR sync, and media unless explicitly approved.
- Rewrite approval gates to match the method's decision points (concept approval, kickoff scope, requirements/blockers, staging readiness, UAT/go-no-go, post-pilot continue/adjust).
- Keep `Last verified` updated to 23 December 2026 and keep the "proposal / indicative effort" labels. Remove stale Scenario A/B M0–M4 dates through July 2027 or clearly demote them as not part of the governing method (prefer removal to avoid contradiction).

### 3.2 `docs/proposal/06-roadmap-dan-estimasi.md` (Indonesian company-facing)

- Rewrite in plain Indonesian, explaining **Hybrid Stage-Gate dengan sprint Agile mingguan** simply: concept and decisions first, weekly incremental build, February testing and acceptance, production only after approval.
- Replace phases 0–4 with a table aligned to F0–F5 (names and outcomes) and the December–February schedule table from §3.1, using plain-language labels ("uji coba terbatas" instead of unexplained "pilot").
- State clearly:
  - January target = limited pilot candidate complete in staging; not full product and not production.
  - February = system testing, UAT/security, go/no-go production deployment, monitoring/closure.
  - F0/F1 effort and capacity caveat; full scope (F0–F5) is much longer than January.
  - Open decisions and blockers (hierarchy, roles/access, policies, data, hosting/integration, decision owner).
  - Protections: no production DB change/seed/migration without approval and verified backup; never replay `0000`/`0001`.
- Keep "usulan perencanaan, bukan komitmen"; update date to 23 December 2026; link related docs.

### 3.3 `docs/06-roadmap-pengembangan.md` (superseded index)

- Retain "superseded index" status.
- Replace the stale 21 Dec–end Jan sentence with a concise summary of the governing method and the December–February sequence (end-Jan staging candidate, February testing/UAT/deploy) pointing to `FINNAL_ROADMAP_METHOD.md` and the two canonical roadmap documents.
- Do not duplicate detailed phases.

### 3.4 Consistency check

After editing, compare the three files and the deck for: phase names, dates, staging vs production boundary, effort caveats, open decisions, and status labels. Confirm no stale `21 Desember 2026` start-date claim remains in these three files.

---

## 4. Deck content and notes rewrite

Keep 14 slides; the existing narrative sequence already matches the documented outline. Rewrite copy to be concise and readable at presentation distance.

| Slide | Title | Intent and key content |
| --- | --- | --- |
| 1 | Cover | FLOOR; Sistem Manajemen Mess dan Penghuni; PT Four Best Synergy; `Proposal internal · belum disetujui`; Disusun oleh Tim FLOOR; Presenter `[Nama presenter]`; 23 Desember 2026. Light, cohesive design with architectural floor-line motif. |
| 2 | Agenda | Four parts: Konteks & masalah (3–5); Usulan & konsep (6–8); Pengguna & operasional (9–12); Rencana & keputusan (13–14). 25–30 menit termasuk tanya jawab. Compact status legend: Kondisi saat ini · Usulan · Perlu konfirmasi. |
| 3 | Latar belakang | Mess as operational housing for employees/interns across locations, rotation; manual records (spreadsheet, chat, notes). Label: Kondisi saat ini (terverifikasi) + source caveat that information comes from internal parties and is not independently verified. Visual: three separated sources → no single source. |
| 4 | Masalah saat ini | Four concise problems: data tersebar; riwayat hilang; kapasitas tidak akurat; laporan lambat. Takeaway band: keputusan bergantung ingatan dan pesan pribadi; fokus usulan = kebenaran data & riwayat. |
| 5 | Dampak | Core question: "Siapa tinggal di mana, sejak kapan, sampai kapan?" Three impacts: keputusan, penempatan (risk of double placement), operasional. Label kondisi saat ini. |
| 6 | Usulan | One web-based system; simple principle: setiap orang terhubung ke satu tempat tidur dan setiap perpindahan tercatat. Three pillars: satu sumber data, kapasitas nyata (tempat tidur aktif), riwayat terjaga. Right: clearly labeled blank website screenshot frame ("Prototipe belum tersedia"). Label Usulan. |
| 7 | Konsep lokasi | Hierarchy visual: Mess → Unit → Kamar → Tempat tidur → Penghuni. Three data rules: satu penghuni satu penempatan aktif; satu tempat tidur satu penghuni aktif; penghuni bukan akun login. Illustration example labeled illustrative; note "bukan skema final". |
| 8 | Manfaat | Four before → after rows; footer panel with proposed targets clearly labeled "Target usulan — belum diukur": 100% penempatan aktif dapat ditelusuri sampai tempat tidur; 0 perpindahan tanpa riwayat; 0 penempatan ganda pada satu tempat tidur. |
| 9 | Pengguna | Six roles in two columns (Manajemen, Admin Operasional, Staf Mess/Fasilitas, Pimpinan Kamar, Penghuni, Auditor) with short one-line needs. Bottom caution "Peran aplikasi dan wilayah kerja belum ditetapkan" in readable size; no orphan wrap. |
| 10 | Alur penempatan | Four-step horizontal flow: Tempatkan → Aktif → Pindah → Keluar/perpanjang; short plain-language descriptions. Bottom contrast band: penempatan lama ditutup, riwayat tetap tersimpan; sistem tidak mengeluarkan otomatis — keputusan di tangan admin. |
| 11 | Operasional harian | Label "Prioritas: sebaiknya — dikerjakan setelah uji coba terbatas dievaluasi". Left feature panel: pelaporan kerusakan with 4 statuses (Baru → Dikerjakan → Ditunda → Selesai). Right three rows: fasilitas, aturan hunian, pimpinan kamar & jadwal tugas. |
| 12 | Fitur pendukung | Supporting features (Impor spreadsheet, Denah interaktif, Papan penempatan, Galeri foto) with plain-language lines and "bukan syarat uji coba terbatas". Right: labeled blank screenshot frame (laptop). Bottom optional strip: integrasi data karyawan & notifikasi WhatsApp opsional; penyedia/anggaran belum ditetapkan. |
| 13 | Rencana pengembangan | **Rebuilt roadmap**: three-column December → January → February timeline with stages/dates from `FINNAL_ROADMAP_METHOD.md`: Des (konsep & dokumen; presentasi & persetujuan 28–30 Des); Jan (kickoff 4–6; konfirmasi kebutuhan 4–8; Sprint 0 11–15; Sprint 1 18–22; Sprint 2 25–29; staging & persiapan uji ~29 — bukan production); Feb (system testing 1–5; UAT & keamanan 8–12; go/no-go & deploy production ~15–17; pemantauan & penutupan 18–26). Bottom caveat band: tanggal indikatif; akhir Januari = kandidat uji coba di staging; deploy production hanya setelah testing, UAT, dan persetujuan; lingkup Januari terbatas pada alur inti prioritas. |
| 14 | Langkah berikutnya | Closing ask: setujui arah dan uji coba terbatas; six decision items in readable cards: arah & cakupan; struktur & kebijakan; peran & akses; hosting & integrasi; target & ukuran; data validasi. Note "Dokumen lengkap 01–08 · 08-pertanyaan-konfirmasi". Label "Usulan · belum disetujui". |

### Terminology rules

- Prefer **"uji coba terbatas"** everywhere; if "pilot" appears in a direct source term, explain once or replace.
- Explain terms in plain Indonesian on slides: "API" → "integrasi data"; "drag-and-drop" → "pindahkan dengan menarik kartu (atau lewat tombol)"; "CSV/XLSX" → "berkas spreadsheet"; keep precise technical detail in notes/context docs only.
- Keep important caveats visible: internal-info status on slide 3, proposed targets on slide 8, open roles on slide 9, method caveats on slide 13, not-approved status in footer.

### Speaker notes rewrite

- Every slide gets a natural, friendly script of roughly 55–100 spoken words, with:
  - an opening hook/connection to the previous slide,
  - plain-language explanation (not a verbatim readout),
  - a transition sentence to the next slide.
- Use conversational Indonesian ("Bapak/Ibu", "kami", "mari kita lihat") without over-formality.
- Avoid "dua puluh satu Desember dua ribu dua puluh tujuh" style; read dates naturally ("dua puluh delapan sampai tiga puluh Desember dua ribu dua puluh enam").
- Explain "sistem manajemen mess", "tempat tidur fisik", "staging" ("lingkungan uji terbatas sebelum dipakai di lingkungan resmi"), "production" ("lingkungan resmi yang dipakai pengguna"), "UAT" ("pengujian penerimaan pengguna"), "go/no-go" ("keputusan lanjut atau tunda").
- On slide 13, clearly say: akhir Januari = kandidat uji coba selesai di staging, belum dipakai di lingkungan resmi; Februari untuk pengujian, UAT/keamanan, deploy production hanya jika lolos, lalu pemantauan; semua tanggal indikatif dan bergantung persetujuan, data, tim.
- Mention Pak Daddy, Pak Johnny, and Bang Erlang once, sparingly and respectfully, in a relevant note (e.g., slide 9 or 14), with no unconfirmed role assignment ("kami juga terbuka menerima masukan dari Pak Daddy, Pak Johnny, dan Bang Erlang, dengan peran yang akan dikonfirmasi bersama").
- Do not promise "no questions". End with the concrete decision request.

---

## 5. Visual system

**Direction:** "FLOOR — Quiet Operations" light editorial system using the active FLOOR blue and neutrals.

- **Palette (active app alignment):**
  - Background: `#FFFFFF`; surface/card: `#F7F9FC` / `#F1F5F9`; subtle border: `#E2E8F0`.
  - Ink: `#0F172A`; body: `#334155`; muted: `#64748B`; soft: `#94A3B8`.
  - Primary blue: `#2563EB` (text/accents), strong blue: `#1D4ED8`; tint: `#EFF6FF`; light blue border: `#BFDBFE`.
  - Accent used sparingly for emphasis; no black page background; single light theme across cover, content, and closing.
- **Typography:** Calibri only (installed; previously verified). Weight/size hierarchy: cover FLOOR ~108 px, slide title ~38–40 px (max 2 lines), section headings 20–24 px, body 16–18 px, captions/labels ≥14 px, footer 13 px. No body copy below 14 px; avoid 11–12 px labels. Generous line-height; no orphan single-word wraps.
- **Layout:** 1280×720 canvas; 64–72 px side margins; content top starts ~150–170 px; footer baseline 684 px with rule at 676 px. Recurring top eyebrow/kicker in blue, right-aligned section marker optional. Consistent footer: "FLOOR · Proposal internal — belum disetujui" + page number.
- **Shape language:** clean rounded cards (`rx` 16–20) with subtle borders; blue icon tiles (outline icons in the active blue, Tabler outline pool already available in the old project; extract/use same icon set in new project without copying deck layout); thin dividers; numbered chips. Avoid heavy shadows and dark panels except one deliberate mid-blue emphasis panel if needed (slide 11 could use a blue panel, but keep text contrast ≥ 4.5:1).
- **Compositions (varied by slide purpose):**
  - Cover: light background, large FLOOR title top-left, blue floor-slab line motif right/bottom; metadata row at bottom; status chip; cohesive with content.
  - Agenda: left heading + right four-row list with large blue numerals; bottom legend in soft surface.
  - Background: left facts, right "three scattered sources" diagram card in soft surface.
  - Problems: four columns with blue top rules and large numerals; bottom light blue takeaway bar (not black).
  - Impact: left soft-card with core question; right three impact rows.
  - Proposal: left text + three check pillars; right browser frame with dashed drop zone and clear placeholder text; bottom small status note.
  - Hierarchy: staircase/step diagram (5 steps) on left or centered; right/bottom rules panel with 3 data rules; example strip.
  - Benefits: before → after rows; bottom target panel.
  - Users: 2×3 grid with icons and readable descriptions; bottom caution row.
  - Placement flow: 4 step cards with connector arrows; bottom full-width contrast band (light blue tint or blue).
  - Daily ops: blue primary panel for damage-report flow (white text, high contrast) + three rows on right; priority pill above.
  - Supporting: four row list with icons; laptop placeholder frame; optional strip.
  - Roadmap: 3-column timeline (Des / Jan / Feb) with colour-coded headers and dated task lists; bottom caveat band. Ensure all text ≥14 px and no overflow.
  - Closing: light closing with left decision ask and right 6 decision cards; status chip; document reference.
- **Terminology on visuals:** replace internal design jargon with audience-facing labels; keep status chips clear.
- **Icons:** reuse the Tabler outline icon set already synced in the old PPT Master project (building, history, bed, report, chart-bar, clipboard-list, tool, home, users, shield-check, alert-triangle, upload, map, drag-drop, photo, bell, circle-check, arrow-narrow-right, user-check, building-community, checklist, files). Copy only the needed SVG icons into the new project via existing local files (no network install).

---

## 6. Build workflow (PPT Master quick mode, no installs)

1. Re-read this plan and the updated roadmap docs before building.
2. In `C:\Dev\Tools\floor-rebuild-work\`, initialize a new PPT Master project `floor-pitch-rebuild_ppt169_20261223` using the installed `project_manager.py init ... --quick-generate`; run `import-sources` with the updated roadmap/proposal docs and design context as reference sources (read-only copy; no secrets).
3. Copy/select required outline icons into the new project's `icons/` using the same local icon pool already available; or reference existing project's icons. Do not modify the old project's files.
4. Author slide scripts under the new project's `scripts/` using PPT Master's `svg_slide` API (`from svg_slide import ...`), one `slide_NN.py` per page plus `deck_common.py` and `build_slides.py`. Build SVGs into `svg_output/`.
5. Write `notes/total.md` with 14 sections separated by `---` matching the 14 SVGs.
6. Run PPT Master early check on slides 1–5 (or full set) and iterate until no errors; run `project_manager.py quick-verify <project> --with-notes --no-animations --json` and inspect the result (typography/warnings).
7. Fix any technical/visual issues; run `svg_to_pptx.py <project> --quick-generate --draft --with-notes --no-animations` to generate draft. Render draft/PDF pages and visually inspect every slide; fix overflow, clipping, orphan wraps, small text, contrast, and crowding. Re-run verification after any fix.
8. Publish via `svg_to_pptx.py <project> --publish-draft --no-animations` (notes included) to produce final PPTX in project `exports/`.
9. Export PDF using Microsoft PowerPoint COM automation (adapt the existing `export_pdf.ps1` approach; `SaveAs(..., 32)` fallback worked previously). Never touch original docs/pdf.
10. Copy new files (new names, no overwrite) to `docs/presentation/`:
    - `floor-pitch-deck-rebuilt-20261223.pptx`
    - `floor-pitch-deck-rebuilt-20261223.pdf`

---

## 7. Verification and QA checklist

- **Roadmap docs:** re-read all three; confirm identical dates, phases, scope caveats, staging/production distinction, status labels; no stale 21 Dec start claim; links valid.
- **Deliverable integrity:** both files exist, non-empty; PPTX ZIP opens; python-pptx parses 14 slides, 16:9, all 14 notes populated; PDF parses 14 pages at 960×540 pt; text extractable on every page; original `docs/pdf` hashes unchanged.
- **Visual inspection:** render new PDF to PNG (2×) and inspect every page individually (and contact sheet); confirm no clipping, overflow, missing icons, unreadable text, orphan words, or inconsistent layouts; confirm blank frames labeled on slides 6 and 12; confirm cover is light/cohesive; confirm roadmap slide shows all Dec–Feb stages and caveats; confirm terminology and status labels.
- **Git safety:** `git status --short` before/after comparison; confirm only the three roadmap documents changed plus the new audit report, rebuilt plan, and `docs/presentation/` files; original `docs/pdf/` untouched; pre-existing modifications/untracked files preserved (no reset/clean).
- **Final report:** in Indonesian, covering audit findings, audit/plan paths, roadmap doc changes, final deck paths/verification, content/notes/design changes, unresolved facts/placeholders/warnings/untested checks, and Git safety.

---

## 8. Known assumptions, placeholders, and unresolved items

- `[Nama presenter]` remains a placeholder pending company input.
- Screenshot frames on slides 6 and 12 remain blank and labeled until a real prototype/prototype screenshot exists.
- Proposal status, open roles/scopes, gender/stay policies, data availability, hosting, and vendor/cost decisions remain **Needs company confirmation**; not resolved by this task.
- All roadmap dates are **Proposal** (indicative), not commitments; January scope limited to priority core flows, with early-stage F0/F1 effort caveat.
- The two example-gallery references were inspected as design principles only; no assets copied.
- `docs/proposal/07-outline-presentasi.md` and `08-pertanyaan-konfirmasi.md` were not edited because they are outside the three authorized roadmap files; their old target phrasing is a known residual to review later.
- Manual PowerPoint GUI slideshow playback and human pacing review remain untested; PDF export via PowerPoint COM will be verified in practice.
