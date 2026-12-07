

"use server";

import { db } from "@/db/index";
import { type  Rooms, rooms,} from "@/db/schema";
import { takeFirstOrThrow } from "@/db/utils";
import {  and, eq, inArray, } from "drizzle-orm";

import { revalidateTag, unstable_noStore } from "next/cache";
import { getUser } from "@/queries/user";
import {  getErrorMessage } from "@/lib/handle-error";
// import { findAvailableBed } from "@/queries/data-table-queries";

import type { CreateRoomsSchema, UpdateRoomsSchema } from "../validations/rooms-validations";
import { exportRoomData } from "@/queries/rooms/export-rooms-queris";
import { assertRoomSlotAvailable } from "@/queries/rooms/room-eligibility";
import { querisType } from "@/types";




function revalidateEmployeeTags(userId: string) {

    revalidateTag("rooms");
    revalidateTag("counts");
    revalidateTag("rooms-type-counts"); 
    revalidateTag("rooms-capacity-counts");
    revalidateTag(`rooms-status-counts`);
    revalidateTag(`user-${userId}`); 
}


export async function createRoom(input: CreateRoomsSchema) {
  unstable_noStore();
  try {
    const user = await getUser();

    if (!user) {
      return {
        data: null,
        error: "You must be signed in to create a room.",
      };
    }

    await db.transaction(async (tx) => {
      await assertRoomSlotAvailable(tx, user.id, input.mess);

      await tx
        .insert(rooms)
        .values({
          userId: user.id,
          name: input.name,
          capacity: input.capacityEmployee,
          type: input.type,
          deskripcion: input.deskripcion,
          status: input.status,
          meesId: input.mess,
        })
        .returning({
          id: rooms.id,
        })
        .then(takeFirstOrThrow);
    });

    revalidateEmployeeTags(user.id);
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
    const user = await getUser();

    if (!user) {
      return {
        data: null,
        error: "You must be signed in to update a room.",
      };
    }

    await db.transaction(async (tx) => {
      const [current] = await tx
        .select({ meesId: rooms.meesId })
        .from(rooms)
        .where(and(eq(rooms.id, input.id), eq(rooms.userId, user.id)))
        .for("update");

      if (!current) {
        throw new Error("Room not found.");
      }

      // Keeping the current Mess is always allowed, even when it is now full.
      if (current.meesId !== input.mess) {
        await assertRoomSlotAvailable(tx, user.id, input.mess);
      }

      await tx
        .update(rooms)
        .set({
          name: input.name,
          capacity: input.capacityEmployee,
          type: input.type,
          meesId: input.mess,
          deskripcion: input.deskripcion,
          status: input.status,
        })
        .where(and(eq(rooms.id, input.id), eq(rooms.userId, user.id)))
        .returning({
          type: rooms.type,
          status: rooms.status,
          statusCapacity: rooms.statusCapacity,
        })
        .then(takeFirstOrThrow);
    });

    revalidateEmployeeTags(user.id);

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

   const user = await getUser(); 

    const data = await db
      .update(rooms)
      .set({
        type: input.type,
        status: input.status,
        statusCapacity: input.statusCapacity,
      })
      .where(and(inArray(rooms.id, input.ids), eq(rooms.userId, user!.id)))
      .returning({
        type: rooms.type,
        status: rooms.status,
        statusCapacity: rooms.statusCapacity,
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



export async function deleteRoom(input: { id: number }) {
  unstable_noStore();
  try {
       const user = await getUser(); //
    await db.transaction(async (tx) => {
          
      await tx.delete(rooms).where(and(eq(rooms.id, input.id), eq(rooms.userId, user!.id)));

  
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
     
      await tx.delete(rooms).where(and(inArray(rooms.id,input.ids), eq(rooms.userId, user!.id)));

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




export async function exportRoomsAction({ roomId , messId, Ids}:  querisType) {
  unstable_noStore();
  try {
   

          const user = await getUser();
          if (!user) {
            return {
              success: false,
              error: "User not authenticated"
            };
          }
      
          const result = Ids ? await exportRoomData({user : user, Ids: Ids}) : roomId ? await exportRoomData({user : user, roomId:  roomId}) : messId ?  await exportRoomData({user : user, messId: messId} ) :   await exportRoomData({user : user})  ;
           
          if (!result.success) {
            return {
              success: false,
              error: result.error
            };
          }
      
          // Format data untuk CSV/Excel
          const formattedData = result.data.map((emp, i: number) => ({
            No: i + 1,
            "Nama Ruangan": emp.name ,
            
            'Capacity Room': emp.capacity || 'N/A',
            Type: emp.type,
            deskripcion: emp.deskripcion  || 'N/A',
            'Status Capacity': emp.statusCapacity ,
            Status: emp.status  ,
            'Lokasi Mess': emp.MessName  , // Ini akan terisi karena dari join
            'Total Penghuni': emp.totalEmployees,
            'Daftar Penghuni':  emp.employeesNames,
          
              'Created At': emp.createdAt ? new Date(emp.createdAt).toLocaleDateString('en-US') : 'N/A'
          }));
          

  revalidateEmployeeTags(user?.id!);

          return {
            success: true,
            data: formattedData,
            count: result.count,
            error:null
          };
   

  } catch (error) {
    console.error('Export Action Error:', error);
    return {
      success: false,
     error: getErrorMessage(error),
    };
  }
}