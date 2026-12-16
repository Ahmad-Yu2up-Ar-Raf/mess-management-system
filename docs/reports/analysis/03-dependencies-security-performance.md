# Dependency, Security & Performance Audit

**Project:** Floor — Mess Management System  
**Audit date:** 2026-12-04  
**Environment:** Windows 11, Node `v24.19.0`, npm `12.0.2`, lockfile v3 (786 entries)  
**Authority:** `package.json`, `package-lock.json`, `npm audit`, `npm outdated`, `npm ls`, live Supabase measurements (see `02-database-audit.md`)

## 1. Reproduction

| Check           | Command                | Result                                                         |
| --------------- | ---------------------- | -------------------------------------------------------------- |
| TypeScript      | `npx tsc --noEmit`     | PASS, 0 diagnostics                                            |
| Lint            | `npm run lint`         | PASS, 0 errors, 22 warnings                                    |
| Audit           | `npm audit`            | 27 advisories: 2 critical, 13 high, 8 moderate, 4 low          |
| Install scripts | `npm install` (npm 12) | 3 blocked: `esbuild@0.18.20`, `esbuild@0.25.4`, `sharp@0.33.5` |
| Outdated        | `npm outdated`         | 55 packages behind; several majors                             |

npm 12 blocks dependency lifecycle scripts unless the exact package/version is listed in `package.json` `allowScripts`. This is a deliberate npm 12 supply-chain default, not a project misconfiguration. The blocked `esbuild` and `sharp` scripts are legitimate native/binary setup steps and must be explicitly approved after upgrading to the versions that will actually be installed.

## 2. Deprecated package chains (verified with `npm ls`)

| Deprecated package                                               | Parent chain                                                | Root cause                                           | Resolution                                                                                                                                                                                      |
| ---------------------------------------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | ------------------------- |
| `@esbuild-kit/esm-loader@2.6.5`, `@esbuild-kit/core-utils@3.3.2` | `drizzle-kit@0.31.1`                                        | Drizzle Kit still ships the deprecated config loader | Upgrade `drizzle-kit` to `0.31.11` (still declares it); force nested `esbuild` to a patched version with an override; the advisory is the nested `esbuild` dev-server issue, not the loader API |
| `esbuild@0.18.20`                                                | `@esbuild-kit/core-utils`                                   | Pinned by deprecated loader                          | `overrides.esbuild` → patched 0.25+ line; verify `drizzle-kit` commands still start                                                                                                             |
| `esbuild@0.25.4`                                                 | `drizzle-kit@0.31.11`, `tsx`                                | Old patch line / blocked script                      | Resolve one modern version through override and approve its script                                                                                                                              |
| `glob@7.2.3`, `inflight@1.0.6`                                   | `exceljs@4.4.0` → `archiver@5.3.2` → `archiver-utils@2.1.0` | ExcelJS 4.4 still uses Archiver 5                    | No newer ExcelJS release; keep parent, document transitive deprecation. Not reachable from untrusted input in normal use                                                                        |
| `rimraf@2.7.1`, `fstream@1.0.12`                                 | `exceljs` → `unzipper@0.10.14` → `fstream`                  | Same ExcelJS dependency tree                         | Keep; no compatible ExcelJS upgrade exists. Do not replace ExcelJS (out of scope)                                                                                                               |
| `lodash.isequal@4.5.0`                                           | `exceljs` → `fast-csv@4.3.6` → `@fast-csv/format`           | Same                                                 | Keep; document                                                                                                                                                                                  |
| `uuid@8.3.2`                                                     | `exceljs@4.4.0`                                             | ExcelJS pins `^8.3.0`                                | `overrides.uuid` → `^11.1.1`; verify CJS `require('uuid')` export used by ExcelJS works                                                                                                         |
| `tmp@0.2.5`                                                      | `exceljs@4.4.0`                                             | ExcelJS pins `^0.2.0`                                | `overrides.tmp` → `^0.2.7`                                                                                                                                                                      |
| `cross-spawn@7.0.6`                                              | `eslint@9.23.0`                                             | Vulnerable patch line                                | Upgrade ESLint within 9.x (resolves `^7.0.6` to 7.1.2)                                                                                                                                          |
| `sharp@0.33.5`                                                   | `next@15.2.4` optional dependency                           | Old Next pin                                         | Next 15.5.29 accepts `^0.34.3                                                                                                                                                                   |     | ^0.35.5`; resolves 0.35.6 |

## 3. Advisory matrix and fix strategy

| Severity | Package                                                                                            | Direct? | Fix                                                                                                         |
| -------- | -------------------------------------------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------- |
| critical | `next`                                                                                             | yes     | `next@15.5.29` (audit-provided compatible fix; image-optimization advisories)                               |
| critical | `cross-spawn`                                                                                      | no      | ESLint 9.x upgrade → 7.1.2                                                                                  |
| high     | `drizzle-orm`                                                                                      | yes     | `drizzle-orm@0.45.4`                                                                                        |
| high     | `zod`                                                                                              | yes     | `zod@4.6.7` (advisory fixed in 4.6.6+)                                                                      |
| high     | `sharp`                                                                                            | no      | `next@15.5.29` + resolved `sharp@0.35.6`                                                                    |
| high     | `postcss`                                                                                          | no      | `overrides.postcss` → latest 8.5.x if Next's pin remains vulnerable after install                           |
| high     | `tmp`, `uuid`                                                                                      | no      | `overrides.tmp`, `overrides.uuid`                                                                           |
| high     | `brace-expansion`, `flatted`, `js-yaml`, `minimatch`, `nanoid`, `picomatch`, `source-map-js`, `ws` | no      | `npm audit fix` (non-force) after direct upgrades; add overrides only if a parent pins the vulnerable range |
| moderate | `drizzle-kit` / `@esbuild-kit/*` / `esbuild`                                                       | yes/no  | `drizzle-kit@0.31.11` + `overrides.esbuild`                                                                 |
| moderate | `exceljs`                                                                                          | yes     | No fixed release; override `uuid`/`tmp`, document residual                                                  |
| moderate | `ajv`, `@humanfs/node`                                                                             | no      | `npm audit fix` / lockfile refresh                                                                          |
| low      | `eslint`, `@eslint/plugin-kit`, `@supabase/auth-js`, `@supabase/supabase-js`                       | yes/no  | ESLint 9.x, `@supabase/supabase-js@2.120.0`                                                                 |

Target selection is intentionally conservative:

- `next@15.5.29` — latest patched 15.x. Next 16.5.0 is a major framework migration (async APIs, caching semantics, config changes) and is not justified for a dormant app; the audit itself offers 15.5.29 as the non-major fix.
- React `19.3.1` — latest 19.x patch line, compatible with Next 15.
- `@tanstack/react-table@9` — major API rewrite; keep 8.x (already latest 8.21.3). No advisory.
- ESLint 10 / TypeScript 7 — major toolchain jumps; keep ESLint 9.39.x and TypeScript 5.x.
- `@stepperize/react@9`, `react-day-picker@10`, `@hookform/resolvers@7`, `lucide-react@1`, `motion@14`, `postgres@4`, `dotenv@18` — majors with no security driver; do not upgrade.
- `@diceui/checkbox-group@1.0.1` — major, no security driver; keep 0.7.2.
- Minor/patch upgrades are allowed only when they are in-range or verified compatible (`nuqs`, Radix, Supabase, Drizzle, Recharts, forms, Tailwind).

Planned direct upgrades:

```text
next 15.2.4 -> 15.5.29                 eslint-config-next 15.2.4 -> 15.5.29
react/react-dom 19.1.0 -> 19.3.1      @types/react* latest 19.3.x
drizzle-orm 0.43.1 -> 0.45.4          drizzle-kit 0.31.1 -> 0.31.11
zod 3.24.2 -> 4.6.7                   @supabase/supabase-js 2.49.4 -> 2.120.0
@supabase/ssr 0.6.1 -> 0.12.7         nuqs 2.4.3 -> 2.10.3
recharts 3.0.0 -> 3.11.3              @hookform/resolvers 5.0.1 -> 5.2.x (5.x only)
eslint 9.23.0 -> 9.39.x               tailwindcss/@tailwindcss/postcss 4.1.0 -> 4.3.5
```

Zod 4 is a breaking schema API. Migration is mandatory because 3.24.2 is in the vulnerable range. All schemas under `src/lib/validations` must be reviewed for removed/changed APIs; `z.string().email()` etc. remain supported.

Supabase SSR 0.12 requires `@supabase/supabase-js ^2.114`, so the pair is upgraded together. Cookie APIs are stable across this range; re-verify sign-in/sign-out and middleware refresh.

## 4. Install-script policy

- npm 12 default: dependency scripts are blocked unless approved; `ignore-scripts` is `false`.
- Correct remediation: after installing final versions, run `npm install-scripts ls`, review the list, then `npm install-scripts approve esbuild sharp` (writes pinned `allowScripts` entries to `package.json`).
- Do **not** use `dangerously-allow-all-scripts` or a global blanket allow.
- `npm rebuild` for the approved packages verifies the binaries load; then run `next build` (sharp) and `drizzle-kit`/`tsx` (esbuild).

## 5. Performance trace (measured baseline)

Warm local dev server, `curl` time-to-last-byte on 2026-12-04:

| Route                | Baseline    |
| -------------------- | ----------- |
| `/sign-in`           | 0.41–0.53 s |
| `/dashboard`         | 1.34–1.42 s |
| `/dashboard/mess`    | 1.20–1.32 s |
| `/dashboard/employe` | 1.36–1.51 s |

Database measurements (`02-database-audit.md`): ~300 ms cold connect, ~22–27 ms per query round-trip, sub-0.1 ms execution on current rows. Supabase Auth `getUser()` measured ~250–400 ms per call.

### Root causes, ordered by impact

1. **Triple auth waterfall.** Middleware calls `supabase.auth.getUser()` for nearly every request; dashboard layout calls `getUser()`; every dashboard page calls `getUser()` again. That is up to three sequential Auth network calls per navigation. React `cache()` does not deduplicate across middleware/page boundaries. Fix: request-level memoization via React `cache()` in `src/queries/user.ts`, keep the middleware refresh (required by `@supabase/ssr`), remove duplicate page-level calls where layout data is sufficient, and avoid an Auth call on public routes.
2. **Layout profile query after auth.** `dashboard/layout.tsx` awaits `getProfiles()` (an unnecessary transaction wrapping a single-row select) before rendering. Fix: plain indexed select on `profiles.id`, keep the cache tag, and reuse the layout result in the page where possible.
3. **No hot-path indexes.** Only PK/unique indexes exist. `user_id`, `rooms.mees_id`, `employes."roomId"`, status/gender/created_at filters and the trigger recounts all sequentially scan. Fix: idempotent `CREATE INDEX IF NOT EXISTS` set; triggers benefit immediately (every employee insert recounts a room; every room insert recounts a mess).
4. **Sequential queries inside explicit transactions.** Read-only query modules wrap independent selects in `db.transaction()`, which serializes them on the single `postgres-js` connection (`max: 1`). Several modules already use `Promise.all`, but still inside the transaction. Fix: remove read-only transactions; run independent reads with `Promise.all` on the pool. Keep transactions only for multi-write invariants.
5. **Onboarding action.** `updateProfile` performs auth + update + four `revalidateTag` calls while `unstable_noStore()` disables caching; debug `console.log` calls serialize full input/profile rows in dev. Fix: remove logs, keep auth, one indexed `UPDATE ... RETURNING`, revalidate the precise tags actually consumed (`user-${id}`, `profile`, `user-profile`), and avoid `unstable_noStore` when the cache tags already provide freshness.
6. **Caching key/tag drift.** Query keys include `JSON.stringify(input)` and user IDs; mutation tags revalidate generic names (`counts`) that no query declares, while some queries declare tags no mutation invalidates. Fix: align tags with consumers using a small shared tag helper, or document the mapping. Avoid larger revalidation than needed.
7. **Connection strategy.** Direct port 5432 with `max: 1` is acceptable locally but creates headroom problems under concurrent requests and may be IPv6-only from some hosts. Keep `prepare: false` (Supavisor transaction compatibility) and make the pool size configurable; document the pooler (6543) alternative rather than switching blindly. Measure both.
8. **Server/client boundary.** Data-table modules fetch counts and rows in separate round-trips; some pages fetch the same counts twice (page + table). Fix only where measured: reuse existing cached functions, dedupe with React `cache()`, and avoid adding new abstractions.
9. **Date-alias bug (correctness, not speed).** `getCountsByDate` groups mess/rooms by `dateSql`/`dateSqlroom` but selects `dateSql` (employee alias), so mess/room series dates can be wrong. Fix to select each table's own alias.
10. **Unscoped mutations (security).** `updateMess`, `deleteMess`, `updateRoom`, `deleteRoom`, `updateEmploye`, `deleteEmploye`, and bulk variants filter only by `id`/`ids`, not `user_id`. Drizzle connects as the `postgres` superuser, so RLS does not protect these paths. Fix: add `eq(table.userId, user.id)` to every update/delete predicate; never trust IDs from the client.

## 6. Risks & rollback

| Change                                                     | Risk                                           | Mitigation                                                                          |
| ---------------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------- |
| Next 15.5.29                                               | Minor API drift                                | Patch-level; run build + full route QA. Revert package/lock only if build breaks    |
| Zod 4                                                      | Schema API breaks at compile/runtime           | Typecheck drives migration; add focused parse tests via existing forms              |
| Supabase SDK/SSR                                           | Cookie/session behavior                        | Manual sign-in/out QA; no auth data changes                                         |
| Dependency overrides (`uuid`, `tmp`, `esbuild`, `postcss`) | Runtime incompatibility in ExcelJS/Drizzle Kit | Exercise Excel export and `drizzle-kit` commands; remove an override if it breaks   |
| Index creation                                             | Write amplification, migration drift           | `IF NOT EXISTS`, additive only, no drops; commit script + document                  |
| Seed writes                                                | Existing data collision                        | Idempotent upsert by stable unique name; preserve existing rows; verify owner first |
| Tag changes                                                | Stale UI after mutations                       | Revalidate the exact tags used by consumers; QA create/edit/delete                  |
| Connection/pool changes                                    | Exhaustion or transaction-mode incompatibility | Keep `prepare: false`; measure; configurable env                                    |

## 7. Deferred / intentionally not changed

- ExcelJS transitive deprecated chain (no fixed release).
- `@tanstack/react-table` 9, Next 16, ESLint 10, TypeScript 7, and other majors with no security driver.
- Live RLS policies (security-sensitive; app-level scoping is added instead).
- Drizzle migration journal replay (drifted; `beds` absent live). Indexes are applied by an idempotent script and documented.
