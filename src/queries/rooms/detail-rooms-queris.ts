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


const room = schema.rooms
const mess = schema.mess
interface roomDetail { 

  user: User, id: number
}

export async function getroomDetail({ user, id }: roomDetail) {
  return unstable_cache(
    async () => {
      try {
        const userFilter = eq(room.userId, user.id);
        const dataFilter = eq(room.id, id);
        const where = and(userFilter, dataFilter);

        const data = await db.transaction(async (tx) => {
  

          const result = await tx
         .select({
              id: room.id,
                name: room.name,
                 type: room.type,
                capacity: room.capacity,
                deskripcion: room.deskripcion,
                createdAt: room.createdAt,
                status: room.status,
        
                statusCapacity: room.statusCapacity,
                    
                  MessName: mess.name,
                 
              
            })
    .from(room)    
              .leftJoin(mess, eq(mess.id, room.meesId))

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
    [`detail-room-${user.id}-${id}`],
    {
      revalidate: 1,
      tags: [`user-${user.id}`, "room"],
    },
  )();
}

export async function getroomDetailName({ user, id }: roomDetail) {
  return unstable_cache(
    async () => {
      try {
        const userFilter = eq(room.userId, user.id);
        const dataFilter = eq(room.id, id);
        const where = and(userFilter, dataFilter);

        const data = await db.transaction(async (tx) => {
          // Subquery untuk menghitung jumlah room per room


          const result = await tx
         .select({
           
                name: room.name,
       
              
            })
    .from(room)    
           
   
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
    [`detail-room-name-${user.id}-${id}`, "room"],
    {
      revalidate: 1,
      tags: [`user-${user.id}`, "room", "rooms"],
    },
  )();
}