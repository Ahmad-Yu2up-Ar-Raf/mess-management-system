import {type Mess, mess } from "@/db/schema";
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



export const searchParamsCacheMess = createSearchParamsCache({
  filterFlag: parseAsStringEnum(
    flagConfig.featureFlags.map((flag) => flag.value),
  ),
  page: parseAsInteger.withDefault(1),
  perPage: parseAsInteger.withDefault(10),
  sort: getSortingStateParser<Mess>().withDefault([
    { id: "createdAt", desc: true },
  ]),
  name: parseAsString.withDefault(""),

  status: parseAsArrayOf(z.enum(mess.status.enumValues)).withDefault([]),
  type: parseAsArrayOf(z.enum(mess.type.enumValues)).withDefault([]),
  statusCapacity: parseAsArrayOf(z.enum(mess.statusCapacity.enumValues)).withDefault([]),
  createdAt: parseAsArrayOf(z.coerce.number()).withDefault([]),
  filters: getFiltersStateParser().withDefault([]),
  joinOperator: parseAsStringEnum(["and", "or"]).withDefault("and"),
});












export const createMesschema = z.object({

  name: z.string().min(1),
  capacityRoom: z.coerce.number().min(1) ,
  status: z.enum(mess.status.enumValues).optional(),
  location: z.string().optional(), 
  deskripcion: z.string().optional(), 
  type: z.enum(mess.type.enumValues).optional(),

});
export const updateMessSchema = z.object({
 
  name: z.string().optional(),
 capacityRoom: z.coerce.number().min(1).default(30).optional() ,
  status: z.enum(mess.status.enumValues).optional(),
  location: z.string().optional(), 
  deskripcion: z.string().optional(), 
  type: z.enum(mess.type.enumValues).optional(),
  
 
});





export type GetMessSchema = Awaited<
  ReturnType<typeof searchParamsCacheMess.parse>
>;

export const searchParamsCacheMessCounts = createSearchParamsCache({
  createdAt: parseAsArrayOf(z.coerce.number()).withDefault([]),
});



export type GetCountsSchema = Awaited<
  ReturnType<typeof searchParamsCacheMessCounts.parse>
>;



export type CreateMessSchema = z.infer<typeof createMesschema>;
export type UpdateMessSchema = z.infer<typeof updateMessSchema>;
