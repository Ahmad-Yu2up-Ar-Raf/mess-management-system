import "server-only";

import { db } from "@/db";
import * as schema from "@/db/schema";
import {
  and,

  count,
  desc,
  eq,

  gte,

  lte,
  sql,

} from "drizzle-orm";

import { unstable_cache } from "@/lib/unstable-cache";

import { union } from "drizzle-orm/pg-core";
import { querisType } from "@/types";

const Room = schema.rooms






export async function RoomsCount({input, user, messId, statusCapacity , status  } :   querisType & {
  statusCapacity?: 'full' | 'available'
  status?: "active" | "not-active"
}): Promise<number> {
  return unstable_cache(
    async () => {
      try {
        const mess = schema.mess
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
    const messFilter = messId ? eq(Room.meesId, messId): undefined
               const userFilter = eq(Room.userId, user!.id);
               const statusFilter = status ? eq(Room.status, status) : undefined
               const status_capacity = statusCapacity ? eq(Room.statusCapacity, statusCapacity) : undefined
              const where =  and( userFilter, datePicker,   statusFilter    ,
              status_capacity , messFilter) 
           const data = await db.transaction(async (tx) => {
    
    
           const data = !messId ? tx
          .select({ count: count() })
          .from(Room)
          .where(
          where
          )
  .execute()
            .then((res) => res[0]?.count ?? 0)
            : 
             tx
          .select({ count: count() })
          .from(Room)
          .where(
          where
          )
.leftJoin(mess, eq(mess.id, Room.meesId))
            .then((res) => res[0]?.count ?? 0)
            ;


            return await data
        })
        return data;
      } catch (err) {
        console.error("[RoomsAvailable Error]:", err);
        return 0;
      }
    },
    [`user-rooms${statusCapacity ?   `-${statusCapacity}` : ''}${status && status}-count-${user!.id}${messId ? `-mess-${messId}` : ''}`,  JSON.stringify(input)],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "rooms", "user-rooms"],
    },
  )();
}

export async function   RoomsMessDataCounts ({input, user } :   querisType) {
  return unstable_cache(
    async () => {
      try {
        const datePickerRoom = input && input.createdAt.length > 0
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
          : undefined;

const mess = schema.mess;
  const datePickerMess = input && input.createdAt.length > 0
                 ? and(
                    input.createdAt[0]
                      ? gte(
                         mess.createdAt,
                          (() => {
                            const date = new Date(input.createdAt[0]);
                            date.setHours(0, 0, 0, 0);
                            return date.toISOString();
                          })(),
                        )
                      : undefined,
                    input.createdAt[1]
                      ? lte(
                        mess.createdAt,
                          (() => {
                            const date = new Date(input.createdAt[1]);
                            date.setHours(23, 59, 59, 999);
                            return date.toISOString();
                          })(),
                        )
                      : undefined,
                  ) : undefined;


        const userFilter = eq(Room.userId, user!.id);

      const data = await db.transaction(async (tx) => {
  // Employee count subquery dengan coalesce
  const employeeCountSub = tx
    .select({
      roomId: schema.employes.roomId,
      count: sql`COALESCE(${count(schema.employes.id)}, 0)`.as('count')
    })
    .from(schema.employes)
    .groupBy(schema.employes.roomId)
    .as('employeeCountSub');

  // Room count subquery dengan coalesce
  const employeeCount = tx
    .select({
      messId: schema.rooms.meesId,
      count: sql`COALESCE(${count(schema.employes.id)}, 0)`.as('employeeCount')
    })
    .from(schema.rooms)
    .leftJoin(schema.employes, eq(schema.rooms.id, schema.employes.roomId))
    .groupBy(schema.rooms.meesId)
    .as('employeeCounts');

  // Query 1: Rooms dengan handling null
  const roomsQuery = tx
    .select({
      name: Room.name,
      count: employeeCountSub.count,
      type: sql<string>`'Room'`.as('type'),
    })
    .from(Room)
    .leftJoin(employeeCountSub, eq(Room.id, employeeCountSub.roomId))
    .orderBy(desc(employeeCountSub.count))
    .where(and(userFilter, datePickerRoom,   gte(employeeCountSub.count, 1)));

 
  const messQuery = tx
    .select({
      name: schema.mess.name,
      count:  employeeCount.count,
      type: sql<string>`'Mess'`.as('type'),
    })
    .from(schema.mess)
    .leftJoin(employeeCount, eq(mess.id, employeeCount.messId))
    .orderBy(desc(employeeCount.count))
    .where(and(eq(schema.mess.userId, user!.id), datePickerMess, gte(employeeCount.count, 1)));

  const result = await  union(roomsQuery, messQuery);
  return result;
});

        return data;

      } catch (error) {
        console.error("[Check User Has rooms Error]:", error);
        return {
          error: error instanceof Error ? error.message : 'Export failed',
          data: [],
        };
      }
    },
    [
      `user-rooms-employee-count-${user!.id}`,
      `user-mess-room-count-${user!.id}`,
      JSON.stringify(input)
    ],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "rooms", "user-rooms-employee-count", "user-mess-room-count"],
    },
  )();
}


export async function   RoomsDataCounts ({input, user, messId} :   querisType ) {
  return unstable_cache(
    async () => {
      try {
        const datePickerRoom = input && input.createdAt.length > 0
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
          : undefined;
const messFilter =  messId ? eq(Room.meesId, messId) : undefined




        const userFilter = eq(Room.userId, user!.id);

      const data = await db.transaction(async (tx) => {
  // Employee count subquery dengan coalesce
  const employeeCountSub = tx
    .select({
      roomId: schema.employes.roomId,
      count: sql`COALESCE(${count(schema.employes.id)}, 0)`.as('count')
    })
    .from(schema.employes)
    .groupBy(schema.employes.roomId)
    .as('employeeCountSub');


  // Query 1: Rooms dengan handling null
  const roomsQuery = tx
    .select({
      name: Room.name,
      count: employeeCountSub.count,
      type: sql<string>`'Room'`.as('type'),
    })
    .from(Room)
    .leftJoin(employeeCountSub, eq(Room.id, employeeCountSub.roomId))
    .orderBy(desc(employeeCountSub.count))
    .where(and(userFilter, datePickerRoom, messFilter,  gte(employeeCountSub.count, 1)));

 
  
  const result = await roomsQuery;
  return result;
});

        return data;

      } catch (error) {
        console.error("[Check User Has rooms Error]:", error);
        return {
          error: error instanceof Error ? error.message : 'Export failed',
          data: [],
        };
      }
    },
    [
      `user-rooms-employee-count-${user!.id}`,
      `user-mess-room-count-${user!.id}`,
      `user-mess-rooms-count-${messId}`,
      JSON.stringify(input)
    ],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "rooms", "user-rooms-employee-count", "user-mess-room-count"],
    },
  )();
}

