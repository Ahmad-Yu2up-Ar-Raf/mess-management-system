import { z } from "zod"

// We're keeping a simple non-relational schema here.
// IRL, you will have a schema for your data models.
export const employeeSchema = z.object({
  id: z.number(),
  name: z.string(),
  nik: z.number(),
  phone: z.string(),
  email: z.string().email(),
  status: z.enum(["active", "inactive"]),
  gender: z.enum(["male", "female"]),
  role: z.enum(["supervisor", "operator", "engineer", "mechanic", "technician", "driver"])
})


export const messSchema = z.object({
  id_mess: z.number(),
  nama_mess: z.string(),
  lokasi: z.string(),
  kapasitas_total_penghuni: z.number(),
  total_room: z.number(),
  jenis: z.enum(["pria", "wanita", "campuran"]),
  deskripsi: z.string(),
  terisi_oleh: z.array(z.number()),
  penanggung_jawab_id: z.number(),
  nomor_kontak: z.string(),
  status: z.enum(["aktif", "nonaktif"])
})


export type Employee = z.infer<typeof employeeSchema>


export type Mess = z.infer<typeof messSchema>