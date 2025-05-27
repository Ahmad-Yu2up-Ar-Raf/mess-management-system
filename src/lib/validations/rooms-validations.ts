import {type Mess, mess, Rooms, rooms } from "@/db/schema";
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



export const searchParamsCacheRooms = createSearchParamsCache({
  filterFlag: parseAsStringEnum(
    flagConfig.featureFlags.map((flag) => flag.value),
  ),
  page: parseAsInteger.withDefault(1),
  perPage: parseAsInteger.withDefault(10),
  sort: getSortingStateParser<Rooms>().withDefault([
    { id: "createdAt", desc: true },
  ]),
  name: parseAsString.withDefault(""),
  status: parseAsArrayOf(z.enum(rooms.status.enumValues)).withDefault([]),
   type: parseAsArrayOf(z.enum(rooms.type.enumValues)).withDefault([]),
   statusCapacity: parseAsArrayOf(z.enum(rooms.statusCapacity.enumValues)).withDefault([]),
  createdAt: parseAsArrayOf(z.coerce.number()).withDefault([]),
  filters: getFiltersStateParser().withDefault([]),
  joinOperator: parseAsStringEnum(["and", "or"]).withDefault("and"),
});








export const createRoomschema = z.object({

  name: z.string().min(1),
  capacityEmployee: z.coerce.number().min(1) ,
  status: z.enum(rooms.status.enumValues).optional(),
  type: z.enum(rooms.type.enumValues).optional().default("mixture"),
  deskripcion: z.string().optional(), 
  capacity_status: z.enum(rooms.statusCapacity.enumValues).optional().default("available"),
    mess: z.coerce.number().optional(),
});
export const updateRoomsSchema = z.object({
 
  name: z.string().optional(),
  capacityEmployee: z.coerce.number().min(1).default(30).optional() ,
  status: z.enum(rooms.status.enumValues).optional(),
  type: z.enum(mess.type.enumValues).optional(),
  deskripcion: z.string().optional(), 
    mess: z.coerce.number().optional(),
  capacity_status: z.enum(rooms.statusCapacity.enumValues).optional(),
 
});





export type GetRoomsSchema = Awaited<
  ReturnType<typeof searchParamsCacheRooms.parse>
>;



export type CreateRoomsSchema = z.infer<typeof createRoomschema >;
export type UpdateRoomsSchema = z.infer<typeof updateRoomsSchema>;
