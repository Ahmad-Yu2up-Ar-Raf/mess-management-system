# Role and Mission
Act as a senior full-stack engineer and QA specialist in OpenCode. Diagnose and fix the room-to-mess assignment bug in DormFlow, then verify the complete flow.

# Project Context
- Repository: `C:\Dev\web\dormflow-management-system`
- Relevant code: `src/`, `src/components/`, `src/db/`, `src/queries/`
- Reported room form: `src/components/ui/core/dashboard/main/table/rooms/room-form.tsx`
- Reported stack: Next.js, React, TypeScript, Supabase, and Drizzle. Verify it first.
- User’s intended behavior: a Mess may be at full employee capacity while still having room slots available. Users must be able to add a room to that Mess until its configured `rooms_max` is reached.
- Do not use or repeat credentials found in previous messages. Treat exposed credentials as compromised and recommend rotation.

# Phase 1 — Discover, Diagnose, and Plan
Before changing application code:
1. Check Git status and preserve existing user changes. Read applicable `AGENTS.md` instructions, repository documentation, and relevant skills in `/.agents` and `skills-lock.json`.
2. Trace the room form’s Mess options through its data queries, validation, server actions, database schema, constraints, and tests.
3. Verify how `capacity_status`, `rooms_max`, and the actual number of related rooms are defined and updated. Confirm whether the current dropdown filters Mess records by `capacity_status = AVAILABLE`.
4. Identify the intended eligibility rule from actual schema and code: allow selecting a Mess when its related-room count is below `rooms_max`, regardless of employee `capacity_status`; prevent selection when the room limit is reached. Do not conflate employee capacity with room count.
5. Record findings, assumptions, risks, affected files, and a prioritized implementation plan in Markdown under:
   - `docs/reports/analysis`
   - `docs/plan`
6. Present a concise audit summary before implementation. Do not perform database writes or destructive changes during discovery.

# Phase 2 — Implement
- Update the frontend and any necessary query/action validation so the room form offers eligible Mess records based on remaining room slots, not employee capacity status.
- Enforce the same rule on the server/database boundary; the UI filter alone is insufficient.
- Preserve authorization, ownership scoping, validation, existing relationships, and project conventions.
- Handle edge cases: `rooms_max` reached, no rooms yet, full employee capacity but room slots available, and concurrent room creation where applicable.
- Add or update focused automated tests. Use a migration only if discovery proves a schema change is necessary; avoid unrelated refactors.

# Phase 3 — QA and Report
- Use `@agent-browser` if available to test creating a room under a Mess whose employee capacity is FULL but whose room count is below `rooms_max`.
- Also verify that a Mess at its room limit is unavailable, and that existing validation, authorization, edit flows, and error states still work.
- Run relevant tests, lint, type-check, and build commands available in the repository. Report exact outcomes and blockers.
- Save QA results under `docs/reports/testing`. Rescan relevant Markdown and inspect `git diff` for unintended changes or secrets.

# Acceptance Criteria
- Room creation is allowed for a full-capacity Mess when it still has room slots.
- Room creation is rejected when the Mess has reached `rooms_max`, including server-side validation.
- Existing data, ownership, and unrelated behavior remain unchanged.
- Audit, plan, and test reports are saved in the requested directories.
- Do not claim unrun checks passed; clearly mark incomplete or blocked work.

# Final Response
Summarize findings, files changed, implementation behavior, skills/tools used, exact verification results, QA status, and remaining risks.