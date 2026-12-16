# Database — Superseded Index

**Status:** superseded. This file is no longer canonical.
**Superseded:** 16 December 2026.

The former Indonesian database document has been replaced by:

- [context/07-database.md](context/07-database.md) — verified live schema, proposed model, indexes, and constraints (English).
- [context/08-migration-seed.md](context/08-migration-seed.md) — baseline, expand/backfill/contract, verification, rollback, and seed policy.
- [proposal/04-model-data.md](proposal/04-model-data.md) — conceptual data model for management (Indonesian).

**Critical:** never replay migrations `0000`/`0001`; they create objects that do not exist in the live database. Do not run migrations or seeds without explicit approval.

Git history preserves the earlier revision.
