

"use server";

import { db } from "@/db/index";
import { type  Mess, mess,} from "@/db/schema";
import { takeFirstOrThrow } from "@/db/utils";
import {  and, eq, inArray, } from "drizzle-orm";

import { revalidateTag, unstable_noStore } from "next/cache";
import { getUser } from "@/queries/user";
import { getErrorMessage } from "@/lib/handle-error";
// import { findAvailableBed } from "@/queries/data-table-queries";

import type {  CreateMessSchema,  UpdateMessSchema } from "../validations/mess-validations";
import { exportData } from "@/queries/mess/export-mess-queris";
import { querisType } from "@/types";
import { exportReportData } from "@/queries/dashboard-queris";


function revalidateEmployeeTags(userId: string) {
   revalidateTag("mess");
    revalidateTag("counts");
    revalidateTag("mess-type-counts"); // FIX: Nama table yang benar
    revalidateTag("mess-capacity-counts");
    revalidateTag(`mess-status-counts`);
    revalidateTag(`user-${userId}`); // FIX: Tambah user-specific tag
}


export async function createMess(input: CreateMessSchema) {
  unstable_noStore();  try {


     const user = await getUser();

   await db
      .insert(mess)
      .values({
        userId: user!.id,
        name: input.name,
        location: input.location,
        capacityRoom: input.capacityRoom,
        type: input.type,
         deskripcion: input.deskripcion,
        status: input.status,
        capacityEmploye: input.capacityEmploye
      }) 
      .returning({
        id: mess.id,
      })
      .then(takeFirstOrThrow);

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


export async function updateMess(input: UpdateMessSchema & { id: number }) {
  unstable_noStore();
  try {
        const user = await getUser(); //
    const data = await db
      .update(mess)
      .set({
  
      
        name: input.name,
        location: input.location,
        
        type: input.type,
        capacityRoom: input.capacityRoom,
         deskripcion: input.deskripcion,
        status: input.status,
    capacityEmploye: input.capacityEmploye
      })
      .where(and(eq(mess.id, input.id), eq(mess.userId, user!.id)))
      .returning({
        type: mess.type,
        status: mess.status,
        statusCapacity: mess.statusCapacity
      })
      .then(takeFirstOrThrow);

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



export async function updateMesss(input: {
  ids: number[];
  type?: Mess["type"];
  status?: Mess["status"];
  statusCapacity?: Mess["statusCapacity"];
}) {
  unstable_noStore();
  try {

   const user = await getUser(); //

    const data = await db
      .update(mess)
      .set({
        type: input.type,
        status: input.status,
        statusCapacity: input.statusCapacity,
      })
      .where(and(inArray(mess.id, input.ids), eq(mess.userId, user!.id)))
      .returning({
  type: mess.type,
        status: mess.status,
        statusCapacity: mess.statusCapacity,
      })
      .then(takeFirstOrThrow);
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



export async function deleteMess(input: { id: number }) {
  unstable_noStore();
  try {
       const user = await getUser(); //
    await db.transaction(async (tx) => {
          
      await tx.delete(mess).where(and(eq(mess.id, input.id), eq(mess.userId, user!.id)));

  
    });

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

export async function deleteMesss(input: { ids: number[] }) {
  unstable_noStore();
  try {
     const user = await getUser(); //
    await db.transaction(async (tx) => {
      // Convert string IDs to numbers
     
      await tx.delete(mess).where(and(inArray(mess.id,input.ids), eq(mess.userId, user!.id)));

      // Note: Removed the task creation part since we're working with employes table
    });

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






export async function exportDataAction({ messId, Ids }: querisType) {
  unstable_noStore();
  try {
    const user = await getUser();
    if (!user) {
      return {
        success: false,
        error: "User not authenticated"
      };
    }

    const result =  messId ?  await exportData({ user: user, messId : messId}) : Ids ?  await exportData({ user: user , Ids: Ids}) : await exportData({ user: user})  ;
    
    if (!result.success) {
      return {
        success: false,
        error: result.error
      };
    }

    // Format data untuk CSV/Excel dengan struktur yang diinginkan client
    const formattedData = result.data.map((messData, i : number) => ({
      "No": i + 1,
      "Nama Mess": messData.name,
      "Lokasi": messData.location,
      "Kapasitas Ruangan Mess": messData.capacity,
      "Kapasitas Karyawan Mess": messData.capacityEmploye,
      "Tipe Mess": messData.type,
        deskripcion: messData.deskripcion || 'N/A',
      "Status Mess": messData.status,
      "Status Kapasitas": messData.Statuscapacity,
      "Jumlah Ruangan": messData.rooms.length,
      "Daftar Ruangan": messData.roomsList,
      "Total Penghuni": messData.totalEmployees,
      "Nama-nama Penghuni": messData.employeesNames,
      // Detail per ruangan (jika diperlukan)
 'Created At': messData.createdAt ? new Date(messData.createdAt).toLocaleDateString('en-US') : 'N/A'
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



export async function exportDataReportAction({ input }: querisType) {
  unstable_noStore();
  try {
    const user = await getUser();
    if (!user) {
      return {
        success: false,
        error: "User not authenticated"
      };
    }

    const result = await exportReportData({ user: user, input: input}) ;
    
    if (!result.success) {
      return {
        success: false,
        error: result.error
      };
    }

    // Format data untuk CSV/Excel dengan struktur yang diinginkan client
    const formattedData =  result.data
    revalidateEmployeeTags(user?.id!);

    return {
      success: true,
      data: formattedData,
      
    };

  } catch (error) {
    console.error('Export Action Error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Export failed'
    };
  }
}