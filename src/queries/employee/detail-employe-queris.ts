import "server-only";

import { db } from "@/db";
import * as schema from "@/db/schema";
import {
  and,

  eq,

  
} from "drizzle-orm";


import { unstable_cache } from "@/lib/unstable-cache";
import { User } from "@supabase/supabase-js";



const employee = schema.employes



  


export async function getDetailEmploye(user: User, id: number) {
  return unstable_cache(
    async () => {
      try {
             const userFilter = eq(employee.userId, user.id);
              const dataFilter = eq(employee.id, id);
              const where = and(userFilter, dataFilter);
      

   

        const data = await db.transaction(async (tx) => {
          // ✅ PERBAIKAN: Konstruksi query yang konsisten
          const dataQuery = await tx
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
              
              room:  schema.rooms.name,
        
              mess: schema.mess.name,
           
            })
            .from(employee)
            .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id))
            .leftJoin(schema.mess, eq(schema.rooms.meesId, schema.mess.id))
            .limit(1)
     .where(where)

   
    


       
      



 
          return dataQuery[0] || null;
        });

    return { data, success: true };
      } catch (err) {
        console.error("[Query Error]:", err);
       return { data: null, error: err, success: false };
      }
    },
    [`employee-detail-${user.id}`],
    {
      revalidate: 1,
      tags: [`user-${user.id}`, "employee", "employee-detail"],
    },
  )();
}



