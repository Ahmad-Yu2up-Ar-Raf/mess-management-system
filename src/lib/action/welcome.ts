"use server";
import { profiles } from "@/db/schema";
import { CreateWelcomeSchema } from "../validations/welcome-validation";
import { db } from "@/db";
import { getErrorMessage } from "../handle-error";
import { revalidateTag, unstable_noStore } from "next/cache";
import { eq } from "drizzle-orm";
import { getUser } from "@/queries/user";

function revalidateEmployeeTags(userId: string) {
  revalidateTag("profile");
  revalidateTag("user-profile");
  revalidateTag(`user-profiles-data-${userId}`);
  revalidateTag(`profile-${userId}`); 
}

export async function updateProfile(input: CreateWelcomeSchema) {
  unstable_noStore();
  try {
    const user = await getUser();
    
    if (!user?.id) {
      throw new Error("User not authenticated");
    }

    console.log("Input received:", input);
    
    // Prepare update data dengan handling undefined values yang lebih baik
    const updateData: Record<string, any> = {
      name: input.name,
      bussinesLocation: input.location,
    };
    
    // Only include optional fields if they have valid values
    if (input.role && input.role.trim() !== "") {
      updateData.role = input.role;
    }
    
    if (input.business && input.business.trim() !== "") {
      updateData.bussinesName = input.business;
    }
    
    if (input.do && input.do.trim() !== "") {
      updateData.bussinesDo = input.do;
    }
    
    console.log("Update data:", updateData);
    
    const result = await db
      .update(profiles)
      .set(updateData)
      .where(eq(profiles.id, user.id))
      .returning();

    console.log("Update result:", result);

    revalidateEmployeeTags(user.id);
 
    return {

      data: result[0] || null,
      error: null,
    };
  } catch (err) {
    console.error("Update profile error:", err);
    return {
      data: null,
      error: getErrorMessage(err),
    };
  }
}