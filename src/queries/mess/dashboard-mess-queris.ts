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

} from "drizzle-orm";


import { unstable_cache } from "@/lib/unstable-cache";

import { querisType } from "@/types";

const mess = schema.mess








export async function   messsEmployeeCounts ({input, user} :   querisType) {
  return unstable_cache(
    async () => {
      try {
        const datePickermess = input && input.createdAt.length > 0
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
            )
          : undefined;




        const userFilter = eq(mess.userId, user!.id);

        const data = await db.transaction(async (tx) => {
          // Employee count subquery
    const  employeeCountSub = tx
               .select({
                 messId: schema.rooms.meesId,
                 count: count(schema.employes.id).as('employeeCount')
               })
               .from(schema.rooms)
               .leftJoin(schema.employes, eq(schema.rooms.id, schema.employes.roomId))
               .groupBy(schema.rooms.meesId)
               .as('employeeCounts');
  
          // Query 1: messs with employee count
          const messsQuery = tx
            .select({
              name: mess.name,
              count: employeeCountSub.count,
            
             
            })
            .from(mess)
            .leftJoin(employeeCountSub, eq(mess.id, employeeCountSub.messId))

            .orderBy(desc(employeeCountSub.count))
            .limit(5)
            .where(
              and(
                userFilter,
                datePickermess,
                gte(employeeCountSub.count, 1)
              )
            );

 
    
          return messsQuery;
        });

        return data;

      } catch (error) {
        console.error("[Check User Has messs Error]:", error);
        return {
          error: error instanceof Error ? error.message : 'Export failed',
          data: [],
        };
      }
    },
    [
      `user-messs-employee-count-${user!.id}`,
    
      JSON.stringify(input)
    ],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "mess", "user-messs-employee-count"],
    },
  )();
}







export async function MessCount({input, user,  MesstatusCapacity , Messtatus  } :   querisType ): Promise<number> {
  return unstable_cache(
    async () => {
      try {
       
            const datePicker = input && input.createdAt.length > 0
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
    
               const userFilter = eq(mess.userId, user!.id);
               const statusFilter = Messtatus ? eq(mess.status, Messtatus) : undefined
               const status_capacity = MesstatusCapacity ? eq(mess.statusCapacity, MesstatusCapacity) : undefined
              const where =  and( userFilter, datePicker,   statusFilter    ,
              status_capacity ) 
           const data = await db.transaction(async (tx) => {
    
    
           const data =  tx
          .select({ count: count() })
          .from(mess)
          .where(
          where
          )
  .execute()
            .then((res) => res[0]?.count ?? 0)
            ;
        


            return await data
        })
        return data;
      } catch (err) {
        console.error("[messsAvailable Error]:", err);
        return 0;
      }
    },
    [`user-${user!.id}-mess-${Messtatus && `-${Messtatus}`}${MesstatusCapacity && `-${MesstatusCapacity}`}-count`,  JSON.stringify(input)],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "mess", "user-mess"],
    },
  )();
}




export async function ReportDataMessDetailQueris({user, input,  messId  , }: querisType) {
  return unstable_cache(
    async () => {
      try {
        const  Room = schema.rooms

      const employee = schema.employes
            const datePickerRooms = input && input.createdAt.length > 0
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
               const userFilterRooms = eq(Room.userId, user!.id);
        












    const datePickerEmploye = input && input.createdAt.length > 0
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
                
                const userFilterEmploye = eq(employee.userId, user!.id);
       

           const data = await db.transaction(async (tx) => {
    
   const roomCountQuery = tx
          .select({ count: count() })
          .from(Room)
          .where(and(userFilterRooms, datePickerRooms, messFilter )
          )
  .execute()
            .then((res) => res[0]?.count ?? 0)


         const employeeCountQuery = 
                       tx
                      .select({ count: count() })
                      .from(employee)
                      .where(and(userFilterEmploye, datePickerEmploye, messFilter ))
            
                      .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id))
             .execute()
                      .then((res) => res[0]?.count ?? 0)
            
    
       const roomFullCountQuery = tx
          .select({ count: count() })
          .from(Room)
          .where(and(userFilterRooms, datePickerRooms, messFilter , eq(Room.statusCapacity, "full"))
          )
  .execute()
            .then((res) => res[0]?.count ?? 0)



       const employeeNotActiveCountQuery = 
                       tx
                      .select({ count: count() })
                      .from(employee)
                      .where(and(userFilterEmploye, datePickerEmploye, messFilter, eq(employee.status, "not-active") ))
            
                      .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id))
             .execute()
                      .then((res) => res[0]?.count ?? 0)
            
        


        
          
            
              const [employeeResult, messResult, roomResult, messFull] = await Promise.all([
                roomCountQuery,
                  employeeCountQuery,
                  roomFullCountQuery,
                  employeeNotActiveCountQuery
                ]);


                     return {
                       "Total Rooms": employeeResult,
                       "Total Employe":messResult,
            "Total Full Rooms":  roomResult,
            "Total Employee Not Active" : messFull
      
          };
      })




     return {
          success: true,
          data: data,
          error: null
        };

}catch (error) {
        console.error('Export Report Data Error:', error);
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Fetch failed',
             data: {
             "Total Rooms": 0,
             "Total Employe": 0,
            "Total Full Rooms": 0,
            "Total Employee Not Active" : 0
          },

        };
      }
},
   [`export-data-Report-${user!.id}`, `data-report-mess-${messId}`,  JSON.stringify(input) ],
    {
      revalidate: 1, // Cache 1 detik saja untuk data export
      tags: [`user-${user!.id}`, "rooms", "mess", "employee" ,"export"],
    },
  )();


}