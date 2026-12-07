import "dotenv/config";

import { sql } from "drizzle-orm";

import { db } from "./index";

const statements = [
  `CREATE INDEX IF NOT EXISTS mess_user_id_idx ON public.mess (user_id)`,
  `CREATE INDEX IF NOT EXISTS mess_created_at_idx ON public.mess (created_at)`,
  `CREATE INDEX IF NOT EXISTS mess_status_idx ON public.mess (status)`,
  `CREATE INDEX IF NOT EXISTS mess_status_capacity_idx ON public.mess (status_capacity)`,
  `CREATE INDEX IF NOT EXISTS mess_user_created_idx ON public.mess (user_id, created_at)`,
  `CREATE INDEX IF NOT EXISTS rooms_user_id_idx ON public.rooms (user_id)`,
  `CREATE INDEX IF NOT EXISTS rooms_mees_id_idx ON public.rooms (mees_id)`,
  `CREATE INDEX IF NOT EXISTS rooms_created_at_idx ON public.rooms (created_at)`,
  `CREATE INDEX IF NOT EXISTS rooms_status_capacity_idx ON public.rooms (status_capacity)`,
  `CREATE INDEX IF NOT EXISTS rooms_user_mees_idx ON public.rooms (user_id, mees_id)`,
  `CREATE INDEX IF NOT EXISTS employes_user_id_idx ON public.employes (user_id)`,
  `CREATE INDEX IF NOT EXISTS employes_room_id_idx ON public.employes ("roomId")`,
  `CREATE INDEX IF NOT EXISTS employes_created_at_idx ON public.employes (created_at)`,
  `CREATE INDEX IF NOT EXISTS employes_status_idx ON public.employes (status)`,
  `CREATE INDEX IF NOT EXISTS employes_gender_idx ON public.employes (gender)`,
  `CREATE INDEX IF NOT EXISTS employes_user_room_idx ON public.employes (user_id, "roomId")`,
  `CREATE INDEX IF NOT EXISTS employes_user_created_idx ON public.employes (user_id, created_at)`,
];

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required");
  }

  for (const statement of statements) {
    await db.execute(sql.raw(statement));
    console.log(`ok: ${statement.replace("CREATE INDEX IF NOT EXISTS ", "").split(" ON ")[0]}`);
  }

  const result = await db.execute<{ indexname: string }>(sql`
    SELECT indexname
    FROM pg_indexes
    WHERE schemaname = 'public'
      AND tablename IN ('mess', 'rooms', 'employes')
    ORDER BY indexname
  `);

  console.log(`total indexes: ${result.length}`);
}

main()
  .catch((error) => {
    console.error("Index creation failed:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$client.end({ timeout: 5 });
  });
