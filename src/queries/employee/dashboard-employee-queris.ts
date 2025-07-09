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
import { User } from "@supabase/supabase-js";


import { ChartDataType, querisType } from "@/types";




const employee = schema.employes




  
export async function EmployeeCounts({input, user, messId, roomId,  Employeestatus, gender} :  querisType ): Promise<number> {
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
                       const EmployeestatusFilter = Employeestatus ? eq(employee.status, Employeestatus) : undefined
                       const genderFilter = gender ? eq(employee.gender, gender) : undefined
     const roomFilter = roomId ? eq(employee.roomId, roomId) : undefined
                const userFilter = eq(employee.userId, user!.id);
               const where = messId ?   and( userFilter, datePicker, eq(schema.rooms.meesId, messId), EmployeestatusFilter, genderFilter )  : and( userFilter, datePicker, roomFilter, EmployeestatusFilter, genderFilter ) 
            const data = await db.transaction(async (tx) => {
     
     
            const data =  
           tx
          .select({ count: count() })
          .from(employee)
          .where(where)

          .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id))
 
          .then((res) => res[0]?.count ?? 0)


          const result = await data
          return result
            })
 return data
      } catch (err) {
        console.error("[Check User Has messs Error]:", err);
         return 0;
      }
    },
    [`user-employee${Employeestatus && `-${Employeestatus}`}${gender && `-${gender}`}-count-${user!.id}${messId ? `employee-data-mess-count-${messId}` : roomId ? `employe-data-room-count-${roomId}` : ''} ` , JSON.stringify(input) , `user-employe-${Employeestatus}-count`, `user-employe-${gender}`, `user-rooms-${roomId}-employe`, `user-mess-${messId}-employe` ],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "employee", "user-mess-counts"],
    },
  )();
}


export async function exportEmployeeData(user: User) {
  return unstable_cache(
    async () => {
      try {
        // Query semua data employee tanpa pagination
        const employees = await db
          .select({
            id: employee.id,
            name: employee.name,
            nik: employee.nik,
            phone: employee.phone,
            email: employee.email,
            address: employee.address,
            birth: employee.birth,
            gender: employee.gender,
            role: employee.role,
            status: employee.status,
            roomName: schema.rooms.name, // Ini akan mengambil nama room dari join
            createdAt: employee.createdAt,
          })
          .from(employee)
          .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id))
          .where(eq(employee.userId, user!.id))
          .orderBy(desc(employee.createdAt));

        return {
          success: true,
          data: employees,
          count: employees.length
        };

      } catch (error) {
        console.error('Export Employee Error:', error);
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Export failed',
          data: [],
          count: 0
        };
      }
    },
    [`export-employee-data-${user!.id}`],
    {
      revalidate: 1, // Cache 1 detik saja untuk data export
      tags: [`user-${user!.id}`, "employee", "export"],
    },
  )();
}



















export async function getEmployesCountsByDate({ input ,user, roomId}:  querisType) { 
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
               const where =  and( userFilter, datePicker ,roomFilter) 
            const data = await db.transaction(async (tx) => {
     
     const dateSql = sql`TO_CHAR(${schema.employes.createdAt}, 'YYYY-MM-DD')`

            const data = await tx    .select({ 
              date: dateSql.mapWith(String),
               employe: count() })
          .from(employee)
          .where(where)
           .groupBy(dateSql)
 .orderBy(dateSql)
.execute()
          .then((res) =>
            res.map((item) => ({
              date: item.date,
              employe: item.employe,
            })),
          );

            return data
})


     return data;

}catch (error) {
        console.error("[Check User Has rooms Error]:", error);
        return {
          error: error instanceof Error ? error.message : 'Export failed',
          data: [],
        };
      }
    },
    [`user-employe-count-by-date-${user!.id}${roomId ? `-room-${roomId}` : ''}` , `user-employe-room-${roomId}-count-by-date`, JSON.stringify(input)],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "employe", "user-empploye-count"],
    },
  )();
}










