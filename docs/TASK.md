# Role and Mission
Act as a product analyst, solution architect, documentation specialist, and Mermaid API skill user. Deeply review DormFlow and prepare a detailed, human- and AI-friendly Indonesian concept for its proposed evolution at PT Four Best Synergy.

This is a concept and documentation task, not implementation. Do not change source code, application configuration, dependencies, database schema/data, or non-Markdown files. Markdown documentation and the user’s Mermaid cloud diagrams are the only permitted changes.

# Context and References
- Repository: `C:\Dev\Web\dormflow-management-system`
- Review all Markdown in `docs`, especially `01-consep-dan-ringkasan-eksekutif.md` through `07-outline-presentasi.md`, and `README.md`.
- Review relevant source/schema only to verify current behavior; inspect every relevant file, but do not claim to have read every line of unrelated code.
- Current stack is reported as Next.js, React, TypeScript, Supabase, and Drizzle. Verify it in the repository.
- Proposed future stack: React/Vite/TypeScript, Tailwind/shadcn, React Router, Zustand, TanStack Query/Form, Zod, Ky; Laravel API with appropriate authentication; PostgreSQL/Neon or on-premises; Cloudinary. These are proposals, not implemented or approved.
- Reference repos/docs: `https://github.com/Ahmad-Yu2up-Ar-Raf/mess-management-system`, `https://github.com/Ahmad-Yu2up-Ar-Raf/umkm-catering-system`, `C:\Dev\Web\gsk\gsk-web\DESIGN.md`, `C:\Dev\Web\gsk\gsk-web\src\styles\index.css`, and `https://github.com/Ahmad-Yu2up-Ar-Raf/umkm-catering-system/tree/main/frontend/docs`. Use as read-only references; do not copy GSK branding or assume reference architecture is automatically right.
- Domain context: the company leases apartment units across multiple towers for employees and interns. A unit commonly has up to two bedrooms, with up to four residents per bedroom and bunk beds. Verify these as user-provided assumptions, not company policy.
- Proposed features include room facilities/rules/duty rosters/room leaders; scheduled move-in/out and transfers; interactive reusable 2D room layouts; spreadsheet import; drag-and-drop assignment views; Cloudinary galleries; maintenance/problem reports with status tracking and possible WhatsApp notifications.
- Mermaid skill/API is reportedly configured globally. Use the installed skill and existing secure authentication only. Do not access credentials from files or repeat any secrets. Credentials previously shared must be treated as exposed and rotated.

# Phase 1 — Discovery, Audit, and Brainstorming
1. Check Git status and preserve existing work. Read applicable `AGENTS.md` instructions and inventory available relevant skills; use brainstorming/writing skills and the Mermaid API skill only if actually available.
2. Read the existing docs and README in full. Verify current stack, entities, relations, routes, and implemented features from relevant repository files. Compare docs with code and flag stale, conflicting, or unsupported claims.
3. Inspect the reference materials read-only. Separate verified facts, user assumptions, proposals, and decisions needing company confirmation.
4. Analyze the domain carefully: distinguish tower/building, leased apartment unit (“mess”), bedroom/room, and bed/occupancy. Propose a coherent model that respects assignment history and capacity; do not silently conflate these concepts.
5. Write a concise audit and concept plan in Indonesian under `docs/reports/analysis` and `docs/plan` before revising documentation. Do not edit code or other non-Markdown files.

# Phase 2 — Documentation Design
Revise and expand the existing concept documents in Indonesian, using simple language understandable to non-technical managers. Clearly label content **Kondisi saat ini (terverifikasi)**, **Usulan**, or **Perlu konfirmasi**.

Update the existing numbered documents and README as appropriate, and create these Markdown guides if useful and consistent with repository conventions: root `AGENTS.md`; `docs/PRD.md`; `docs/ARCHITECTURE.md`; `docs/API_CONTRACTS.md`; `docs/DATABASE.md`; `docs/MEDIA_CLOUDINARY.md`; `docs/DESIGN_SYSTEM.md`; and `docs/ROADMAP_TASKS.md`. Avoid duplicate competing sources of truth: make the numbered docs or new guides clearly canonical and link related documents.

Cover:
- Executive concept, background, company problem, objectives, scope, benefits, risks, success measures, and presentation outline.
- User roles, responsibilities, permission matrix, functional/non-functional requirements, business rules, edge cases, exclusions, and open questions.
- User flows for each role, including room assignment/transfer, move-in/out expiration, maintenance reports, imports, and integration review.
- A proposed ERD with entities, fields, constraints, relationships, assignment history, and assumptions. Include Mermaid source in Markdown.
- Feature analysis and prioritization for the listed ideas, with MVP/later phases, dependencies, risks, acceptance outcomes, and sensible additional suggestions grounded in this company’s accommodation context.
- Proposed frontend/backend architecture, API contracts, auth, state ownership, validation, error handling, migrations, backups, security, employee API integration, and hosting comparison (cloud, on-premises, hybrid). Do not present choices as approved.
- Cloudinary media flow and lifecycle; import preview, validation, duplicate handling, and error reporting; drag-and-drop accessibility and confirmation; maintenance workflow and WhatsApp notification options/cost/privacy considerations.
- A distinct DormFlow design system inspired by the supplied GSK reference, not copied 1:1. Describe brand direction, palette, typography, layout, components, accessibility, and responsive behavior without editing CSS.
- Roadmap and management-ready slide outline.

Write all documentation in Indonesian, with clear headings, tables, diagrams, cross-links, and concise definitions. Do not invent company policies, API details, legal requirements, budgets, or infrastructure facts. Keep all exposed secrets out of files; recommend rotation without repeating values.

# Mermaid Cloud Deliverables
Create two Mermaid cloud diagrams using the installed official skill: a proposed ERD and a role-based user flow. Use the existing Mermaid workspace/project `WORK` and account only if the authenticated skill confirms access. Name the diagrams clearly for DormFlow and verify they are visible in the dashboard.

The user authorizes creating these two diagrams, but not unrelated edits, sharing, or extra projects. Check the skill’s supported operations and credit cost first. Do not expose credentials. If a diagram operation has an unknown cost or exceeds one credit per diagram, stop before that operation and report the cost/approval needed. Do not claim cloud creation succeeded unless verified.

# Scope and Safety
- Only edit/create Markdown files inside the repository and the two explicitly requested Mermaid cloud diagrams.
- Do not modify application code, config, dependencies, database, or non-Markdown files.
- Do not paste, read, or use credentials from project files or chat.
- Do not make company decisions on behalf of management; clearly list decision questions.
- Preserve existing user changes and avoid unrelated documentation churn.

# Verification and Acceptance
- Rescan all changed Markdown and relevant instructions; check links, Mermaid syntax, consistency, and Indonesian language.
- Review Git diff to ensure only Markdown files changed; report Mermaid cloud changes separately.
- Verify diagrams through the Mermaid skill/dashboard where authorized.
- Acceptance requires a coherent current-vs-proposed concept, roles/permissions, flows, ERD, architecture/hosting analysis, design system, prioritized roadmap, presentation outline, and explicit open questions.
- Report commands/actions and exact results. Mark unavailable tools or incomplete checks honestly.

# Final Report
Summarize the audit, documents created/updated, current/proposed distinctions, Mermaid diagram status and credits, files intentionally untouched, verification results, assumptions, and decisions PT Four Best Synergy must confirm.