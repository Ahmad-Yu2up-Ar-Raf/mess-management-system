import "server-only";

import { db } from "@/db";
import * as schema from "@/db/schema";
import {

  and,
  asc,
  desc,
  eq,
  inArray,

} from "drizzle-orm";

import { unstable_cache } from "@/lib/unstable-cache";
import { User } from "@supabase/supabase-js";
import { querisType } from "@/types";




const employee = schema.employes



  













export async function exportEmployeeData({user , employeId, messId, roomId, Ids}: querisType) {
  return unstable_cache(
    async () => {
      try {
        const employeFilter = employeId ?  eq(employee.id, employeId) : undefined
const userFilter = eq(employee.userId, user!.id)
const whereRoom = roomId ? eq(employee.roomId, roomId) : undefined
const selectedExport  = Ids ? inArray(employee.id, Ids) : undefined
const where = messId ? and(userFilter, employeFilter, whereRoom, eq(schema.rooms.meesId, messId)) :   and(userFilter, employeFilter, whereRoom, selectedExport)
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
            roomName: schema.rooms.name, 
             mess: schema.mess.name,
            createdAt: employee.createdAt,
          })
          .from(employee)
          .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id))
          .leftJoin(schema.mess, eq(schema.rooms.meesId, schema.mess.id))
          .where(where)
          .orderBy(asc(employee.createdAt));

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
    [`export-employee-data-${user!.id}${employeId ? `-employe-${employeId}` : Ids ? `-employee-${Ids}` : ''}`, `export-user-rooms-${roomId}-employe`, `export-user-mess-${messId}-employe` , `export-employe-${employeId}`],
    {
      revalidate: 1, // Cache 1 detik saja untuk data export
      tags: [`user-${user!.id}`, "employee", "export"],
    },
  )();
}





















