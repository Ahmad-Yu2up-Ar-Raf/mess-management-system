# Floor — Mess and Room Management

Web application for managing mess, rooms, and employee/intern data at PT Four Best Synergy. This repository is the **running application**. Extending it into a fuller accommodation management system is a **proposal** in `docs/` and is **not approved**.

> **Documentation status:** 16 December 2026. Every material claim is labeled **Verified current state**, **Proposal**, or **Needs company confirmation**. Do not treat a proposal as a company decision.
>
> **Naming:** the project and repository are known as **DormFlow** (`dormflow-management-system`). The running application is configured with the name **Floor** (`src/config/index.ts`). "Floor" is used as the working name in these documents; the final product name **needs company confirmation**.
>
> **Warning:** the proposed future stack — React + Vite + TypeScript + Tailwind CSS, shadcn/ui with Base UI, React Router, Zustand, TanStack Query, TanStack Form, Zod, Ky, nuqs, Recharts and shadcn/ui charts, Cloudflare Workers, Better Auth, Neon PostgreSQL with Drizzle ORM, Cloudinary media, and Resend transactional email — is **not implemented** and **not approved**. Laravel is no longer the planned backend. WhatsApp notifications are superseded by the proposed email-via-Resend direction. The verified stack below is what runs today.

---

## 1. Verified current state

| Layer | Technology |
| --- | --- |
| Framework | Next.js `15.5.29` (App Router, Turbopack in development) |
| UI | React `19.3.1`, Tailwind CSS `4.3.5`, Radix/shadcn components, lucide-react |
| Language | TypeScript `5` |
| Database | Supabase PostgreSQL |
| ORM | Drizzle ORM `0.45.4`, Drizzle Kit `0.31.11`, `postgres` driver `3.4.5` |
| Auth | Supabase Auth (`@supabase/ssr` `0.12.7`, `@supabase/supabase-js` `2.120.0`) |
| Validation | Zod `4.6.7`, `nuqs` `2.10.3` |
| Tables and charts | TanStack Table `8.21.3`, Recharts `3.11.3`, dnd-kit, ExcelJS `4.4.0` |
| Backend pattern | Server Components + Server Actions; no separate REST API |

**Data managed:** `profiles`, `mess`, `rooms`, `employes`.

**Not present:** bedrooms, beds, assignment history, move-in/move-out dates, facilities, maintenance, previewed imports, media, audit log, and employee API integration.

**Main routes:**

- `/sign-in`, `/sign-up`, `/getting_started`
- `/dashboard` — metrics and charts
- `/dashboard/mess`, `/dashboard/mess/[id]`, `/dashboard/mess/[id]/rooms`, `/dashboard/mess/[id]/employe`
- `/dashboard/rooms`, `/dashboard/rooms/[id]`, `/dashboard/rooms/[id]/employe`
- `/dashboard/employe`, `/dashboard/analytics`

**Security note:** RLS is enabled on the tables, but the Drizzle connection uses the `postgres` role, which bypasses RLS. Authorization must be enforced in application code, and every query must be scoped by `user_id`. Details: [`docs/context/04-architecture.md`](docs/context/04-architecture.md).

---

## 2. Running the application

### Prerequisites

- Node.js 18.18 or newer
- A Supabase project
- Git

### Steps

```bash
npm install
cp .env.example .env
```

Fill `.env` with the Supabase project credentials. **Never commit credential values.**

```env
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
DATABASE_URL
```

Start the development server:

```bash
npm run dev
```

The application is available at `http://localhost:3000`.

### Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server (Turbopack) |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run lint` | ESLint |
| `npm run db:indexes` | Apply database indexes |
| `npm run db:seed` | Seed data (**writes to the database**) |
| `npm run test:room-eligibility` | Verify the room eligibility rule |

**Migration warning:** `0000` and `0001` create a `beds` table that does not exist in the live database. **Never replay the old migrations.** Create a new baseline from the live schema. Read [`docs/context/08-migration-seed.md`](docs/context/08-migration-seed.md) before touching the database.

---

## 3. Repository structure

```text
dormflow-management-system/
├── src/
│   ├── app/                 # App Router: auth, dashboard, API callback
│   ├── components/          # Shared UI components
│   ├── db/                  # schema.ts, relations.ts, migrations, seed
│   ├── lib/                 # actions, auth, validation, export, utils
│   ├── queries/             # Read queries per module
│   ├── styles/              # Global styles and themes
│   └── utils/               # Supabase and general utilities
├── scripts/                 # Verification scripts
├── docs/                    # Proposal, context, audit, plans
├── drizzle.config.ts
├── next.config.ts
└── package.json
```

---

## 4. Documentation map

Start at [`docs/README.md`](docs/README.md).

### Canonical sets

| Path | Language | Purpose |
| --- | --- | --- |
| [`docs/proposal/`](docs/proposal/README.md) | Indonesian | Company-facing proposal: background, features, data model, hosting, roadmap; open questions in `08-pertanyaan-konfirmasi.md` |
| [`docs/context/`](docs/context/README.md) | English | Developer/agent context: requirements, flows, architecture, API, database, design |

### Historical material

- [`docs/reports/analysis/`](docs/reports/analysis/) — read-only audits
- [`docs/reports/testing/`](docs/reports/testing/) — test reports
- [`docs/plan/`](docs/plan/) — past implementation plans

The former canonical documents (`docs/PRD.md`, `ARCHITECTURE.md`, `DATABASE.md`, `API_CONTRACTS.md`, `DESIGN_SYSTEM.md`, `MEDIA_CLOUDINARY.md`, `ROADMAP_TASKS.md`) and the numbered summaries `docs/01`–`07` are now short **superseded indexes**. Git history preserves their earlier revisions.

---

## 5. Boundaries

- A proposal document does **not** mean a feature is approved or scheduled.
- Company policy, costs, SLAs, legal requirements, and external API details must be confirmed with the decision owner.
- Do not add dependencies, change the schema, or run migrations based only on a proposal.
- Do not copy or write credentials into documentation, logs, or conversations.

## License

MIT — see [`LICENSE.md`](LICENSE.md).
