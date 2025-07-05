import "server-only";

import { db } from "@/db";
import * as schema from "@/db/schema";
import {

  and,
  count,
  desc,
  eq,

} from "drizzle-orm";


import { unstable_cache } from "@/lib/unstable-cache";

import { querisType } from "@/types";


const mess = schema.mess





export async function exportData({user,  messId} : querisType ) {
  return unstable_cache(
    async () => {
      try {
const rooms = schema.rooms
const employes = schema.employes

        const { data, total } = await db.transaction(async (tx) => {

          const rawData = await tx
            .select({
              // Mess data
              messId: mess.id,
              messName: mess.name,
              messLocation: mess.location,
              messCapacity: mess.capacityRoom,
              messType: mess.type,
              messDesckripcion: mess.deskripcion,
              messStatus: mess.status,
              
              // Room data
              
              roomName: rooms.name,
            
              
           
              employeeName: employes.name,
           
            })
            .from(mess)
            .where(eq(mess.userId, user!.id))
            .leftJoin(rooms, eq(mess.id, rooms.meesId))
            .leftJoin(employes, eq(rooms.id, employes.roomId))
                 
            .orderBy(desc(mess.createdAt), rooms.name, employes.name);

          // Group data by mess untuk struktur yang diinginkan
          const groupedData = rawData.reduce((acc, row) => {
            const messKey = row.messId;
            
            if (!acc[messKey]) {
              acc[messKey] = {
                id: row.messId,
                name: row.messName,
                location: row.messLocation || "N/A",
                deskripcion: row.messDesckripcion || "N/A",
                capacity: row.messCapacity || 0,
                type: row.messType,
                status: row.messStatus,
                rooms: {},
                totalEmployees: 0,
                employeesList: [],
              };
            }

            // Tambah room jika ada dan belum ada di group
            if (row.roomName && !acc[messKey].rooms[row.roomName]) {
              acc[messKey].rooms[row.roomName] = {
              
                name: row.roomName,
             
     
              };
            }

            // Tambah employee jika ada
            if (row.employeeName) {
              const employee = {
             
                name: row.employeeName,
    
              };

              // Tambah ke room specific
         

              // Tambah ke total employees list untuk mess
              acc[messKey].employeesList.push(employee);
              acc[messKey].totalEmployees++;
            }

            return acc;
          }, {} as Record<number, any>);

          // Convert ke array dan format struktur final
          const formattedData = Object.values(groupedData).map((mess: any) => ({
            ...mess,
            rooms: Object.values(mess.rooms),
            roomsList: Object.values(mess.rooms).map((room: any) => room.name).join(", ") || "No Rooms",
            employeesNames: mess.employeesList.map((emp: any) => emp.name).join(", ") || "No Employees",
          }));

          const total = await tx
            .select({
              count: count(),
            })
            .from(mess)
            .where(eq(mess.userId, user!.id))
            .execute()
            .then((res) => res[0]?.count ?? 0);

          return { success: true, data: formattedData, total };
        });

        return {
          success: true,
          data: data,
          count: total,
        };
      } catch (error) {
        console.error("Export mess Error:", error);
        return {
          success: false,
          error: error instanceof Error ? error.message : "Export failed",
          data: [],
          count: 0,
        };
      }
    },
  [`export-mess-data-${user!.id}${messId && `-mess-${messId}`}`, `export-data-mess-${messId}`],
    {
      revalidate: 1, // Cache 1 detik saja untuk data export
      tags: [`user-${user!.id}`, "mess", "export"],
    },
  )();
}

