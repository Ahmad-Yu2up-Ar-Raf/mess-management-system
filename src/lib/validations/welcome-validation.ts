
import { employes, profiles } from "@/db/schema";
import * as z from "zod";






// Di file welcome-validation.ts
export const welcomeSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  role: z.enum(employes.role.enumValues).optional(),
  business: z.string().min(1, 'Business is required').optional(),
  location: z.string().min(1, 'Location is required'),
  do: z.enum(profiles.bussinesDo.enumValues).optional(),
});


export type CreateWelcomeSchema = z.infer<typeof welcomeSchema >;