# Role & Mission
Act as a senior engineer in OpenCode. Fix how total employee counts are displayed in DormFlow’s Mess and Rooms master-data tables.

# Project
- Repository: `C:\Dev\web\dormflow-management-system`
- Relevant areas: `src/`, `src/components/`, `src/db/`, `src/queries/`
- Reported stack: Next.js, TypeScript, Supabase, Drizzle. Verify it before relying on it.

# Required Discovery
Before editing, check Git status and preserve existing changes. Read applicable `AGENTS.md` instructions and relevant project documentation. Inspect the Mess and Rooms table components, their data queries, relationships, and existing tests. Identify how employee counts are currently calculated and whether they incorrectly use paginated or client-loaded rows.

Write a brief findings and implementation plan to `docs/reports/analysis` and `docs/plan` before changing application code. Use relevant available repository skills; report if none are available.

# Implementation
- Display the exact employee total for each Mess and Room. Never abbreviate counts as `30+`, `1K`, or similar. Formatting with digit separators is fine if the full value remains clear.
- A Mess count must include all employees belonging to that Mess, according to the verified schema and relationships. A Room count must include all employees assigned to that Room.
- Counts must not be limited to the current page, visible rows, or a partial client-side dataset. Use an accurate, efficient count query consistent with existing authorization, ownership, and filtering behavior.
- Preserve existing table layout and responsive usability. Avoid unrelated refactors or database changes unless discovery proves they are necessary.
- Do not use or reproduce credentials from prior messages. Never expose secrets in code, logs, or documentation.

# Acceptance and Verification
Test counts of zero, fewer than 30, more than 30, and a large value; verify Mess and Room counts against their employee relationships. Confirm pagination and filters do not produce misleading totals, and check responsive display. Run relevant tests, lint, type-check, and build where available. Report exact results and any blocked checks.

Rescan relevant Markdown after implementation and review `git diff` for unrelated changes or secrets. Save a concise test report under `docs/reports/testing`.

# Final Response
Summarize findings, files changed, verification results, and remaining limitations. Clearly mark any incomplete checks; do not claim unrun tests passed.