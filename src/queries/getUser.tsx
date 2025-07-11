import { db } from "@/db";
import { profiles } from "@/db/schema";
import { unstable_cache } from "@/lib/unstable-cache";
import { querisType } from "@/types";
import { eq } from "drizzle-orm";

const Userprofiles = profiles

export async function   getProfiles ({ user} :   querisType) {
  return unstable_cache(
    async () => {
      try {
   



        const userFilter = eq(Userprofiles.id, user!.id);

        const data = await db.transaction(async (tx) => {
          // Employee count subquery

     
       const rawData = await tx
                .select()
                .from(Userprofiles)
                .where(userFilter)
                .limit(1)
             
    
            return rawData[0] || null;
        });

 
        return { data, success: true };

      }  catch (err) {
        console.error("[Query Error]:", err);
        return { data: null, error: err, success: false };
      }
      
    },
    [
      `user-profiles-data-${user!.id}`,
      `profile-${user!.id}`

    ],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "profile", "user-profile"],
    },
  )();
}
