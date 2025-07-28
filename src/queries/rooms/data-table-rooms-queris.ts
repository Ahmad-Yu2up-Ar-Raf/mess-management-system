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


import { querisType } from "@/types";


const Room = schema.rooms
const mess = schema.mess



export async function getRooms({getRoomsInput, user, messId} : querisType ) {
  return unstable_cache(
    async () => {
      try {
        const offset = (getRoomsInput?.page! - 1) * getRoomsInput?.perPage!;
        const advancedTable =      getRoomsInput &&  
          getRoomsInput.filterFlag === "advancedFilters" ||
           getRoomsInput &&      getRoomsInput.filterFlag === "commandFilters";

        const advancedWhere = filterColumns({
          table: Room,
          filters: getRoomsInput?.filters!,
          joinOperator: getRoomsInput?.joinOperator!,
        });

        const userFilter = eq(Room.userId, user!.id);
           const messFilter = messId ? eq(Room.meesId, messId) : undefined;
        const mess = schema.mess;
        const room = Room;
        
        // ✅ TAMBAHAN: Filter berdasarkan messId jika diberikan
     
        
        const where = advancedTable
          ? and(userFilter, advancedWhere, messFilter) // ✅ Tambahkan messFilter
          : and(
              userFilter,
              messFilter, // ✅ Tambahkan messFilter
              getRoomsInput &&       getRoomsInput.name ? ilike(Room.name, `%${getRoomsInput.name}%`) : undefined,
               getRoomsInput &&      getRoomsInput.status.length > 0
                ? inArray(Room.status, getRoomsInput.status)
                : undefined,
               getRoomsInput &&      getRoomsInput.statusCapacity.length > 0
                ? inArray(Room.statusCapacity, getRoomsInput.statusCapacity)
                : undefined,
              getRoomsInput &&       getRoomsInput.type.length > 0
                ? inArray(Room.type, getRoomsInput.type)
                : undefined,
             getRoomsInput &&        getRoomsInput.createdAt.length > 0
                ? and(
                  getRoomsInput &&         getRoomsInput.createdAt[0]
                      ? gte(
                         Room.createdAt,
                          (() => {
                            const date = new Date(getRoomsInput.createdAt[0]);
                            date.setHours(0, 0, 0, 0);
                            return date.toISOString();
                          })(),
                        )
                      : undefined,
                   getRoomsInput &&        getRoomsInput.createdAt[1]
                      ? lte(
                        Room.createdAt,
                          (() => {
                            const date = new Date(getRoomsInput.createdAt[1]);
                            date.setHours(23, 59, 59, 999);
                            return date.toISOString();
                          })(),
                        )
                      : undefined,
                  )
                : undefined,
            );

        const orderBy =
     getRoomsInput &&     getRoomsInput.sort.length > 0
            ? getRoomsInput.sort.map((item) =>
                item.desc ? desc(Room[item.id]) : asc(Room[item.id]),
              )
            : [asc(Room.createdAt)];

        const { data, total } = await db.transaction(async (tx) => {
          // ✅ SOLUSI ALTERNATIF: Menggunakan subquery untuk employee count
          const employeeCount = tx
            .select({
              roomId: schema.employes.roomId,
              count: count(schema.employes.id).as('employeeCount')
            })
            .from(schema.employes)
            .groupBy(schema.employes.roomId)
            .limit(30)
            .as('employeeCounts');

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
              mess: { 
                id:mess.id,
                name:mess.name
              },
              employeeCount: employeeCount.count,
            })
            .from(Room)
            .leftJoin(mess, eq(mess.id, room.meesId))
            .leftJoin(employeeCount, eq(room.id, employeeCount.roomId))
            .where(where)
            .orderBy(...orderBy)
            .limit(getRoomsInput?.perPage!)
            .offset(offset);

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
          pageCount: Math.ceil(total / getRoomsInput?.perPage!),
        };
      } catch (err) {
        console.error("[Query Error]:", err);
        return { data: [], pageCount: 0 };
      }
    },
    [`rooms-${user!.id}${messId ? `-mess-${messId}` : ''}`, JSON.stringify(getRoomsInput)],
    {
      revalidate: 1,
      tags: [`user-${user!.id}`, "rooms"],
    },
  )();
}



export async function messAvailable({user , searchInput } : querisType ) {
  return unstable_cache(
    async () => {
      try {
      
const userFilter = eq(mess.userId, user!.id)
const MainWhere = and(userFilter, eq(mess.status, "active") ,  eq(mess.statusCapacity, "available"))

             const where = and(
                  MainWhere,
                    
               searchInput &&       searchInput.available ? ilike(mess.name, `%${searchInput.available}%`) : undefined,
             )
     const { data, totalCount } = await db.transaction(async (tx) => { 
      
      
      
            const data = await tx   .select()
          .from(mess)
          .where(
            where
          )
            .limit(searchInput?.perPageAvailable!)
    .orderBy(desc(mess.createdAt));


       const totalCount = await tx
            .select({
              count: count(),
            })
            .from(mess)
            .where(MainWhere)
            .execute()
            .then((res) => res[0]?.count ?? 0);

          return { data, totalCount };
        });

        return {
          data,
          totalCount
        };
      } catch (err) {
        console.error("[messAvailable Error]:", err);
      return {
          data: [],
          totalCount: 0
        };
      }
    },
    [`user-mess-available-${user!.id}`, JSON.stringify(searchInput)],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "mess",   "user-mess"],
    },
  )();
}









export async function checkUserHasrooms({user ,messId} : querisType): Promise<boolean> {
  return unstable_cache(
    async () => {
      try {

      const userFilter = eq(Room.userId, user!.id);
           const messFilter = messId ? eq(Room.meesId, messId) : undefined;

        const result = await db
          .select({ count: count() })
          .from(Room)
          .where(and(userFilter, messFilter))
          .limit(1);
        
        return (result[0]?.count ?? 0) > 0;
      } catch (err) {
        console.error("[Check User Has Rooms Error]:", err);
        return false;
      }
    },
       [`user-mess-available-${user!.id}${messId ? `-mess-${messId}` : ''}`],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "rooms", "user-has-data"],
    },
  )();
}










type StatusType = "active" | "not-active";

function isValidStatus(status: any): status is StatusType {
  return status === "active" || status === "not-active";
}



export async function getRoomsStatusCounts({user, messId, input}: querisType) {
  const table = Room
  return unstable_cache(
    async () => {
      try {
      const userFilter = eq(table.userId, user!.id);
           const messFilter = messId ? eq(Room.meesId, messId) : undefined;
     const datePicker = input && input.createdAt.length > 0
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
                       ) : undefined;


 const where = and(userFilter, datePicker, messFilter);

         
        return await db
          .select({
            status: table.status,
            count: count(),
          })
          .from(table)
          .where(where)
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
    [`status-counts-${user!.id}${messId ? `-mess-${messId}` : ''}`,  `mess-rooms-${messId}-count`, "status-counts", `rooms-status-count`, "counts", JSON.stringify(input)],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, `rooms-status-count`, "counts",  "rooms"],
    },
  )();
}



export async function getroomsCapacityCounts({ input ,user, messId}: querisType) {
  return unstable_cache(
    async () => {
      try {


           const messFilter = messId ? eq(Room.meesId, messId) : undefined;
        
         const datePicker = input && input.createdAt.length > 0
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
                       ) : undefined;

const userFilter = eq(Room.userId, user!.id);
 const where = and(userFilter, datePicker, messFilter);

      const roomsType = Room.statusCapacity
      const rooms = Room
        return await db
          .select({
            type: roomsType,
            count: count(),
          })
          .from(rooms)
          .where(where)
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
    [`capacity-counts-${user!.id}${messId ? `-mess-${messId}` : ''}`, "rooms-capacity-counts" , "counts",   JSON.stringify(input)],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "rooms-capacity-counts", "counts",  "rooms"],
    },
  )();
}






export async function getroomsTypeCounts({ input ,user, messId}: querisType) {
  return unstable_cache(
    async () => {
      try {


           const messFilter = messId ? eq(Room.meesId, messId) : undefined;
             const datePicker = input && input.createdAt.length > 0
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
                       ) : undefined;

const userFilter = eq(Room.userId, user!.id);
 const where = and(userFilter, datePicker, messFilter);

      const roomsType = Room.type
   
        return await db
          .select({
            type: roomsType,
            count: count(),
          })
          .from(Room)
          .where(where)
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
    [`type-counts-${user!.id}${messId ? `-mess-${messId}` : ''}`,`type-count-rooms-mess-${messId}`,   "rooms-type-counts" , "counts", JSON.stringify(input)],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "rooms-type-counts", "counts",  "rooms"],
    },
  )();
}

