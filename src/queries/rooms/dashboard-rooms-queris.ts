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
const employee = schema.employes





export async function RoomsCount({input, user, messId, RoomsstatusCapacity , Roomsstatus  } :   querisType ): Promise<number> {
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
               const statusFilter = Roomsstatus ? eq(Room.status, Roomsstatus) : undefined
               const status_capacity = RoomsstatusCapacity ? eq(Room.statusCapacity, RoomsstatusCapacity) : undefined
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
    [`user-rooms${RoomsstatusCapacity ?   `-${RoomsstatusCapacity}` : ''}${Roomsstatus && Roomsstatus}-count-${user!.id}${messId ? `-mess-${messId}` : ''}`,  JSON.stringify(input)],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "rooms", "user-rooms"],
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







export async function   RoomsDataDetailCounts ({input, user, roomId} :   querisType ) {
  return unstable_cache(
    async () => {
      try {
    const datePicker = input && input.createdAt.length > 0
                      ? and(
                         input.createdAt[0]
                           ? gte(
                              employee.createdAt,
                               (() => {
                                 const date = new Date(input.createdAt[0]);
                                 date.setHours(0, 0, 0, 0);
                                 return date.toISOString();
                               })(),
                             )
                           : undefined,
                         input.createdAt[1]
                           ? lte(
                             employee.createdAt,
                               (() => {
                                 const date = new Date(input.createdAt[1]);
                                 date.setHours(23, 59, 59, 999);
                                 return date.toISOString();
                               })(),
                             )
                           : undefined,
                       ) : undefined;
                  
     const roomFilter = roomId ? eq(employee.roomId, roomId) : undefined
                const userFilter = eq(employee.userId, user!.id);
  



            const data = await db.transaction(async (tx) => {
     
     
            const dataEmployeRoomCount =  
           tx
          .select({ count: count() })
          .from(employee)
          .where(and(userFilter,roomFilter , datePicker))

          .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id))
 
          .then((res) => res[0]?.count ?? 0)


            const dataEmployeNotActiveRoomCount =  
           tx
          .select({ count: count() })
          .from(employee)
          .where(and(userFilter,roomFilter, datePicker, eq(employee.status, "not-active")))

          .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id))
 
          .then((res) => res[0]?.count ?? 0)

            const dataEmployeMaleRoomCount =  
           tx
          .select({ count: count() })
          .from(employee)
          .where(and(userFilter,roomFilter, datePicker, eq(employee.gender, "male")))

          .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id))
 
          .then((res) => res[0]?.count ?? 0)

            const dataEmployeFemaleRoomCount =  
           tx
          .select({ count: count() })
          .from(employee)
          .where(and(userFilter,roomFilter, datePicker, eq(employee.gender, "female")))

          .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id))
 
          .then((res) => res[0]?.count ?? 0)

   



            
       const [employeeResult, messResult, roomResult, messFull] = await Promise.all([
                  dataEmployeRoomCount,
                  dataEmployeNotActiveRoomCount,
                  dataEmployeMaleRoomCount,
                  dataEmployeFemaleRoomCount
                ]);


                     return {
                       "Total Employee": employeeResult,
                       "Total NotActive Employee": messResult,
            "Total Karyawan Male":  roomResult,
            "Total Female Employe" : messFull
      
          };
      })




     return {
          success: true,
          data: data,
          error: null
        };
      }
catch (error) {
        console.error('Export Report Data Error:', error);
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Fecth failed',
             data: {
            "Total Employee": 0,
            "Total NotActive Employee":0,
            "Total Karyawan Male": 0,
            "Total Female Employe" : 0
          },

        };
      }
    
   },
    [
      `user-rooms-employee-count-${user!.id}`,
      `user-room-detail-${user!.id}`,
      `user-rooms-data-report-${roomId}`,
      `data-employe-room-${roomId}`,
      JSON.stringify(input)
    ],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "rooms", "mess", "user-rooms-employee-count","employee" , "user-room-detail"],
    },
  )();
}
