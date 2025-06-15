import "server-only";

import { db } from "@/db";
import * as schema from "@/db/schema";
import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  ilike,
  inArray,
  lte,

} from "drizzle-orm";

import { filterColumns } from "@/lib/filter-columns";
import { unstable_cache } from "@/lib/unstable-cache";
import { User } from "@supabase/supabase-js";

import { GetRoomsSchema } from "@/lib/validations/rooms-validations";

const Room = schema.rooms

export async function getRooms(input: GetRoomsSchema,   user: User) {
  return unstable_cache(
    async () => {
      try {
        const offset = (input.page - 1) * input.perPage;
        const advancedTable =
          input.filterFlag === "advancedFilters" ||
          input.filterFlag === "commandFilters";

        const advancedWhere = filterColumns({
          table: Room,
          filters: input.filters,
          joinOperator: input.joinOperator,
        });

        const userFilter = eq(Room.userId, user.id);
  const mess = schema.mess
  const room = Room
        const where = advancedTable
          ? and(userFilter, advancedWhere)
          : and(
              userFilter,
              input.name ? ilike(Room.name, `%${input.name}%`) : undefined,
              input.status.length > 0
                ? inArray(Room.status, input.status)
                : undefined,
              input.statusCapacity.length > 0
                ? inArray(Room.statusCapacity, input.statusCapacity)
                : undefined,
              input.type.length > 0
                ? inArray(Room.type, input.type)
                : undefined,
              input.createdAt.length > 0
                ? and(
                    input.createdAt[0]
                      ? gte(
                         Room.createdAt,
                          (() => {
                            const date = new Date(input.createdAt[0]);
                            date.setHours(0, 0, 0, 0);
                            return date.toISOString();
                          })(),
                        )
                      : undefined,
                    input.createdAt[1]
                      ? lte(
                        Room.createdAt,
                          (() => {
                            const date = new Date(input.createdAt[1]);
                            date.setHours(23, 59, 59, 999);
                            return date.toISOString();
                          })(),
                        )
                      : undefined,
                  )
                : undefined,
            );

        const orderBy =
          input.sort.length > 0
            ? input.sort.map((item) =>
                item.desc ? desc(Room[item.id]) : asc(Room[item.id]),
              )
            : [asc(Room.createdAt)];

        const { data, total } = await db.transaction(async (tx) => {
          const data = await tx
            .select({
              id: room.id,
            
       
                name: room.name,
                 type: room.type,
                capacity: room.capacity,
                deskripcion: room.deskripcion,
                createdAt: room.createdAt,
                status: room.status,
             meesId: room.meesId, 
                statusCapacity: room.statusCapacity,
              
                  mess: mess.name,
               
            })
            .from(Room)
            .limit(input.perPage)
              .leftJoin(mess, eq(mess.id, room.meesId))
            .offset(offset)
            .where(where)
            .orderBy(...orderBy);

          const total = await tx
            .select({
              count: count(),
            })
            .from(Room)
            .where(where)
            .execute()
            .then((res) => res[0]?.count ?? 0);

          return { data, total };
        });

        return {
          data,
          pageCount: Math.ceil(total / input.perPage),
        };
      } catch (err) {
        console.error("[Query Error]:", err);
        return { data: [], pageCount: 0 };
      }
    },
    [`rooms-${user.id}`, JSON.stringify(input)],
    {
      revalidate: 1,
      tags: [`user-${user.id}`, "rooms", ],
    },
  )();
}





export async function checkUserHasrooms(user: User): Promise<boolean> {
  return unstable_cache(
    async () => {
      try {
        const result = await db
          .select({ count: count() })
          .from(Room)
          .where(eq(Room.userId, user.id))
          .limit(1);
        
        return (result[0]?.count ?? 0) > 0;
      } catch (err) {
        console.error("[Check User Has Rooms Error]:", err);
        return false;
      }
    },
    [`user-has-rooms-${user.id}`],
    {
      revalidate: 60,
      tags: [`user-${user.id}`, "rooms", "user-has-data"],
    },
  )();
}



export async function RoomsAvailable(user: User): Promise<schema.Rooms[]> {
  return unstable_cache(
    async () => {
      try {
        const data = await db
          .select()
          .from(Room)
          .where(
            and(
              eq(Room.userId, user.id),
              eq(Room.status, "active"),
              eq(Room.statusCapacity, "available")
            )
          )
          .limit(10);
         
        return data;
      } catch (err) {
        console.error("[RoomsAvailable Error]:", err);
        return [];
      }
    },
    [`user-rooms-available-${user.id}`],
    {
      revalidate: 60,
      tags: [`user-${user.id}`, "rooms", "user-rooms"],
    },
  )();
}






type StatusType = "active" | "not-active";

function isValidStatus(status: any): status is StatusType {
  return status === "active" || status === "not-active";
}



export async function getRoomsStatusCounts(user: User) {
  const table = Room
  return unstable_cache(
    async () => {
      try {
        return await db
          .select({
            status: table.status,
            count: count(),
          })
          .from(table)
          .where(eq(table.userId, user.id))
          .groupBy(table.status)
          .having(gt(count(table.status), 0))
          .then((res) =>
            res.reduce(
              (acc, { status, count }) => {
                // Hanya assign jika status valid
                if (isValidStatus(status)) {
                  acc[status] = count;
                }
                return acc;
              },
              { active: 0, "not-active": 0 } as Record<StatusType, number>,
            ),
          );
      } catch (err) {
        console.error("[Count Error]:", err);
        return { active: 0, "not-active": 0 };
      }
    },
    [`status-counts-${user.id}`,  "status-counts", `rooms-status-count`, "counts"],
    {
      revalidate: 60,
      tags: [`user-${user.id}`, `rooms-status-count`, "counts",  "rooms"],
    },
  )();
}


export async function getroomsTypeCounts(user: User) {
  return unstable_cache(
    async () => {
      try {
      const roomsType = Room.type
      const rooms = Room
        return await db
          .select({
            type: roomsType,
            count: count(),
          })
          .from(rooms)
          .where(eq(rooms.userId, user.id))
          .groupBy(roomsType)
          .having(gt(count(), 0))
          .then((res) =>
            res.reduce(
              (acc , { type, count }) => {
                acc[type!] = count;
                return acc;
              },
              {
                male: 0,
                female: 0,
                mixture: 0,
              },
            ),
          );

      } catch (err) {
        console.error("[Count Error]:", err);
        return {
         male: 0,
                female: 0,
                mixture: 0,
        };
      }
    },
    [`type-counts-${user.id}`, "rooms-type-counts" , "counts"],
    {
      revalidate: 60,
      tags: [`user-${user.id}`, "rooms-type-counts", "counts",  "rooms"],
    },
  )();
}





export async function getroomsCapacityCounts(user: User) {
  return unstable_cache(
    async () => {
      try {
      const roomsType = Room.statusCapacity
      const rooms = Room
        return await db
          .select({
            type: roomsType,
            count: count(),
          })
          .from(rooms)
          .where(eq(rooms.userId, user.id))
          .groupBy(roomsType)
          .having(gt(count(), 0))
          .then((res) =>
            res.reduce(
              (acc , { type, count }) => {
                acc[type!] = count;
                return acc;
              },
              {
                full: 0,
                available: 0
              },
            ),
          );

      } catch (err) {
        console.error("[Count Error]:", err);
        return {
       full: 0,
                available: 0
        };
      }
    },
    [`capacity-counts-${user.id}`, "rooms-capacity-counts" , "counts"],
    {
      revalidate: 60,
      tags: [`user-${user.id}`, "rooms-capacity-counts", "counts",  "rooms"],
    },
  )();
}




export async function exportRoomData(user: User) {
  return unstable_cache(
    async () => {
      try {
        const room = Room
        const mess = schema.mess
        const Rooms = await db
          .select({
              id: room.id,
            
       
                name: room.name,
                 type: room.type,
                capacity: room.capacity,
                deskripcion: room.deskripcion,
                createdAt: room.createdAt,
                status: room.status,
             meesId: room.meesId, 
                statusCapacity: room.statusCapacity,
            
                  MessName: mess.name,
                 
              
            })
            .from(Room)    
              .leftJoin(mess, eq(mess.id, room.meesId))


            .orderBy(asc(room.createdAt));
        

        return {
          success: true,
          data: Rooms,
          count: Rooms.length
        };

      } catch (error) {
        console.error('Export Room Error:', error);
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Export failed',
          data: [],
          count: 0
        };
      }
    },
    [`export-Room-data-${user.id}`],
    {
      revalidate: 1, // Cache 1 detik saja untuk data export
      tags: [`user-${user.id}`, "Room", "export"],
    },
  )();
}