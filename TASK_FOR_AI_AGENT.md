# Role & Mission
Act as a product strategist and technical documentation architect. Reorganize and improve DormFlow’s documentation so PT Four Best Synergy can understand the proposal, while OpenCode and future developers have a separate, detailed English project context.

This is a planning/documentation task only. Do not implement features, alter application code, configure tools, or change any non-Markdown files.

# Project Context
- Repository: `C:\Dev\web\dormflow-management-system`
- Proposal: `docs/proposal/` in Indonesian, written for company readers, including non-technical readers.
- Developer/AI context: `docs/context/` in English, detailed and actionable.
- Root `README.md` and developer-facing docs outside `docs/proposal/` must be in English.
- The project is not approved by the company and development has not started. Do not imply company approval or confirmed requirements.
- The proposed schedule is a possible start on December 21, 2026, with a target completion by January 31, 2027. Treat this as unconfirmed and assess feasibility.
- Current stack is reported as Next.js, React, TypeScript, Supabase/PostgreSQL, and Drizzle. Proposed stack includes React/Vite, Laravel API, Neon or on-premises PostgreSQL, and Cloudinary. Verify current facts and label future choices as proposals.
- Credentials were included in the request. Do not repeat, use, or save them. Recommend revoking/rotating exposed credentials.

# Phase 1 — Discovery and Plan
1. Check Git status and preserve existing work. Read applicable `AGENTS.md` instructions.
2. Inventory and read relevant Markdown under `docs/`, including:
   - `docs/proposal/01-ringkasan-eksekutif.md` through `07-outline-presentasi.md` and `README.md`
   - `docs/context/00-product-context.md` through `12-roadmap.md` and `README.md`
   - Existing numbered concept docs, technical docs, `README.md`, and `docs/DESIGN_SYSTEM.md`
3. Inspect relevant source/schema only to verify current-state facts. Do not claim to have read every line of unrelated code.
4. Separate verified facts, user-provided assumptions, proposals, and questions requiring company confirmation.
5. Present a concise audit and file plan before editing: contradictions/duplication, canonical document structure, files to change, risks, and validation approach.

# Phase 2 — Improve Documentation

## Company proposal: `docs/proposal/`
Rewrite and organize the proposal as a complete, easy-to-follow story in plain Indonesian:
- Executive summary and project status.
- Company problem, background, objectives, scope, expected benefits, success measures, and risks.
- Proposed features and how each would help users.
- Roles, responsibilities, permissions, and user journeys.
- Proposed data concepts and readable ERD.
- Hosting and integration options, explained without unnecessary technical jargon.
- Roadmap, estimates, dependencies, and presentation outline.

Use clear headings, short paragraphs, lists, tables, and diagrams where helpful. Avoid internal legacy-code explanations, difficult terms, repetition, and scattered discussion. Do not include unresolved questions in these proposal documents. Do not use clickable links or URLs in proposal files; refer to related documents by filename only, because these files will be exported to PDF.

Move every open decision, assumption needing validation, and stakeholder question into a dedicated Indonesian file such as `docs/proposal/08-pertanyaan-konfirmasi.md`. Keep it out of the main proposal narrative. The proposal README may list filenames as plain text, not hyperlinks.

## Developer/AI context: `docs/context/`
Maintain detailed English documentation covering product context, PRD, roles/permissions, flows, business rules, proposed architecture and tech decisions, API contracts, database/ERD, migration/seed strategy, integrations, media lifecycle, design system, and roadmap. Clearly distinguish verified current state from proposed future state. Include implementation constraints and acceptance criteria useful to future coding agents.

Create or revise a concise root `AGENTS.md` with repository conventions, safe discovery and verification requirements, security rules, and a clear statement that planning docs do not authorize unapproved implementation.

## Existing docs and README
- Make `README.md` an English entry point that states the project is currently a proposal, links to the canonical proposal/context indexes, and does not misrepresent proposed technology as implemented.
- Resolve duplication and contradictions among existing numbered docs, `PRD.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API_CONTRACTS.md`, `DESIGN_SYSTEM.md`, `MEDIA_CLOUDINARY.md`, and `ROADMAP_TASKS.md`. Keep one canonical source per topic and convert redundant files into concise English indexes or clearly labeled legacy references.
- Keep historical plans/reports intact unless changing them is essential to remove an active contradiction.

# Design System
Use `src/styles/Kodama-Grove.css` as the source of truth for actual color and design tokens. Review `https://www.shadcn.io/theme/kodama-grove` and the existing `docs/DESIGN_SYSTEM.md` and `C:\Dev\Web\gsk\gsk-web\DESIGN.md` as references only. Create a detailed DormFlow design guide in English that accurately documents the CSS tokens and adapts the “Warm & natural / Kodama Grove — Lime on Olive” direction without copying GSK branding or inventing values.

# Content and Safety Rules
- Company-facing proposal: Indonesian, non-technical, concise but sufficiently complete.
- Developer/AI documentation outside `docs/proposal/`: English, precise, structured, and implementation-oriented.
- Do not invent company policies, integrations, legal requirements, infrastructure, budgets, or approval decisions.
- Treat housing details and dates from the user as assumptions until confirmed.
- The company has not approved the project; label decisions accordingly.
- Only create or edit `.md` files. Do not change source, CSS, configuration, dependencies, database, or credentials.

# Acceptance and Verification
- Proposal documents explain the concept from problem through outcomes and roadmap without embedded confirmation questions or clickable links.
- All confirmation questions are collected in the dedicated proposal questions file.
- Developer/AI context is English, detailed, internally consistent, and clearly separates current facts from proposals.
- Design documentation matches verified CSS tokens.
- Cross-references and filenames are consistent; Mermaid diagrams and Markdown render correctly.
- Review `git diff`, rescan changed Markdown, and verify that only `.md` files changed. Report exact files and checks; do not claim unverified company facts.

# Final Report
Summarize the audit, canonical document structure, files created/updated, key assumptions and company questions, validation results, and confirmation that no non-Markdown files or application code were changed.