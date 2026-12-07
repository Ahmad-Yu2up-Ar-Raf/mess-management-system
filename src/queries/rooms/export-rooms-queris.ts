import "server-only";

import { db } from "@/db";
import * as schema from "@/db/schema";
import {

  and,
  asc,
  count,

  eq,
  inArray,


} from "drizzle-orm";


import { unstable_cache } from "@/lib/unstable-cache";

import { querisType } from "@/types";



const Room = schema.rooms




export async function exportRoomData({user, roomId, messId, Ids}: querisType) {
  return unstable_cache(
    async () => {
      try {
        const room = Room
        const employe = schema.employes
        const mess = schema.mess

const roomFilter = messId ? eq(room.meesId, messId ) : undefined


const selectedFilter = Ids ?  inArray(room.id, Ids)   : undefined
        const messFilter = roomId ? eq(room.id, roomId) : undefined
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
      
                  MessName: mess.name,
                 
                  employeeName: employe.name,
             
            })
            .from(Room)    
              .leftJoin(mess, eq(mess.id, room.meesId))
            
   .leftJoin(employe, eq(room.id, employe.roomId))
    .where(and(eq(Room.userId, user!.id), messFilter, roomFilter , selectedFilter) )
            .orderBy(asc(room.createdAt), employe.name);




          const groupedData = data.reduce((acc, row) => {
            const roomsKey = row.id;
            
            if (!acc[roomsKey]) {
              acc[roomsKey] = {
              id: row.id,
                name: row.name,
                 type: row.type,
                capacity: row.capacity,
                deskripcion: row.deskripcion,
                createdAt: row.createdAt,
                status: row.status,
             meesId: row.meesId, 
                statusCapacity: row.statusCapacity,
      
                  MessName: row.MessName,
                 
                  totalEmployees: 0,
                  employeesList: [],
              };
            }

            // Tambah employee jika ada
            if (row.employeeName) {
              const employee = {
             
                name: row.employeeName,
    
              };

              // Tambah ke room specific
         

              // Tambah ke total employees list untuk mess
              acc[roomsKey].employeesList.push(employee);
              acc[roomsKey].totalEmployees++;
            }
  

            return acc;
          }, {} as Record<number, any>);

          // Convert ke array dan format struktur final
          const formattedData = Object.values(groupedData).map((rooms: any) => ({
            ...rooms,
   employeesNames: rooms.employeesList.map((emp: any) => emp.name).join(", ") || "No Employees",
           
          }));



           const total = await tx
            .select({
              count: count(),
            })
            .from(Room)
            .where(and(eq(Room.userId, user!.id), messFilter, roomFilter, selectedFilter))
            .execute()
            .then((res) => res[0]?.count ?? 0);

          return {  success: true, data : formattedData, total };
     })


        return {
          success: true,
          data: data,
          count: total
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
    [`export-Room-data-${user!.id}${roomId ? `-room-${roomId}` : Ids ? `-rooms-${Ids}` : '' }`, `export-rooms-selected-id-${Ids}`, `export-rooms-data-${roomId}`, `export-rooms-mess-data-${messId}`],
    {
      revalidate: 1, // Cache 1 detik saja untuk data export
      tags: [`user-${user!.id}`, "rooms", "export"],
    },
  )();
}


