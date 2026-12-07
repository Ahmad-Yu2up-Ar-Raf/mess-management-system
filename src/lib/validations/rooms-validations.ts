import { type Mess, mess, Rooms, rooms } from "@/db/schema";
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
  status: parseAsArrayOf(parseAsStringEnum(rooms.status.enumValues)).withDefault([]),
  type: parseAsArrayOf(parseAsStringEnum(rooms.type.enumValues)).withDefault([]),
  statusCapacity: parseAsArrayOf(parseAsStringEnum(rooms.statusCapacity.enumValues)).withDefault([]),
  createdAt: parseAsArrayOf(parseAsInteger).withDefault([]),
  filters: getFiltersStateParser().withDefault([]),
  joinOperator: parseAsStringEnum(["and", "or"]).withDefault("and"),
});

export const createRoomschema = z.object({
  name: z.string().min(1),
  capacityEmployee: z.coerce.number().min(1),
  status: z.enum(rooms.status.enumValues).default("active").optional(),
  type: z.enum(rooms.type.enumValues).default("mixture").optional(),
  deskripcion: z.string().optional(),
  mess: z.coerce.number({ error: 'required to specify the location of the room' }),
});

export const updateRoomsSchema = z.object({
  name: z.string().min(1),
  type: z.enum(rooms.type.enumValues),
  mess: z.coerce.number({ error: 'required to specify the location of the room' }),
  capacityEmployee: z.coerce.number().min(1),
  deskripcion: z.string().optional(),
  status: z.enum(rooms.status.enumValues).optional(),
});

export type GetRoomsSchema = Awaited<
  ReturnType<typeof searchParamsCacheRooms.parse>
>;

export type CreateRoomsSchema = z.infer<typeof createRoomschema>;
export type UpdateRoomsSchema = z.infer<typeof updateRoomsSchema>;