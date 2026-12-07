"use server";

import { db } from "@/db/index";
import { type Employes, employes } from "@/db/schema";
import { takeFirstOrThrow } from "@/db/utils";
import { and, eq, inArray } from "drizzle-orm";

import { revalidateTag, unstable_noStore } from "next/cache";
import { getUser } from "@/queries/user";
import { getErrorMessage } from "@/lib/handle-error";

import type { CreateEmployeSchema, UpdateEmployeSchema } from "../validations/employee-validations";
import { exportEmployeeData } from "@/queries/employee/export-employee-queris";
import { querisType } from "@/types";

// Helper function untuk revalidate semua tags terkait
function revalidateEmployeeTags(userId: string) {
  revalidateTag("employee");
  revalidateTag("employee-list");
  revalidateTag("counts");
  revalidateTag("employee-status-counts");
  revalidateTag("employee-role-counts");
  revalidateTag("employee-gender-counts");
  revalidateTag(`user-${userId}`);
}

export async function createEmploye(input: CreateEmployeSchema) {
  unstable_noStore();
  try {
    const user = await getUser();

    await db
      .insert(employes)
      .values({
        userId: user!.id,
        name: input.name,
        birth: input.birth instanceof Date ? input.birth.toISOString().split('T')[0] : input.birth,
        phone: input.phone,
        status: input.status,
        role: input.role,
        gender: input.gender,
        email: input.email,
        nik: input.nik,
        address: input.address,
        roomId: input.room
      })
      .returning({
        id: employes.id,
      })
      .then(takeFirstOrThrow);

    // Revalidate semua tags terkait
    revalidateEmployeeTags(user?.id!);

    return {
      data: null,
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: getErrorMessage(err),
    };
  }
}

export async function updateEmploye(input: UpdateEmployeSchema & { id: number }) {
  unstable_noStore();
  try {
    const user = await getUser();
    
    const data = await db
      .update(employes)
      .set({
        name: input.name,
        birth: input.birth instanceof Date ? input.birth.toISOString().split('T')[0] : input.birth,
        phone: input.phone,
        status: input.status,
        role: input.role,
        gender: input.gender,
        email: input.email,
        nik: input.nik,
        roomId: input.room,
        address: input.address,
      })
      .where(and(eq(employes.id, input.id), eq(employes.userId, user!.id)))
      .returning({
        role: employes.role,
        status: employes.status,
        gender: employes.gender
      })
      .then(takeFirstOrThrow);

    // Revalidate semua tags terkait
    revalidateEmployeeTags(user?.id!);

    return {
      data: null,
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: getErrorMessage(err),
    };
  }
}

export async function updateEmployes(input: {
  ids: number[];
  role?: Employes["role"];
  status?: Employes["status"];
  gender?: Employes["gender"];
}) {
  unstable_noStore();
  try {
    const user = await getUser();

    const data = await db
      .update(employes)
      .set({
        role: input.role,
        status: input.status,
        gender: input.gender,
      })
      .where(and(inArray(employes.id, input.ids), eq(employes.userId, user!.id)))
      .returning({
        role: employes.role,
        status: employes.status,
        gender: employes.gender
      });

    // Revalidate semua tags terkait
    revalidateEmployeeTags(user?.id!);

    return {
      data: null,
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: getErrorMessage(err),
    };
  }
}

export async function deleteEmploye(input: { id: number }) {
  unstable_noStore();
  try {
    const user = await getUser();
    
    await db.transaction(async (tx) => {
      await tx.delete(employes).where(and(eq(employes.id, input.id), eq(employes.userId, user!.id)));
    });

    // Revalidate semua tags terkait
    revalidateEmployeeTags(user?.id!);

    return {
      data: null,
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: getErrorMessage(err),
    };
  }
}

export async function deleteEmployes(input: { ids: number[] }) {
  unstable_noStore();
  try {
    const user = await getUser();
    
    await db.transaction(async (tx) => {
      await tx.delete(employes).where(and(inArray(employes.id, input.ids), eq(employes.userId, user!.id)));
    });

    // Revalidate semua tags terkait
    revalidateEmployeeTags(user?.id!);

    return {
      data: null,
      error: null,
    };
  } catch (err) {
    return {
      data: null,
      error: getErrorMessage(err),
    };
  }
}



export async function exportEmployeeAction({ employeId, messId, roomId , Ids}: querisType) {
  unstable_noStore();
  try {
   

          const user = await getUser();
          if (!user) {
            return {
              success: false,
              error: "User not authenticated"
            };
          }
      
          const result = employeId ?  await exportEmployeeData({ user: user, employeId: employeId}) : messId ? await exportEmployeeData({ user: user, messId: messId}) :  roomId ? await exportEmployeeData({ user: user, roomId: roomId}) :  Ids ?  await exportEmployeeData({ Ids : Ids, user: user})  : await exportEmployeeData({ user: user})  ;
          
          if (!result.success) {
            return {
              success: false,
              error: result.error
            };
          }
      
          // Format data untuk CSV/Excel
          const formattedData = result.data.map((emp, i: number) => ({
           No: i + 1,
            "Employe Name": emp.name || 'N/A',
            NIK: emp.nik || 'N/A',
            Phone: emp.phone || 'N/A',
            'Room Name': emp.roomName || 'N/A',
            'Mess Name': emp.mess || 'N/A',
                        Status: emp.status || 'N/A',
                            Role: emp.role || 'N/A',
            Email: emp.email || 'N/A',
            Address: emp.address || 'N/A',
            'Birth Date': emp.birth ? new Date(emp.birth).toLocaleDateString('en-US') : 'N/A',
            Gender: emp.gender || 'N/A',
        

        
            'Created At': emp.createdAt ? new Date(emp.createdAt).toLocaleDateString('en-US') : 'N/A'
          }));
          

  revalidateEmployeeTags(user?.id!);

          return {
            success: true,
            data: formattedData,
            count: result.count
          };
   

  } catch (error) {
    console.error('Export Action Error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Export failed'
    };
  }
}