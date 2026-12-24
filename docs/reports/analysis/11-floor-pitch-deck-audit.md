# FLOOR Pitch Deck — Audit and Diagnosis

**Repository:** `C:\Dev\Projects\Web\mess-management-system`
**Date:** 23 December 2026
**Status:** audit of an existing proposal artifact. The FLOOR proposal and its roadmap remain **Proposal** / **Needs company confirmation**; nothing in this report approves scope, dates, cost, or implementation.
**Scope:** read-only audit before rebuilding the deck; no application code, schema, design tokens, original PDF/PPTX, or `.env` file was changed.

> **Labels:** **Verified current state** · **Proposal** · **Needs company confirmation**
> A label describes the status of a claim, not approval to implement it.

---

## 1. Artifacts and evidence inspected

### 1.1 Repository and instructions

- Verified the primary repository at `C:\Dev\Projects\Web\mess-management-system` (`git` worktree on branch `main`). No separate `C:\Dev\web\dormflow-management-system` repository was present in filesystem checks; work stays in the primary repository.
- Read `AGENTS.md`, `MAIN_TASK_FOR_AI_AGENT.md`, `FINNAL_ROADMAP_METHOD.md`, `LAST_RESPOND.md`, and `docs/README.md`.
- Read the proposal documents `docs/proposal/01-ringkasan-eksekutif.md` through `08-pertanyaan-konfirmasi.md`, with particular attention to `06-roadmap-dan-estimasi.md`, `07-outline-presentasi.md`, and `08-pertanyaan-konfirmasi.md`.
- Read the roadmap documents `docs/context/12-roadmap.md`, `docs/06-roadmap-pengembangan.md`, and `docs/proposal/06-roadmap-dan-estimasi.md`.
- Checked current-state evidence in `src/db/schema.ts` and `package.json`: live schema exposes only `profiles`, `mess`, `rooms`, and `employes`; no `bedrooms`, `beds`, `residents`, or `assignments` tables exist. **Verified current state.**
- Confirmed the active design tokens in `src/styles/globals.css`: white/neutral surfaces, primary blue, `--radius: 0.65rem`. `Airtable.css` remains non-imported per repository documentation. **Verified current state.**
- `TASK_FOR_AI_AGENT.md` was not found at the repository root; the authoritative task instructions are `MAIN_TASK_FOR_AI_AGENT.md`.

### 1.2 Existing deck artifacts (preserved as reference only)

| File | Size | SHA-256 (before work) | Inspection performed |
| --- | --- | --- | --- |
| `docs/pdf/floor-pitch-deck.pptx` | 84,179 bytes | `8fbd065f0d01c20576434a150300bf715bfb8d921ae4c3e3c8a227a8a2744aab` | Parsed with python-pptx: 14 slides, 16:9 (`12192000 × 6858000` EMU), all slide text and all 14 speaker notes extracted. |
| `docs/pdf/floor-pitch-deck.pdf` | 367,820 bytes | `ab14777e0dc0c710678ace7df120770d9e37f83f395230191fea538ea8327957` | Opened with PyMuPDF: 14 pages at 960×540 pt, every page rendered to PNG and reviewed individually and as a contact sheet. |
| `docs/pdf/~$floor-pitch-deck.pptx` | 165 bytes | n/a | Treated as a possible PowerPoint lock file; untouched. |

### 1.3 Example galleries and PPT Master

- Fetched `https://hugohe3.github.io/ppt-master-examples/` (static head plus `examples/examples.json`, 471,753 bytes, updated 18 December 2026, 85 projects) and the `?filter=deepseek-flash` showcase data (10 DeepSeek-Flash decks listed in the data).
- Actually examined and rendered sample SVGs from five projects as design-principle references only: `ppt169_ds_05_city_carbon`, `ppt169_ds_02_glp1_biotech`, `ppt169_every_day_counts_proposal`, `ppt169_ds_07_quantum_blueprint`, and `ppt169_ds_03_coffee_brand` (cover plus interior slides, 20 files total). No assets, branding, copy, or palette were copied.
- Confirmed PPT Master v8.0.2 is installed at `C:\Users\Ahmad Yusuf Ar rafi\.config\opencode\skills\ppt-master` with its isolated virtual environment at `C:\Users\Ahmad Yusuf Ar rafi\.config\opencode\venvs\ppt-master`. `project_manager.py`, `svg_quality_checker.py`, `svg_to_pptx.py`, and `pptx_delivery_check.py` are present. Microsoft PowerPoint COM automation was used for the prior PDF export and remains available.

---

## 2. Diagnostic summary

The existing deck is a valid, editable 14-slide proposal with complete notes and good basic discipline: labeled status distinctions, deliberately blank screenshot frames, no invented product screens or metrics, and a blue/neutral palette aligned with the active app. It is not ready to serve as the final rebuilt deck for this request because the roadmap contradicts the governing method document, the visual system breaks between dark and light slides, several slides are dense and under-sized, and the speaker notes read as repetitive prose rather than a spoken script.

### 2.1 Content, terminology, and narrative

- **Roadmap inconsistency (material).** Slide 13 and its notes present a `21 Desember 2026 → akhir Januari 2027` six-week target, "pilot" conditions, and no February activity. This conflicts with `FINNAL_ROADMAP_METHOD.md`, which specifies concept presentation and approval on **28–30 December 2026**, development sprints from **4–29 January 2027**, staging deploy around **29 January**, system testing **1–5 February**, UAT/security **8–12 February**, go/no-go production deploy around **15–17 February**, and monitoring/closure **18–26 February**. See §3 for the full reconciliation.
- **Unexplained jargon.** "Pilot", "pilot terbatas", "drag-and-drop", "CSV/XLSX", "API", and mixed "FRAME KOSONG / RUANG TANGKAPAN LAYAR" labels appear on slides aimed at a nontechnical management audience. The task asks for plain Indonesian and for "uji coba terbatas" instead of unexplained "pilot". Some English labels remain as decorative kickers ("RUANG TANGKAPAN LAYAR", "FRAME KOSONG") and should be normalized.
- **Outline alignment.** The existing 14-slide order covers the documented outline (`07-outline-presentasi.md`) and preserves the required coverage. Keeping 14 slides is justified because the structure already follows the audience's decision journey; slide 13 needs a complete content rebuild rather than adding slides.
- **Screenshot placeholders.** Slides 6 and 12 correctly use blank, labeled frames because no verified product screenshot exists. This must be preserved and explained in the notes, not filled with invented UI.
- **Status labels.** The deck does not claim approval or completed outcomes; slide 8's `100% / 0 / 0` figures are explicitly labeled as proposed targets, not measured results. This discipline must be retained in the new wording.
- **Requested plan vs. evidence.** `FINNAL_ROADMAP_METHOD.md` states that F0 effort is about 3–4 person-weeks and F1 about 10–14 person-weeks, and that finishing all foundation and F1 work in January is very tight. Therefore the user's intent ("January completion of the documented project scope, February for finishing, deployment, and testing") can only be presented honestly as: **a limited, agreed pilot candidate completed and placed in staging at the end of January**, followed by **February system testing, UAT/security, go/no-go production deployment, and monitoring**. It must not be presented as full F0–F5 scope or production launch in January.

### 2.2 Visual and typographic audit

- **Palette/theme discontinuity.** The cover and closing slides use a near-black background, slide 4 uses a black takeaway band, slide 5 a dark card, and slide 11 a saturated blue panel on otherwise white slides. The dark cover has no visual bridge to the content slides and reads as a separate template. The task explicitly asks to avoid an unexplained dark cover that clashes with the deck.
- **Small type and low readability margin.** Body text is frequently 12–13.5 px/pt (e.g., 12.8 pt on slides 3, 6–12, 14), and labels/footers are 11.2 pt. The prior PPT Master run recorded 8 `readability_body_small_text` warnings on slides 7–10. For a room presentation, body text should move up to roughly 16–18 and supporting captions to 14–15 where space allows, with copy trimmed to earn that size.
- **Crowding near the bottom edge.** Slide 9's bottom-right principle text wraps a final word onto a second line and sits close to the footer; slide 10's four-step columns are dense, with the history band text spanning almost the full panel width; slide 14 compresses six decisions with subtext at 11.2 pt. Slides 11 and 12 are text-heavy for one screen. These layouts are readable only at close range.
- **Weak consistency of heading scale and vertical rhythm.** H1 sizes jump between 28.5, 30, 31.5, and 33 pt; the eyebrow and section numbering system is repeated on every slide but sits at 11.2 pt, creating a noisy top layer of tiny labels above large headlines. Cards and row rules are visually clean but repetitive.
- **Style reference takeaways (transferable principles only).** The inspected gallery examples show: one dominant message per slide with generous margins; a quiet running kicker/footer; strongly differentiated hierarchy (large editorial display type, clear card headings, readable captions); colour used as semantic grouping (phase blocks, categories); large numerals for dates and metrics; step/timeline layouts with clear connectors; and explicit source/status footnotes. The rebuild should adopt these principles within FLOOR's own active palette and fonts, not copy the examples' visual identities.

### 2.3 Speaker notes audit

- All 14 existing slides have populated notes (**Verified current state**), and they are accurate to the old deck content.
- They read as continuous written paragraphs, often repeating slide copy word for word, with long strings such as "dua puluh satu Desember dua ribu dua puluh tujuh" and little signposting between slides.
- They do not consistently explain terms ("pilot", "drag-and-drop", "API", "CSV/XLSX"), and they lack a warm, natural spoken register suitable for a management meeting.
- The retelling of slide 13's outdated schedule would need a full rewrite even if the slides were unchanged.
- The notes do not mention Pak Daddy, Pak Johnny, or Bang Erlang. The rebuild may mention them sparingly and respectfully in notes where relevant (e.g., audience context or next-step input), explicitly without assigning unconfirmed roles.

---

## 3. Roadmap reconciliation

### 3.1 Governing sequence (from `FINNAL_ROADMAP_METHOD.md`)

Method: **Hybrid Stage-Gate with weekly Agile sprints** — concept and key decisions are agreed first; development proceeds in weekly sprints; February covers system testing, UAT/security, go/no-go production deployment, and monitoring.

| Stage (method) | Indicative time | Activity / output |
| --- | --- | --- |
| Concept and documents | December 2026 | Problem, solution concept, candidate users, features, data overview, roadmap, risks, open questions; proposal documents and presentation materials. |
| Concept presentation and approval | 28–30 December 2026 | Present to management/client; ask for a decision to proceed; identify decision owner and data providers. No product demo needed. |
| Kickoff and scope setting | 4–6 January 2027 | After approval: lock pilot features, deferred features, owners, communication, decision schedule. Output: scope and initial backlog. |
| Requirements confirmation and technical design | 4–8 January 2027 | Confirm location hierarchy, roles/access, placement rules, available data, app/database approach. Unresolved items become blockers, not assumptions. |
| Sprint 0: preparation and foundation | 11–15 January 2027 | Development/staging environment, test plan, live database check, backup/restore plan, baseline and security fixes. |
| Sprint 1: core data and location | 18–22 January 2027 | Agreed pilot parts such as tower/unit/bedroom/bed and resident data plus validation. Output: early flow testable in development/staging. |
| Sprint 2: placement and history | 25–29 January 2027 | Next priority flow: placement, duplicate-placement prevention, transfer or move-out within scope, basic occupancy report; code review and testing. Output: pilot candidate in staging. |
| Staging deploy and test preparation | Around 29 January 2027 | Deploy candidate to staging, prepare test roles/accounts and approved data, draft test scenarios. **Not a production deploy.** |
| System testing and fixes | 1–5 February 2027 | End-to-end flow tests, bugs logged, fixed, retested. |
| UAT and security check | 8–12 February 2027 | Designated users test work scenarios in staging; scope access, privacy, backup/restore, rollback checked; acceptance or blocker list. |
| Go/no-go decision and production deploy | Around 15–17 February 2027 | Deploy only after accepted UAT, critical issues closed, verified backup, and business/technical approval. Otherwise stay in staging. |
| Post-deploy monitoring and closure | 18–26 February 2027 | Monitor issues, data and access; handle pilot bugs; document outcome; decide continue or adjust. |

**Schedule boundaries (from the method):**

- End of January means the **pilot candidate is complete in staging**, not in production.
- Production deployment follows system testing, UAT, and go/no-go approval in February.
- F0 (3–4 pw) and F1 (10–14 pw) are tight for January; scope must be limited to priority core flows. Defer interactive floor plan, drag-and-drop board, WhatsApp, HR integration, and media unless explicitly approved for the pilot.
- No production database change, seed, or migration without approval and verified backup; never replay migrations `0000` or `0001`.
- All dates are indicative and may change with approvals, data availability, and team allocation.

### 3.2 Conflicts found in the documents to update

| Document | Current-state conflict (verified in file) | Required alignment |
| --- | --- | --- |
| `docs/context/12-roadmap.md` | Schedule section uses a `21 December 2026 → end of January 2027` target, gates `G0` before 21 Dec, Scenario A/B with F1 accepted end-February 2027 and F2–F5 through July 2027. It omits 28–30 Dec approval, Jan staging milestone, and Feb testing/UAT/deploy/monitoring. Last verified 16 December 2026. | Keep phases F0–F5 and their indicative effort, but replace the schedule/gates with the December–February sequence from `FINNAL_ROADMAP_METHOD.md`, clarify end-January = staging candidate and February = testing/UAT/deploy, and state that F0 + F1 in January is very tight and limited pilot scope is required. |
| `docs/proposal/06-roadmap-dan-estimasi.md` | Target says development starts 21 December 2026 and ends end-January 2027; lists five phases 0–4; says end-January is realistic only for a limited pilot; no February finishing/testing/deployment plan. Uses "pilot" unexplained. | Rewrite in plain Indonesian around the Hybrid Stage-Gate method and the exact December–February stages, with effort caveats, scope limits, open decisions, and the January-candidate/February-testing-deploy distinction. Explain "uji coba terbatas". |
| `docs/06-roadmap-pengembangan.md` | Superseded index dated 16 Dec; repeats 21 Dec–end Jan target as not approved; does not mention the method or February sequence. | Keep it as a superseded index, but update its summary to point to the method and to the aligned canonical roadmap documents; remove the stale 21 Dec target statement. |

**Scope note:** `docs/proposal/07-outline-presentasi.md` and `docs/proposal/08-pertanyaan-konfirmasi.md` are not among the three documents explicitly authorized for revision. Their slide-13/target phrasing stays untouched in this task; the rebuilt deck reflects `FINNAL_ROADMAP_METHOD.md` and the three updated roadmap documents. This residual inconsistency should be reviewed later under separate authorization.

---

## 4. Rebuild constraints and risks

- **Editable output:** The rebuilt PPTX must contain native editable shapes and text, with matching PDF; use PPT Master's SVG→PPTX pipeline and Microsoft PowerPoint PDF export, not flat images.
- **No invented evidence:** Keep labeled blank screenshot frames on slides 6 and 12. No mock UI, invented metrics, costs, dates, approvals, or completed milestones. Slide 8 targets remain explicitly labeled proposals.
- **Status clarity:** Footer and key slides must distinguish "Kondisi saat ini (terverifikasi)", "Usulan", and "Perlu konfirmasi"; do not overuse chips or remove caveats.
- **Terminology:** Use "uji coba terbatas" instead of unexplained "pilot"; explain hierarchy terms on first use; avoid unexplained "drag-and-drop", "CSV/XLSX", "API" on slides (plain equivalents in copy, details in notes).
- **Fonts:** Use installed fonts only. Calibri is verified available and previously used; keep it for compatibility.
- **Presenter placeholder:** `[Nama presenter]` remains pending company input on the cover.
- **Audience names:** Pak Daddy, Pak Johnny, and Bang Erlang from the task context are not confirmed role assignments; mention at most sparingly in notes, never as established owners.
- **Preservation:** Original `docs/pdf/` files and the possible lock file `~$floor-pitch-deck.pptx` must remain byte-identical. Pre-existing worktree modifications and untracked files must not be altered.

---

## 5. Audit conclusion

The existing deck is a credible first draft, but the rebuilt deliverable should:

1. Replace slide 13 and related notes with the reconciled December–February plan from `FINNAL_ROADMAP_METHOD.md`, clearly separating end-January staging candidate from February testing, UAT, production deployment, and monitoring.
2. Rewrite slide copy in concise, plain Bahasa Indonesia, explaining necessary terms and removing unexplained "pilot"/technical jargon while preserving caveats and blank screenshot frames.
3. Rewrite all 14 speaker notes as a friendly, easy-to-say script with transitions, plain explanations, and at most a respectful, non-committal mention of the named audience members.
4. Rebuild the visual system as one cohesive light FLOOR system (blue accent, white/neutral surfaces, larger type, consistent margins, varied compositions, clear timeline/process visuals) without dark-cover clash, overflow, or tiny body copy.
5. Produce the new editable PPTX and matching PDF in `docs/presentation/`, verify every rendered slide, and confirm the original files and unrelated repository work remain untouched.
