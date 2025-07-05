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
import { User } from "@supabase/supabase-js";
import type {  GetCountsSchema } from "@/lib/validations/mess-validations";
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
      tags: [`user-${user!.id}`, "messs", "user-messs-employee-count"],
    },
  )();
}







export async function MessCount({input, user,  statusCapacity , status  } :   querisType & {
  statusCapacity?: 'full' | 'available'
  status?: "active" | "not-active"
}): Promise<number> {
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
               const statusFilter = status ? eq(mess.status, status) : undefined
               const status_capacity = statusCapacity ? eq(mess.statusCapacity, statusCapacity) : undefined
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
    [`user-${user!.id}-mess-${status && `-${status}`}${statusCapacity && `-${statusCapacity}`}-count`,  JSON.stringify(input)],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "mess", "user-mess"],
    },
  )();
}