import { type Employes , employes, } from "@/db/schema";
import {
  createSearchParamsCache,
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
} from "nuqs/server";
import * as z from "zod";

import { flagConfig } from "@/config/flag";
import { getFiltersStateParser, getSortingStateParser } from "@/lib/parsers";

export const searchParamsCacheEmployee = createSearchParamsCache({
  filterFlag: parseAsStringEnum(
    flagConfig.featureFlags.map((flag) => flag.value),
  ),
  page: parseAsInteger.withDefault(1),
  perPage: parseAsInteger.withDefault(10),
  sort: getSortingStateParser<Employes>().withDefault([
    { id: "createdAt", desc: true },
  ]),
  name: parseAsString.withDefault(""),

  status: parseAsArrayOf(parseAsStringEnum(employes.status.enumValues)).withDefault([]),
  role: parseAsArrayOf(parseAsStringEnum(employes.role.enumValues)).withDefault([]),
  gender: parseAsArrayOf(parseAsStringEnum(employes.gender.enumValues)).withDefault([]),
  createdAt: parseAsArrayOf(parseAsInteger).withDefault([]),
  filters: getFiltersStateParser().withDefault([]),
  joinOperator: parseAsStringEnum(["and", "or"]).withDefault("and"),
});









export const createEmployeSchema = z.object({
 
  name: z.string().min(1, ('required to fill in the name')),
  birth: z.coerce.date().optional(),
  phone: z.string().optional(),
  nik: z.coerce.number().optional(), 
  status: z.enum(employes.status.enumValues).optional(),
  address: z.string().optional(),  email: z.string().optional(),
  role: z.enum(employes.role.enumValues).optional(),
  gender: z.enum(employes.gender.enumValues).optional(),
  room: z.coerce.number().optional(),
});





export const updateEmployeSchema = z.object({
  name: z.string().min(1, ('required to fill in the name')),
  birth: z.coerce.date().optional(),
  phone: z.string().optional(),
  nik: z.coerce.number().optional(), 
  status: z.enum(employes.status.enumValues).optional(),
  address: z.string().optional(),  email: z.string().optional(),
  role: z.enum(employes.role.enumValues).optional(),
  gender: z.enum(employes.gender.enumValues).optional(),
  room: z.coerce.number().optional(),
});

export type GetEmployeSchema = Awaited<
  ReturnType<typeof searchParamsCacheEmployee.parse>
>;




export type CreateEmployeSchema = z.infer<typeof createEmployeSchema >;
export type UpdateEmployeSchema = z.infer<typeof updateEmployeSchema>;

