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
          // Subquery untuk menghitung jumlah rooms per mess
          const roomCount = tx
            .select({
              messId: schema.rooms.meesId,
              count: count(schema.rooms.id).as('roomCount')
            })
            .from(schema.rooms)
            .groupBy(schema.rooms.meesId)
            .as('roomCounts');

          // Subquery untuk menghitung total employees per mess
          const employeeCount = tx
            .select({
              messId: schema.rooms.meesId,
              count: count(schema.employes.id).as('employeeCount')
            })
            .from(schema.rooms)
            .leftJoin(schema.employes, eq(schema.rooms.id, schema.employes.roomId))
            .groupBy(schema.rooms.meesId)
            .as('employeeCounts');

          const result = await tx
            .select({
              id: mess.id,
              name: mess.name,
              capacityRoom: mess.capacityRoom,
              location: mess.location,
              deskripcion: mess.deskripcion,
              createdAt: mess.createdAt,
              status: mess.status,
              type: mess.type,
              statusCapacity: mess.statusCapacity,
              roomCount: roomCount.count,
              employeeCount: employeeCount.count,
     

            })
            .from(mess)
            .limit(1)
            .leftJoin(roomCount, eq(mess.id, roomCount.messId))
            .leftJoin(employeeCount, eq(mess.id, employeeCount.messId))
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