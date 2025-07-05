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


import { querisType } from "@/types";




const employee = schema.employes




  
export async function EmployeeCounts({input, user, messId, roomId, status, gender} :  querisType & {
  gender?: "male" | "female",
  status?: "active" | "not-active"
}): Promise<number> {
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
                       const statusFilter = status ? eq(employee.status, status) : undefined
                       const genderFilter = gender ? eq(employee.gender, gender) : undefined
     const roomFilter = roomId ? eq(employee.roomId, roomId) : undefined
                const userFilter = eq(employee.userId, user!.id);
               const where = messId ?   and( userFilter, datePicker, eq(schema.rooms.meesId, messId), statusFilter, genderFilter )  : and( userFilter, datePicker, roomFilter, statusFilter, genderFilter ) 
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
    [`user-employee${status && `-${status}`}${gender && `-${gender}`}-count-${user!.id}${messId ? `employee-data-mess-count-${messId}` : roomId ? `employe-data-room-count-${roomId}` : ''} ` , JSON.stringify(input) , `user-employe-${status}-count`, `user-employe-${gender}`, `user-rooms-${roomId}-employe`, `user-mess-${messId}-employe` ],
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


interface ChartDataType {
  date: string;
  employe?: number;
  mess?: number;
  rooms?: number;
}


export async function getCountsByDate({ input ,user}: querisType): Promise<ChartDataType[]>  { 
return unstable_cache(
    async () => {
      try {
        const mess = schema.mess;
        const room = schema.rooms;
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
     


  const datePickerMess =  input && input.createdAt.length > 0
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

   const datePickerRoom = input && input.createdAt.length > 0
          ? and(
              input.createdAt[0]
                ? gte(
                    schema.rooms.createdAt,
                    (() => {
                      const date = new Date(input.createdAt[0]);
                      date.setHours(0, 0, 0, 0);
                      return date.toISOString();
                    })(),
                  )
                : undefined,
              input.createdAt[1]
                ? lte(
                    schema.rooms.createdAt,
                    (() => {
                      const date = new Date(input.createdAt[1]);
                      date.setHours(23, 59, 59, 999);
                      return date.toISOString();
                    })(),
                  )
                : undefined,
            )
          : undefined;

                const userFilter = eq(employee.userId, user!.id);
                const userFilter1 = eq(room.userId, user!.id);
                const userFilter2 = eq(mess.userId, user!.id);

                const whereRoom = and(userFilter1, datePickerRoom);
   const whereMess = and(userFilter2, datePickerMess);
const where =  and( userFilter, datePicker ) 



     const dateSql = sql`TO_CHAR(${schema.employes.createdAt}, 'YYYY-MM-DD')`
     const dateSqlroom = sql`TO_CHAR(${room.createdAt}, 'YYYY-MM-DD')`
     const dateSqlmess = sql`TO_CHAR(${mess.createdAt}, 'YYYY-MM-DD')`


               
            const data = await db.transaction(async (tx) => {
     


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

            const dataMess = await tx    .select({ 
              date: dateSql.mapWith(String),
               mess: count() })
          .from(mess)
          .where(whereMess)
           .groupBy(dateSqlmess)
 .orderBy(dateSqlmess)
.execute()
          .then((res) =>
            res.map((item) => ({
              date: item.date,
              mess: item.mess,
            })),
          );


            const dataRooms = await tx    .select({ 
              date: dateSql.mapWith(String),
               rooms: count() })
          .from(room)
          .where(whereRoom)
           .groupBy(dateSqlroom)
 .orderBy(dateSqlroom)
.execute()
          .then((res) =>
            res.map((item) => ({
              date: item.date,
              rooms: item.rooms,
            })),
          );




            // Gabungkan data employe, mess, dan rooms berdasarkan tanggal
    // Gabungkan semua data berdasarkan tanggal
          const allDates = new Set([
            ...data.map(item => item.date),
            ...dataMess.map(item => item.date),
            ...dataRooms.map(item => item.date),
          ]);

          // Create maps untuk lookup yang efisien
          const employeMap = new Map(data.map(item => [item.date, item.employe]));
          const messMap = new Map(dataMess.map(item => [item.date, item.mess]));
          const roomsMap = new Map(dataRooms.map(item => [item.date, item.rooms]));

          // Gabungkan data
          const combinedData: ChartDataType[] = Array.from(allDates)
            .sort()
            .map(date => ({
              date,
              employe: employeMap.get(date) || 0,
              mess: messMap.get(date) || 0,
              rooms: roomsMap.get(date) || 0,
            }));

          return combinedData;
})


     return data;

}catch (error) {
        console.error("[Check User Has rooms Error]:", error);
      return [];
      }
    },
  [`user-counts-by-date-${user!.id}`, JSON.stringify(input)],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "employes", "mess", "rooms", "counts-by-date"],
    }
  )();
}



export async function getCountsByDateEmployeRooms({ input ,user , messId}: querisType): Promise<ChartDataType[]>  { 
return unstable_cache(
    async () => {
      try {
    
        const room = schema.rooms;
        const messRooms = messId ? eq(room.meesId, messId) : undefined
       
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
     



   const datePickerRoom = input && input.createdAt.length > 0
          ? and(
              input.createdAt[0]
                ? gte(
                    schema.rooms.createdAt,
                    (() => {
                      const date = new Date(input.createdAt[0]);
                      date.setHours(0, 0, 0, 0);
                      return date.toISOString();
                    })(),
                  )
                : undefined,
              input.createdAt[1]
                ? lte(
                    schema.rooms.createdAt,
                    (() => {
                      const date = new Date(input.createdAt[1]);
                      date.setHours(23, 59, 59, 999);
                      return date.toISOString();
                    })(),
                  )
                : undefined,
            )
          : undefined;

                const userFilter = eq(employee.userId, user!.id);
                const userFilter1 = eq(room.userId, user!.id);
              

                const whereRoom = and(userFilter1, datePickerRoom, messRooms);

const where = messId ?   and( userFilter, datePicker, messRooms ) :
 and( userFilter, datePicker ) 



     const dateSql = sql`TO_CHAR(${schema.employes.createdAt}, 'YYYY-MM-DD')`
     const dateSqlroom = sql`TO_CHAR(${room.createdAt}, 'YYYY-MM-DD')`


               
            const data = await db.transaction(async (tx) => {
     
const employeSelect = !messId ? tx 
    .select({ 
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
          ) :   
          tx 
          .select({ 
              date: dateSql.mapWith(String),
               employe: count() })
          .from(employee)
          .where(where)
           .groupBy(dateSql)
 .orderBy(dateSql)
   .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id))
    
.execute()
          .then((res) =>
            res.map((item) => ({
              date: item.date,
              employe: item.employe,
            })), 
          ) 

            const data = await employeSelect  ;



            const dataRooms = await tx    .select({ 
              date: dateSql.mapWith(String),
               rooms: count() })
          .from(room)
          .where(whereRoom)
           .groupBy(dateSqlroom)
 .orderBy(dateSqlroom)
.execute()
          .then((res) =>
            res.map((item) => ({
              date: item.date,
              rooms: item.rooms,
            })),
          );




            // Gabungkan data employe, mess, dan rooms berdasarkan tanggal
    // Gabungkan semua data berdasarkan tanggal
          const allDates =   new Set([
            ...data.map(item => item.date),
            ...dataRooms.map(item => item.date),
          ])  ;

          // Create maps untuk lookup yang efisien
          const employeMap = new Map(data.map(item => [item.date, item.employe]));
        
          const roomsMap = new Map(dataRooms.map(item => [item.date, item.rooms]));

          // Gabungkan data
          const combinedData: ChartDataType[] =     Array.from(allDates)
            .sort()
            .map(date => ({
              date,
              employe: employeMap.get(date) || 0,
              rooms: roomsMap.get(date) || 0,
            })) ;

          return combinedData;
})


     return data;

}catch (error) {
        console.error("[Check User Has rooms Error]:", error);
      return [];
      }
    },
  [`user-counts-by-date-employe-rooms-${user!.id}`, `user-mess-${messId}-data-count-by-date` ,JSON.stringify(input)],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "employes", "mess", "rooms", "counts-by-date"],
    }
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










