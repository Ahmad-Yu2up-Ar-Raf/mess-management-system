# Role & Mission
Act as a product strategist, software architect, and documentation specialist. Reorganize and substantially improve DormFlow’s project documentation so company stakeholders can understand the proposal and OpenCode can use a separate, detailed technical context.

This is a documentation-only task. Do not implement the application, change configuration, install tools, or modify any non-Markdown file.

# Project Context
- Repository: `C:\Dev\web\dormflow-management-system`
- Company: PT Four Best Synergy. The project is a proposal and has not been approved or verified by the company. Do not imply otherwise.
- The user reports that the company currently lacks a system for managing employee/intern accommodation. Treat this as a user-provided claim, not independently verified fact.
- Current stack is reported as Next.js, React, TypeScript, Supabase/PostgreSQL, and Drizzle. Verify it against the repository.
- Proposed future stack: React/Vite/TypeScript, Tailwind/shadcn, React Router, Zustand, TanStack Query/Form, Zod, Ky, Laravel API, PostgreSQL/Neon or on-premises hosting, and Cloudinary. Treat every choice as proposed and compare alternatives rather than presenting it as approved.
- Proposed schedule: development may begin December 21, with a completion deadline at the end of January 2027. Treat these dates as user-provided targets and identify feasibility, dependencies, and approval risks.
- Read the existing source only as needed to establish verified current-state facts. The goal is to define the future product, not document internal legacy implementation details for company readers.

# Security and Scope
Credentials, including a database connection secret, were exposed in the request. Do not repeat, use, or save them. Recommend revoking/rotating exposed credentials. Never include secrets in Markdown, logs, or the final response.
Only create or edit `.md` files. Do not edit source code, CSS, JSON, YAML, lockfiles, databases, credentials, or other file types. Read `src/styles/Kodama-Grove.css` as reference only.

# Phase 1 — Discovery and Planning
1. Check Git status and preserve all existing work. Read applicable `AGENTS.md` instructions.
2. Inventory Markdown files under `docs`, the root `README.md`, and the relevant repository structure. Read the listed concept documents, `README.md`, current `docs/DESIGN_SYSTEM.md`, and relevant project/schema files.
3. Separate verified current-state facts from assumptions, proposed product decisions, and questions requiring company confirmation.
4. Inspect `src/styles/Kodama-Grove.css` and research `https://www.shadcn.io/theme/kodama-grove` for the selected “Warm & natural / Kodama Grove — Lime on Olive” design direction. Derive design documentation from the actual CSS values; do not invent tokens or copy branding from `C:\Dev\Web\gsk\gsk-web\DESIGN.md`.
5. Inspect the supplied UMKM Catering reference repository/docs read-only for documentation structure only. Do not blindly copy its architecture.
6. Before editing, present a concise audit and file plan: exact files reviewed, conflicts/duplication, proposed canonical document structure, assumptions, risks, and files to change. Then proceed with documentation work.

# Phase 2 — Documentation Deliverables
Create or revise Markdown files only.

## A. Company-facing proposal — Indonesian
Place the complete, coherent proposal in `docs/proposal/`. Use clear, concise Indonesian that non-technical company readers can understand. Avoid unnecessary legacy implementation terms such as internal meanings of “Mess” and “Room”; introduce business concepts simply and consistently.

Cover, in a logical order:
- Executive overview, background, current problem, proposed solution, objectives, expected benefits, scope, exclusions, success measures, and risks.
- User roles, responsibilities, permissions, and end-to-end flows.
- Features: accommodation/unit and employee assignment; facilities and rules; room leaders and duty schedules; scheduled move-in, move-out, and transfers; interactive reusable room layouts; spreadsheet import; drag-and-drop assignment view; asset/photo gallery; maintenance/problem reporting and status tracking; and optional WhatsApp notifications.
- For each feature, explain the user need, simple workflow, business rules, dependencies, priority, and acceptance outcome.
- Proposed data relationships/ERD, using readable Mermaid diagrams where useful, with simple explanations rather than implementation-heavy detail.
- Hosting options (cloud, on-premises, hybrid), employee-system integration, privacy/security considerations, and tradeoffs.
- Prioritized roadmap, estimates with assumptions and approval gates, and a presentation outline for company stakeholders.

## B. OpenCode/developer context — English
Place detailed AI- and developer-facing Markdown in `docs/context/`. Include:
- Product context and authoritative terminology.
- PRD, roles/permissions, business rules, edge cases, user flows, and acceptance criteria.
- Proposed architecture and technology decisions, explicitly labeling unresolved choices.
- API contracts, database/ERD proposal, migration and seed strategy, integration boundaries, security, authentication, media lifecycle, and error-handling expectations.
- A technical design-system guide derived from the verified Kodama Grove CSS variables.
- Development roadmap with dependencies, milestones, verification gates, and risks.

Create a root `AGENTS.md` in English with concise repository guidance, discovery requirements, safe documentation-only constraints, and instructions to treat `docs/context/` as planning context rather than permission to implement unapproved features.

## C. Existing documentation and README
- Update the root `README.md` in English as a concise entry point with project status, verified current stack, proposal links, developer-context links, and a warning that the proposed future stack is not yet implemented.
- Review existing root-level and `docs/` Markdown, including the numbered concept files and `API_CONTRACTS.md`, `ARCHITECTURE.md`, `DATABASE.md`, `DESIGN_SYSTEM.md`, `MEDIA_CLOUDINARY.md`, `PRD.md`, and `ROADMAP_TASKS.md`.
- Establish a clear canonical source for each topic and prevent contradictory duplicate documents. Where legacy documents remain, make them concise English indexes or clearly mark/archive their status in Markdown without deleting history unnecessarily.
- Keep proposal documents in Indonesian; maintained developer/agent documentation outside `docs/proposal/` must be in English. Do not bulk-rewrite unrelated historical reports unless required to prevent an active contradiction.

# Documentation Quality Rules
- Label statements as **Verified current state**, **Proposal**, or **Needs company confirmation**.
- Do not invent company policies, employee API details, legal requirements, budgets, infrastructure, or approval decisions.
- Distinguish apartment/building, leased unit, bedroom, bed, resident, and assignment history. Validate capacity assumptions with stakeholders.
- Avoid filler and repetition. Use consistent terms, cross-links, tables, and Mermaid diagrams that render correctly.
- Cite authoritative sources for time-sensitive technology claims, recording source and access date. Clearly distinguish estimates from commitments.
- Scan Markdown for exposed credentials. Redact secrets only in Markdown files; never disclose their values. Report any suspected exposure outside Markdown without reproducing it.

# Acceptance and Verification
- Proposal documents tell a complete, understandable story from problem and objectives through features, roles, flows, data concepts, hosting options, roadmap, and presentation.
- English context documents provide sufficient, internally consistent detail for future agents and developers without implying approval to build.
- Design documentation matches the actual Kodama Grove CSS variables and remains distinct from the GSK brand.
- README and `AGENTS.md` clearly link to canonical documents.
- Only `.md` files are changed. Review `git diff`, validate links and Mermaid syntax, rescan changed Markdown, and report exact files and checks.
- Do not claim company requirements or technical choices are verified if they are not.

# Final Report
Summarize the audit, files created/updated, canonical document structure, verified facts versus proposals, key company questions, security actions recommended, validation performed, and confirmation that no non-Markdown files or application code were changed.