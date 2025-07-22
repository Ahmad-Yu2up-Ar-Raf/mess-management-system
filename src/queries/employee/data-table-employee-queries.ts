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





const employee = schema.employes



// Perbaikan untuk checkUserHasEmployees
export async function checkUserHasEmployees({user, messId, roomId} :  querisType  ): Promise<boolean> {
  return unstable_cache(
    async () => {
      try {
        const room = roomId ? eq(employee.roomId , roomId) : undefined
        const where = and(eq(employee.userId, user!.id), room)
        const result  = messId ?     await db
            .select({ count: count() })
            .from(employee)
            .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id))
            .where(
              and(
                eq(employee.userId, user!.id),
                eq(schema.rooms.meesId, messId)
              )
            )
            .limit(1)
            .execute() : await db
            .select({ count: count() })
            .from(employee)
            .where(where)
            .limit(1)
            .execute(); 
        return (result[0]?.count ?? 0) > 0;
      } catch (err) {
        console.error("[Check User Has Employees Error]:", err);
        return false;
      }
    },
    [`user-has-employees-${user!.id}${messId ? `-mess-${messId}` : roomId ?  `-room-${roomId}` : ''}`],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "employee", "user-has-data"],
    },
  )();
}

  


export async function getEmploye({getEmployeInput,  user,  messId, roomId}: querisType) {
  return unstable_cache(
    async () => {
      try {
      
        const offset = (getEmployeInput?.page! - 1) * getEmployeInput?.perPage!;
        const advancedTable = 
               getEmployeInput &&    getEmployeInput.filterFlag === "advancedFilters" ||
               getEmployeInput &&    getEmployeInput.filterFlag === "commandFilters";

        const advancedWhere = filterColumns({
          table: employee,
          filters: getEmployeInput?.filters!,
          joinOperator: getEmployeInput?.joinOperator!,
        });

        const userFilter = eq(employee.userId, user!.id);
        
        // ✅ PERBAIKAN: Konstruksi filter yang lebih aman
        const baseFilters = [userFilter];
        
        // Tambahkan filter mess hanya jika messId diberikan
        if (messId) {
          baseFilters.push(eq(schema.rooms.meesId, messId));
        }
        if (roomId) {
          baseFilters.push(eq(schema.employes.roomId, roomId));
        }
        
        if (advancedWhere) {
          baseFilters.push(advancedWhere);
        }

        const where = advancedTable
          ? and(...baseFilters)
          : and(
              ...baseFilters, 
        getEmployeInput &&      getEmployeInput.name ? ilike(employee.name, `%${getEmployeInput.name}%`) : undefined,
                getEmployeInput &&       getEmployeInput.status.length > 0
                ? inArray(employee.status, getEmployeInput.status)
                : undefined,
                 getEmployeInput &&      getEmployeInput.role.length > 0
                ? inArray(employee.role, getEmployeInput.role)
                : undefined,
                  getEmployeInput &&     getEmployeInput.gender.length > 0
                ? inArray(employee.gender, getEmployeInput.gender)
                : undefined,
                  getEmployeInput &&     getEmployeInput.createdAt.length > 0
                ? and(
                  getEmployeInput &&           getEmployeInput.createdAt[0]
                      ? gte(
                          employee.createdAt,
                          (() => {
                            const date = new Date(getEmployeInput.createdAt[0]);
                            date.setHours(0, 0, 0, 0);
                            return date.toISOString();
                          })(),
                        )
                      : undefined,
                    getEmployeInput.createdAt[1]
                      ? lte(
                          employee.createdAt,
                          (() => {
                            const date = new Date(getEmployeInput.createdAt[1]);
                            date.setHours(23, 59, 59, 999);
                            return date.toISOString();
                          })(),
                        )
                      : undefined,
                  )
                : undefined,
            );

        const orderBy =
              getEmployeInput &&     getEmployeInput.sort.length > 0
            ? getEmployeInput.sort.map((item) =>
                item.desc ? desc(employee[item.id]) : asc(employee[item.id]),
              )
            : [asc(employee.createdAt)];

        const { data, total } = await db.transaction(async (tx) => {
          // ✅ PERBAIKAN: Konstruksi query yang konsisten
          const dataQuery = tx
            .select({
              // Employee fields
              id: employee.id,
              name: employee.name,
              phone: employee.phone,
              nik: employee.nik,
              createdAt: employee.createdAt,
              gender: employee.gender,
              role: employee.role,
              status: employee.status,
              roomId: employee.roomId,
              email: employee.email,
              address: employee.address,
              birth: employee.birth,
              
              room: {
                id: schema.rooms.id,
                name: schema.rooms.name
              },
              mess: {
                id: schema.mess.id,
                name: schema.mess.name,
              
              }
            })
            .from(employee)
            .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id))
            .leftJoin(schema.mess, eq(schema.rooms.meesId, schema.mess.id));

          const countQuery = !messId ?  tx
              .select({
                count: count(),
              })
              .from(employee) :  tx
              .select({
                count: count(),
              })
              .from(employee)
              .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id)) ;
   
    

          const data = await dataQuery
            .where(where)
            .orderBy(...orderBy)
            .limit(getEmployeInput?.perPage!)
            .offset(offset);

          const total = await countQuery
            .where(where)
            .execute()
            .then((res) => res[0]?.count ?? 0);

 
          return { data, total };
        });

        return {
          data,
          pageCount: Math.ceil(total / getEmployeInput?.perPage!),
        };
      } catch (err) {
        console.error("[Query Error]:", err);
        return { data: [], pageCount: 0 };
      }
    },
    [`employee-list-${user!.id}${messId ? `employe-data-mess-${messId}` : roomId ? `employe-data-room-${roomId}` : ''}  `, JSON.stringify(getEmployeInput)], // ✅ Update cache key
    {
      revalidate: 1,
      tags: [`user-${user!.id}`, "employee", "employee-list"],
    },
  )();
}
type StatusType = "active" | "not-active";

function isValidStatus(status: any): status is StatusType {
  return status === "active" || status === "not-active";
}



export async function getEmployeeStatusCounts({user, messId, roomId, input}:  querisType) {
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
  const conditions = [eq(employee.userId, user!.id)];

            
          if (datePicker) {
            conditions.push(datePicker);
          }
           
        if (roomId) {
           conditions.push(eq(employee.roomId , roomId));
        }

          if (messId) {
   
            conditions.push(eq(schema.rooms.meesId, messId));
          }

        const query = messId ? db
          .select({
            status: employee.status,
            count: count(),
          })
          .from(employee) 
                .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id))
          :   db
          .select({
            status: employee.status,
            count: count(),
          })
          .from(employee) 
     ;


        return await query
          .where(and(...conditions))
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
      } catch (err) {
        console.error("[Count Error]:", err);
        return { active: 0, "not-active": 0 };
      }
    },
    [`employee-status-counts-${user!.id}${messId ? `-mess-${messId}` : roomId ?  `-room-${roomId}` : ''}`  , JSON.stringify(input)],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "employee", "employee-status-counts", "counts"],
    },
  )();
}




export async function getEmployesRoleCounts({ input, user, messId, roomId }: querisType) {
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
  const conditions = [eq(employee.userId, user!.id)];

            
          if (datePicker) {
            conditions.push(datePicker);
          }
           
        if (roomId) {
           conditions.push(eq(employee.roomId , roomId));
        }

          if (messId) {
   
            conditions.push(eq(schema.rooms.meesId, messId));
          }
        const data = await db.transaction(async (tx) => {
         const  query = messId ? tx
            .select({
              role: employee.role,
              count: count(),
            })
            .from(employee)
            .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id)) :
    tx
            .select({
              role: employee.role,
              count: count(),
            })
            .from(employee)
          // Konstruksi where conditions
        


          const data = await query
            .where(and(...conditions))
            .groupBy(employee.role)
            .having(gt(count(), 0))
            .then((res) =>
              res.reduce(
                (acc, { role, count }) => {
                  acc[role!] = count;
                  return acc;
                },
                {  
                  other: 0,
                  "HRD": 0,
                  supervisor: 0,
                  operator: 0,
                  engineer: 0,
                  mechanic: 0,
                  technician: 0,
                  driver: 0,
                },
              ),
            );
          
          return data;
        });
        
        return data;
      } catch (err) {
        console.error("[Count Error]:", err);
        return {
                   other: 0,
                  "HRD": 0,
          supervisor: 0,
          operator: 0,
          engineer: 0,
          mechanic: 0,
          technician: 0,
          driver: 0,
        };
      }
    },
    [`employee-role-counts-${user!.id}${messId ? `-mess-${messId}` : roomId ?  `-room-${roomId}` : ''}`, JSON.stringify(input)],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "employee", "employee-role-counts", "counts"],
    },
  )();
}




export async function getEmployesGenderCounts({ input, user, messId, roomId }:  querisType) {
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

        const data = await db.transaction(async (tx) => {
          const query = messId ? tx
            .select({
              gender: employee.gender,
              count: count(),
            })
            .from(employee)
.leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id)) : 
tx
            .select({
              gender: employee.gender,
              count: count(),
            })
            .from(employee)
          // Konstruksi where conditions
          const conditions = [eq(employee.userId, user!.id)];
          
          if (datePicker) {
            conditions.push(datePicker);
          }
        if (roomId) {
           conditions.push(eq(employee.roomId , roomId));
        }

          if (messId) {
    
            conditions.push(eq(schema.rooms.meesId, messId));
          }

          const data = await query
            .where(and(...conditions))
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
          
          return data;
        });

        return data;
      } catch (err) {
        console.error("[Count Error]:", err);
        return {
          male: 0,
          female: 0,
        };
      }
    },
    [`employee-gender-counts-${user!.id}${messId ? `-mess-${messId}` : roomId ?  `-room-${roomId}` : ''}`, JSON.stringify(input)],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "employee", "employee-gender-counts", "counts"],
    },
  )();
}









export async function RoomsAvailable({ user , searchInput }: querisType) {
  return unstable_cache(
    async () => {
      try {
        const Room = schema.rooms;
        const mess = schema.mess;
        const userFilter = eq(Room.userId, user!.id)
        const MainWhere = and(userFilter, eq(Room.status, "active") ,   eq(Room.statusCapacity, "available"))
        
                     const where = and(
                          MainWhere,
                            
                       searchInput &&       searchInput.available ? ilike(Room.name, `%${searchInput.available}%`) : undefined,
                     )
        // Query untuk mendapatkan data flat
          const { rawData, totalCount } = await db.transaction(async (tx) => { 
      
      
      
            const rawData = await tx 
          .select({
         
            messName: mess.name,
            roomId: Room.id,
            roomName: Room.name,
            createdAt: Room.createdAt
          })
          .from(Room)
          .leftJoin(mess, eq(Room.meesId, mess.id))
          .where(
           where
          )
          .limit(searchInput?.perPageAvailable!)
          .orderBy(desc(Room.createdAt));

              const totalCount = await tx
                      .select({
                        count: count(),
                      })
                      .from(Room)
                      .where(MainWhere)
                      .execute()
                      .then((res) => res[0]?.count ?? 0);
          
                    return { rawData, totalCount };
      })



        // Kelompokkan data berdasarkan mess
        const groupedData = rawData.reduce((acc, item) => {
          const messId = item.messName;
          
          // Cari apakah mess sudah ada di accumulator
          const existingMess = acc.find(group => group.mess === messId);
          
          if (existingMess) {
            // Jika mess sudah ada, tambahkan ruangan ke array rooms
            existingMess.rooms.push({
              id: item.roomId,
              name: item.roomName
            });
          } else {
            // Jika mess belum ada, buat grup baru
            acc.push({
          
              mess: item?.messName!,
              rooms: [{
                id: item.roomId,
                name: item.roomName
              }]
            });
          }
          
          return acc;
        }, [] as Array<{
     
          mess: string;
          rooms: Array<{
            id: number;
            name: string;
          }>;
        }>);

           return {
          groupedData,
          totalCount
        };
      } catch (err) {
        console.error("[RoomsAvailable Error]:", err);
      return {
          data: [],
          totalCount: 0
        };
      }
    },
    [`user-rooms-available-${user!.id}`,  JSON.stringify(searchInput)],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "rooms", "mess", "user-rooms"],
    },
  )();
}




