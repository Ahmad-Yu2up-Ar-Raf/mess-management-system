import { unstable_cache } from "@/lib/unstable-cache"
import * as schema from "@/db/schema";
import { ChartDataType, querisType } from "@/types";
import { and, count, desc, eq, gt, gte, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { union } from "drizzle-orm/pg-core";


export async function exportReportData({user, Employeestatus, input, gender, RoomsstatusCapacity, Roomsstatus , messId  , Messtatus, MesstatusCapacity , roomId }: querisType) {
  return unstable_cache(
    async () => {
      try {
        const  Room = schema.rooms
      const mess = schema.mess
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
                 const userFilterEmploye = eq(employee.userId, user!.id);
                   const userFilterMess = eq(mess.userId, user!.id);
               const statusFilterRooms = Roomsstatus ? eq(Room.status, Roomsstatus) : undefined
               const status_capacityRooms = RoomsstatusCapacity ? eq(Room.statusCapacity, RoomsstatusCapacity) : undefined
               const status_capacityRooms_full =  eq(Room.statusCapacity, "full") 
              const whereRooms =  and( userFilterRooms, datePickerRooms,   statusFilterRooms    ,
              status_capacityRooms , messFilter) 
              const whereRoomsFull =  and( userFilterRooms, datePickerRooms,   statusFilterRooms    ,
              status_capacityRooms_full , messFilter) 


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
    
           
               const statusFilterMess = Messtatus ? eq(mess.status, Messtatus) : undefined
               const status_capacityMess = MesstatusCapacity ? eq(mess.statusCapacity, MesstatusCapacity) : undefined
               const status_capacityFull = eq(mess.statusCapacity, "full") 
              const whereMess =  and( userFilterMess, datePickerMess,   statusFilterMess    ,
              status_capacityMess ) 
              







   type StatusType = "active" | "not-active";
        function isValidStatus(status: string): status is StatusType {
  return status === "active" || status === "not-active";
}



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
                       const EmployeestatusFilter = Employeestatus ? eq(employee.status, Employeestatus) : undefined
                       const genderFilter = gender ? eq(employee.gender, gender) : undefined
     const roomFilter = roomId ? eq(employee.roomId, roomId) : undefined
              // const statusActiveEmploye = eq(employee.status, "active")
              // const statusActiveMess = eq(mess.status, "active")
              // const statusActiveRooms = eq(Room.status, "active")


              
               const whereEmploye = messId ?   and(userFilterEmploye, datePickerEmploye, eq(schema.rooms.meesId, messId), EmployeestatusFilter, genderFilter )  : and( userFilterEmploye, datePickerEmploye, roomFilter, EmployeestatusFilter, genderFilter ) 

           const data = await db.transaction(async (tx) => {
    
         const employeeCountQuery = 
                       tx
                      .select({ count: count() })
                      .from(employee)
                      .where(whereEmploye)
            
                      .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id))
             .execute()
                      .then((res) => res[0]?.count ?? 0)
            
    
           const messCountQuery =  tx
          .select({ count: count() })
          .from(mess)
          .where(
          whereMess
          )
  .execute()
            .then((res) => res[0]?.count ?? 0)
            ;






         

const employeeStatusCount = tx
                   .select({
                     status: employee.status,
                     count: count(),
                   })
                   .from(employee) 
         .where(and(whereEmploye))
                  .groupBy(employee.status)
                  .having(gt(count(employee.status), 0))
                  .then((res) =>
                    res.reduce(
                      (acc, { status, count }) => {
                        if (isValidStatus(status)) {
                          acc[status] = count;
                        }
                        return acc;
                      },
                      { active: 0, "not-active": 0 } as Record<StatusType, number>,
                    ),
                  );



const messStatusCount = tx
  .select({
            status: mess.status,
            count: count(),
          })
          .from(mess)
          .where(whereMess)
          .groupBy(mess.status)
          .having(gt(count(mess.status), 0))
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



          const roomsStatusCount = tx
                    .select({
                      status: Room.status,
                      count: count(),
                    })
                    .from(Room)
                    .where(whereRooms)
                    .groupBy(Room.status)
                    .having(gt(count(Room.status), 0))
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


const genderEmployee =   tx
.select({
              gender: employee.gender,
              count: count(),
            })
            .from(employee)
  .where(whereEmploye)
            .groupBy(employee.gender)
            .having(gt(count(), 0))
            .then((res) =>
              res.reduce(
                (acc, { gender, count }) => {
                  acc[gender!] = count;
                  return acc;
                },
                {
                  male: 0,
                  female: 0,
                },
              ),
            );



const roomsTypeGender = tx
.select({
            type: Room.type,
            count: count(),
          })
          .from(Room)
          .where(whereRooms)
          .groupBy(Room.type)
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


          const messTypeGender = tx
               .select({
                      type: mess.type,
                      count: count(),
                    })
                    .from(mess)
                    .where(whereMess)
                    .groupBy(mess.type)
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



           const roomCountQuery = !messId ? tx
          .select({ count: count() })
          .from(Room)
          .where(
          whereRooms
          )
  .execute()
            .then((res) => res[0]?.count ?? 0)
            : 
             tx
          .select({ count: count() })
          .from(Room)
          .where(
          whereRooms
          )
.leftJoin(mess, eq(mess.id, Room.meesId))
            .then((res) => res[0]?.count ?? 0)
            ;





const messStatusCapacityQuery = tx
          .select({
            type: mess.statusCapacity,
            count: count(),
          })
          .from(mess)
          .where(whereMess)
          .groupBy(mess.statusCapacity)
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

const RoomsstatusCapacityQuery = tx
          .select({
            type: Room.statusCapacity,
            count: count(),
          })
          .from(Room)
          .where(whereRooms)
          .groupBy(Room.statusCapacity)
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

              const [employeeResult, messResult, roomResult, employeeStatus,messStatus, roomsStatus, genderEmploye, roomsType, messType, messStatusCapacity, RoomsstatusCapacity ] = await Promise.all([
                  employeeCountQuery,
                  messCountQuery,
                  roomCountQuery,
                employeeStatusCount,
                messStatusCount,
                roomsStatusCount,
                genderEmployee,
                roomsTypeGender,
                messTypeGender,
                messStatusCapacityQuery,
                RoomsstatusCapacityQuery
                ]);


                     return {
                       "Total Mess": messResult,
                       "Total Ruangan": roomResult,
            "Total Karyawan":  employeeResult,
         
             "Employee Status" : employeeStatus,
             "Mess Status" : messStatus,
             "Rooms Status": roomsStatus,
             "Gender Employee" : genderEmploye,
             "Rooms Type": roomsType,
             "Mess Type": messType,
             "Mess Status Capacity" : messStatusCapacity,
             "Rooms Status Capacity" : RoomsstatusCapacity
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
          error: error instanceof Error ? error.message : 'Export failed',
             data: {
               "Total Mess": 0,
               "Total Ruangan": 0,
            "Total Karyawan":  0,
                             "Employee Status" : { active: 0, "not-active": 0 },
                             "Mess Status" : { active: 0, "not-active": 0 },
                             "Rooms Status" : { active: 0, "not-active": 0 },
                             "Gender Employee": {
          male: 0,
          female: 0,
        },
        "Rooms Type":  {
                male: 0,
                female: 0,
                mixture: 0,
              },
        "Mess Type":  {
                male: 0,
                female: 0,
                mixture: 0,
              },
              "Mess Status Capacity" : {
                full: 0,
                available: 0
              },
              "Rooms Status Capacity" : {
                full: 0,
                available: 0
              },
          },

        };
      }
},
   [`export-data-Report-${user!.id}`,  JSON.stringify(input) ],
    {
      revalidate: 1, // Cache 1 detik saja untuk data export
      tags: [`user-${user!.id}`, "rooms", "mess", "employee" ,"export"],
    },
  )();


}

export async function ReportDataQueris({user, Employeestatus, input, gender, RoomsstatusCapacity, Roomsstatus , messId  , Messtatus, MesstatusCapacity , roomId }: querisType) {
  return unstable_cache(
    async () => {
      try {
        const  Room = schema.rooms
      const mess = schema.mess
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
               const statusFilterRooms = Roomsstatus ? eq(Room.status, Roomsstatus) : undefined
               const status_capacityRooms = RoomsstatusCapacity ? eq(Room.statusCapacity, RoomsstatusCapacity) : undefined
              const whereRooms =  and( userFilterRooms, datePickerRooms,   statusFilterRooms    ,
              status_capacityRooms , messFilter) 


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
    
               const userFilterMess = eq(mess.userId, user!.id);
               const statusFilterMess = Messtatus ? eq(mess.status, Messtatus) : undefined
               const status_capacityMess = MesstatusCapacity ? eq(mess.statusCapacity, MesstatusCapacity) : undefined
               const status_capacityFull = eq(mess.statusCapacity, "full") 
              const whereMess =  and( userFilterMess, datePickerMess,   statusFilterMess    ,
              status_capacityMess ) 
              const whereMessFull =  and( userFilterMess, datePickerMess,   statusFilterMess    ,
              status_capacityFull ) 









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
                       const EmployeestatusFilter = Employeestatus ? eq(employee.status, Employeestatus) : undefined
                       const genderFilter = gender ? eq(employee.gender, gender) : undefined
     const roomFilter = roomId ? eq(employee.roomId, roomId) : undefined
                const userFilterEmploye = eq(employee.userId, user!.id);
               const whereEmploye = messId ?   and(userFilterEmploye, datePickerEmploye, eq(schema.rooms.meesId, messId), EmployeestatusFilter, genderFilter )  : and( userFilterEmploye, datePickerEmploye, roomFilter, EmployeestatusFilter, genderFilter ) 

           const data = await db.transaction(async (tx) => {
    
         const employeeCountQuery = 
                       tx
                      .select({ count: count() })
                      .from(employee)
                      .where(whereEmploye)
            
                      .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id))
             .execute()
                      .then((res) => res[0]?.count ?? 0)
            
    
           const messCountQuery =  tx
          .select({ count: count() })
          .from(mess)
          .where(
          whereMess
          )
  .execute()
            .then((res) => res[0]?.count ?? 0)
            ;
           const messCountQueryFull =  tx
          .select({ count: count() })
          .from(mess)
          .where(
          whereMessFull
          )
  .execute()
            .then((res) => res[0]?.count ?? 0)
            ;
        


           const roomCountQuery = !messId ? tx
          .select({ count: count() })
          .from(Room)
          .where(
          whereRooms
          )
  .execute()
            .then((res) => res[0]?.count ?? 0)
            : 
             tx
          .select({ count: count() })
          .from(Room)
          .where(
          whereRooms
          )
.leftJoin(mess, eq(mess.id, Room.meesId))
            .then((res) => res[0]?.count ?? 0)
            ;
            
              const [employeeResult, messResult, roomResult, messFull] = await Promise.all([
                  employeeCountQuery,
                  messCountQuery,
                  roomCountQuery,
                  messCountQueryFull
                ]);


                     return {
                       "Total Mess": messResult,
                       "Total Ruangan": roomResult,
            "Total Karyawan":  employeeResult,
            "Total Mess Full" : messFull
      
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
               "Total Mess": 0,
               "Total Ruangan": 0,
            "Total Karyawan":  0,
                    "Total Mess Full" : 0
          },

        };
      }
},
   [`data-Report-${user!.id}`,  JSON.stringify(input) ],
    {
      revalidate: 1, // Cache 1 detik saja untuk data export
      tags: [`user-${user!.id}`, "rooms", "mess", "employee" ,"export"],
    },
  )();


}
    const employee = schema.employes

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
              date: dateSqlmess.mapWith(String),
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
              date: dateSqlroom.mapWith(String),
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

export async function   RoomsMessDataCounts ({input, user } :   querisType) {
  return unstable_cache(
    async () => {
      try {
      const Room = schema.rooms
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
              date: dateSqlroom.mapWith(String),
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




