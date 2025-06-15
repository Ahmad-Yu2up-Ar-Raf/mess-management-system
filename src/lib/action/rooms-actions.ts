

"use server";

import { db } from "@/db/index";
import { type  Rooms, rooms,} from "@/db/schema";
import { takeFirstOrThrow } from "@/db/utils";
import {  eq, inArray, } from "drizzle-orm";

import { revalidateTag, unstable_noStore } from "next/cache";
import { getUser } from "@/queries/user";
import {  getErrorMessage } from "@/lib/handle-error";
// import { findAvailableBed } from "@/queries/data-table-queries";

import type { CreateRoomsSchema, UpdateRoomsSchema } from "../validations/rooms-validations";
import { exportRoomData } from "@/queries/data-rooms-queris";



function revalidateEmployeeTags(userId: string) {

    revalidateTag("rooms");
    revalidateTag("counts");
    revalidateTag("rooms-type-counts"); // FIX: Nama table yang benar
    revalidateTag("rooms-capacity-counts");
    revalidateTag(`rooms-status-counts`);
    revalidateTag(`user-${userId}`); // FIX: Tambah user-specific tag
}


export async function createRoom(input: CreateRoomsSchema) {
  unstable_noStore();  try {


     const user = await getUser();

   await db
      .insert(rooms)
      .values({
        userId: user?.id!  ,
        name: input.name,
       capacity: input.capacityEmployee,
        type: input.type,
         deskripcion: input.deskripcion,
        status: input.status,
        statusCapacity: input.capacity_status,
       meesId: input.mess
      })
      .returning({
        id: rooms.id,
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


export async function updateRoom(input: UpdateRoomsSchema & { id: number }) {
  unstable_noStore();
  try {
        const user = await getUser(); //
    const data = await db
      .update(rooms)
      .set({
  
        
        name: input.name,
      
        
      capacity: input.capacityEmployee,
        type: input.type,
       meesId: input.mess,
         deskripcion: input.deskripcion,
        status: input.status,
        statusCapacity: input.capacity_status
      })
      .where(eq(rooms.id, input.id))
      .returning({
        type: rooms.type,
        status: rooms.status,
        statusCapacity: rooms.statusCapacity
      })
      .then(takeFirstOrThrow);

revalidateTag("rooms");
    revalidateTag("counts");
          revalidateTag(`user-${user?.id}`); // FIX
    if (data.type === input.type) {
 revalidateTag("rooms-type-counts");
    }
    if (data.statusCapacity === input.capacity_status) {
        revalidateTag("rooms-capacity-counts");
    }
    if (data.status === input.status) {
      revalidateTag(`rooms-status-counts`);
    }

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



export async function updateRooms(input: {
  ids: number[];
  type?: Rooms["type"];
  status?: Rooms["status"];
  statusCapacity?: Rooms["statusCapacity"];
}) {
  unstable_noStore();
  try {

   const user = await getUser(); //

    const data = await db
      .update(rooms)
      .set({
        type: input.type,
        status: input.status,
        statusCapacity: input.statusCapacity,
      })
      .where(inArray(rooms.id, input.ids))
      .returning({
        type: rooms.type,
        status: rooms.status,
        statusCapacity: rooms.statusCapacity,
      })
      .then(takeFirstOrThrow);
revalidateTag("rooms");
    revalidateTag("counts");
          revalidateTag(`user-${user?.id}`); // FIX
    if (data.type === input.type) {
 revalidateTag("rooms-type-counts");
    }
    if (data.statusCapacity === input.statusCapacity) {
        revalidateTag("rooms-capacity-counts");
    }
    if (data.status === input.status) {
      revalidateTag(`rooms-status-counts`);
    }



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



export async function deleteRoom(input: { id: number }) {
  unstable_noStore();
  try {
       const user = await getUser(); //
    await db.transaction(async (tx) => {
          
      await tx.delete(rooms).where(eq(rooms.id, input.id));

  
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

export async function deleteRooms(input: { ids: number[] }) {
  unstable_noStore();
  try {
     const user = await getUser(); //
    await db.transaction(async (tx) => {
      // Convert string IDs to numbers
     
      await tx.delete(rooms).where(inArray(rooms.id,input.ids));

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




export async function exportRoomsAction() {
  unstable_noStore();
  try {
   

          const user = await getUser();
          if (!user) {
            return {
              success: false,
              error: "User not authenticated"
            };
          }
      
          const result = await exportRoomData(user);
          
          if (!result.success) {
            return {
              success: false,
              error: result.error
            };
          }
      
          // Format data untuk CSV/Excel
          const formattedData = result.data.map(emp => ({
            ID: emp.id,
            Name: emp.name ,
            'Capacity Room': emp.capacity || 'N/A',
             Type: emp.type,
             Deskskripcion: emp.deskripcion  || 'N/A',
                   'Status Capacity': emp.statusCapacity ,
            
            Status: emp.status  ,
            'Mess Name': emp.MessName  , // Ini akan terisi karena dari join
            'Created At': emp.createdAt ? new Date(emp.createdAt).toLocaleDateString('id-ID') : 'N/A'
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