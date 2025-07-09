import "server-only";

import { db } from "@/db";
import * as schema from "@/db/schema";
import {
  and,
  count,
  eq,
} from "drizzle-orm";

import { unstable_cache } from "@/lib/unstable-cache";
import { User } from "@supabase/supabase-js";
// import { GetRoomsSchema } from "@/lib/validations/rooms-validations";
// import { GetEmployeSchema } from "@/lib/validations/employee-validations";

const mess = schema.mess

interface MessDetail { 

  user: User, id: number
}

export async function getMessDetail({ user, id }: MessDetail) {
  return unstable_cache(
    async () => {
      try {
        const userFilter = eq(mess.userId, user.id);
        const dataFilter = eq(mess.id, id);
        const where = and(userFilter, dataFilter);

        const data = await db.transaction(async (tx) => {
  

          const result = await tx
            .select()
            .from(mess)
            .limit(1)
        
            .where(where);

          // Mengubah array menjadi single object
          return result[0] || null;
        });

        return { data, success: true };

      } catch (err) {
        console.error("[Query Error]:", err);
        return { data: null, error: err, success: false };
      }
    },
    [`detail-mess-${user.id}-${id}`], // Tambahkan id ke cache key
    {
      revalidate: 1,
      tags: [`user-${user.id}`, "mess"],
    },
  )();
}



export async function getMessName({ user, id }: MessDetail) {
  return unstable_cache(
    async () => {
      try {
        const userFilter = eq(mess.userId, user.id);
        const dataFilter = eq(mess.id, id);
        const where = and(userFilter, dataFilter);

        const data = await db.transaction(async (tx) => {
  

          const result = await tx
            .select({
              
              name: mess.name
            })
            .from(mess)
            .limit(1)
        
            .where(where);

          // Mengubah array menjadi single object
          return result[0] || null;
        });

        return { data, success: true };

      } catch (err) {
        console.error("[Query Error]:", err);
        return { data: null, error: err, success: false };
      }
    },
    [`detail-mess-name-${user.id}-${id}`], // Tambahkan id ke cache key
    {
      revalidate: 1,
      tags: [`user-${user.id}`, "mess"],
    },
  )();
}