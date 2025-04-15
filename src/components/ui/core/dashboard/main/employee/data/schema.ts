import { z } from "zod"

// We're keeping a simple non-relational schema here.
// IRL, you will have a schema for your data models.
export const employeeSchema = z.object({
  id: z.number(),
  name: z.string(),
  nik: z.number(),
  phone: z.string(),  // Changed from z.number() to z.string()
  email: z.string(),
  status: z.enum(["active", "inactive"]),
  gender: z.enum(["male", "female"]),
  role: z.enum(["supervisor", "operator", "mechanic", "driver", "technician", "engineer"])
})

export type Employee = z.infer<typeof employeeSchema>
