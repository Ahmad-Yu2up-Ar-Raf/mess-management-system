"use server";

import { db } from "@/db/index";
import { type Employes, employes } from "@/db/schema";
import { takeFirstOrThrow } from "@/db/utils";
import {  eq, inArray, } from "drizzle-orm";

import { revalidateTag, unstable_noStore } from "next/cache";
import { getUser } from "@/queries/user";
import { getErrorMessage } from "@/lib/handle-error";
// import { findAvailableBed } from "@/queries/data-table-queries";

import type { CreateEmployeSchema,  UpdateEmployeSchema,  } from "../validations/employee-validations";



export async function createEmploye(input: CreateEmployeSchema) {
  unstable_noStore();  try {


     const user = await getUser();

   await db
      .insert(employes)
      .values({
        userId: user?.id! ,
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

    revalidateTag("employee");
    revalidateTag("counts");
    revalidateTag("employes-status-counts"); // FIX: Nama table yang benar
    revalidateTag("employee-role-counts");
    revalidateTag("employee-gender-counts");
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









export async function updateEmploye(input: UpdateEmployeSchema & { id: number }) {
  unstable_noStore();
  try {
        const user = await getUser(); //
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
      .where(eq(employes.id, input.id))
      .returning({
        role: employes.role,
        status: employes.status,
        gender: employes.gender
      })
      .then(takeFirstOrThrow);

   revalidateTag("employee");
      revalidateTag("counts");
          revalidateTag(`user-${user?.id}`); // FIX
    if (data.role === input.role) {
      revalidateTag("employee-role-counts");
    }
    if (data.gender === input.gender) {
      revalidateTag("employee-gender-counts");
    }
    if (data.status === input.status) {
      revalidateTag(`${employes}-status-counts`);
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











export async function updateEmployes(input: {
  ids: number[];
  role?: Employes["role"];
  status?: Employes["status"];
  gender?: Employes["gender"];
}) {
  unstable_noStore();
  try {

   const user = await getUser(); //

    const data = await db
      .update(employes)
      .set({
        role: input.role,
        status: input.status,
        gender: input.gender,
      })
      .where(inArray(employes.id, input.ids))
      .returning({
        role: employes.role,
        status: employes.status,
        gender: employes.gender
      })
      .then(takeFirstOrThrow);
   revalidateTag("employee");
      revalidateTag("counts");
          revalidateTag(`user-${user?.id}`); // FIX
    if (data.role === input.role) {
      revalidateTag("employee-role-counts");
    }
    if (data.gender === input.gender) {
      revalidateTag("employee-gender-counts");
    }
    if (data.status === input.status) {
      revalidateTag(`${employes}-status-counts`);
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

export async function deleteEmploye(input: { id: number }) {
  unstable_noStore();
  try {
       const user = await getUser(); //
    await db.transaction(async (tx) => {
          
      await tx.delete(employes).where(eq(employes.id, input.id));

      // Create a new task for the deleted one
      // await tx.insert(tasks).values(generateRandomTask());
    });

      revalidateTag("employee");
    revalidateTag("counts");
    revalidateTag("employes-status-counts"); // FIX
    revalidateTag("employee-role-counts");
    revalidateTag("employee-gender-counts");
    revalidateTag(`user-${user?.id}`); // FI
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
     const user = await getUser(); //
    await db.transaction(async (tx) => {
      // Convert string IDs to numbers
     
      await tx.delete(employes).where(inArray(employes.id,input.ids));

      // Note: Removed the task creation part since we're working with employes table
    });

    
       revalidateTag("employee");
    revalidateTag("counts");
    revalidateTag("employes-status-counts"); // FIX
    revalidateTag("employee-role-counts");
    revalidateTag("employee-gender-counts");
    revalidateTag(`user-${user?.id}`); // FI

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










