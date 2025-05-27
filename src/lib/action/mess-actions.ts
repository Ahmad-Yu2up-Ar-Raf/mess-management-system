

"use server";

import { db } from "@/db/index";
import { type  Mess, mess,} from "@/db/schema";
import { takeFirstOrThrow } from "@/db/utils";
import {  eq, inArray, } from "drizzle-orm";

import { revalidateTag, unstable_noStore } from "next/cache";
import { getUser } from "@/queries/user";
import { getErrorMessage } from "@/lib/handle-error";
// import { findAvailableBed } from "@/queries/data-table-queries";

import type {  CreateMessSchema,  UpdateMessSchema } from "../validations/mess-validations";

export async function createMess(input: CreateMessSchema) {
  unstable_noStore();  try {


     const user = await getUser();

   await db
      .insert(mess)
      .values({
        userId: user?.id!  ,
        name: input.name,
        location: input.location,
        capacityRoom: input.capacityRoom,
        type: input.type,
         deskripcion: input.deskripcion,
        status: input.status,
        statusCapacity: input.capacity_status,
      }) 
      .returning({
        id: mess.id,
      })
      .then(takeFirstOrThrow);

    revalidateTag("mess");
    revalidateTag("counts");
    revalidateTag("mess-type-counts"); // FIX: Nama table yang benar
    revalidateTag("mess-capacity-counts");
    revalidateTag(`mess-status-counts`);
    revalidateTag(`user-${user?.id}`); // FIX: Tambah user-specific tag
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
        statusCapacity: input.capacity_status
      })
      .where(eq(mess.id, input.id))
      .returning({
        type: mess.type,
        status: mess.status,
        statusCapacity: mess.statusCapacity
      })
      .then(takeFirstOrThrow);

revalidateTag("mess");
    revalidateTag("counts");
          revalidateTag(`user-${user?.id}`); // FIX
    if (data.type === input.type) {
 revalidateTag("mess-type-counts");
    }
    if (data.statusCapacity === input.capacity_status) {
        revalidateTag("mess-capacity-counts");
    }
    if (data.status === input.status) {
      revalidateTag(`mess-status-counts`);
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
      .where(inArray(mess.id, input.ids))
      .returning({
  type: mess.type,
        status: mess.status,
        statusCapacity: mess.statusCapacity,
      })
      .then(takeFirstOrThrow);
revalidateTag("mess");
    revalidateTag("counts");
          revalidateTag(`user-${user?.id}`); // FIX
    if (data.type === input.type) {
 revalidateTag("mess-type-counts");
    }
    if (data.statusCapacity === input.statusCapacity) {
        revalidateTag("mess-capacity-counts");
    }
    if (data.status === input.status) {
      revalidateTag(`mess-status-counts`);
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



export async function deleteMess(input: { id: number }) {
  unstable_noStore();
  try {
       const user = await getUser(); //
    await db.transaction(async (tx) => {
          
      await tx.delete(mess).where(eq(mess.id, input.id));

  
    });

      revalidateTag("mess");
    revalidateTag("counts");
    revalidateTag("mess-type-counts"); // FIX: Nama table yang benar
    revalidateTag("mess-capacity-counts");
    revalidateTag(`mess-status-counts`);
    revalidateTag(`user-${user?.id}`); // FIX: Tambah user-specific tag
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
     
      await tx.delete(mess).where(inArray(mess.id,input.ids));

      // Note: Removed the task creation part since we're working with employes table
    });

    
    revalidateTag("mess");
    revalidateTag("counts");
    revalidateTag("mess-type-counts"); // FIX: Nama table yang benar
    revalidateTag("mess-capacity-counts");
    revalidateTag(`mess-status-counts`);
    revalidateTag(`user-${user?.id}`); // FIX: Tambah user-specific tag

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
