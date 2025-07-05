import "server-only";

import { db } from "@/db";
import * as schema from "@/db/schema";
import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  ilike,
  inArray,
  lte,

} from "drizzle-orm";

import { filterColumns } from "@/lib/filter-columns";
import { unstable_cache } from "@/lib/unstable-cache";
import { User } from "@supabase/supabase-js";
import type {    GetCountsSchema, GetMessSchema } from "@/lib/validations/mess-validations";
import { querisType } from "@/types";

const mess = schema.mess


export async function checkUserHasMess(user: User): Promise<boolean> {
  return unstable_cache(
    async () => {
      try {
        const result = await db
          .select({ count: count() })
          .from(mess)
          
          .where(eq(mess.userId, user!.id))
          
          .limit(1)
           .execute();
        
        return (result[0]?.count ?? 0) > 0;
      } catch (err) {
        console.error("[Check User Has messs Error]:", err);
        return false;
      }
    },
    [`user-has-mess-${user!.id}`],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "mess", "user-has-data"],
    },
  )();
}
















export async function getMess(input: GetMessSchema, user: User) {
  return unstable_cache(
    async () => {
      try {
        const offset = (input.page - 1) * input.perPage;
        const advancedTable =
          input.filterFlag === "advancedFilters" ||
          input.filterFlag === "commandFilters";

        const advancedWhere = filterColumns({
          table: mess,
          filters: input.filters,
          joinOperator: input.joinOperator,
        });

        const userFilter = eq(mess.userId, user!.id);

        const where = advancedTable
          ? and(userFilter, advancedWhere)
          : and(
              userFilter,
              input.name ? ilike(mess.name, `%${input.name}%`) : undefined,
              input.status.length > 0
                ? inArray(mess.status, input.status)
                : undefined,
              input.statusCapacity.length > 0
                ? inArray(mess.statusCapacity, input.statusCapacity)
                : undefined,
              input.type.length > 0
                ? inArray(mess.type, input.type)
                : undefined,
              input.createdAt.length > 0
                ? and(
                    input.createdAt[0]
                      ? gte(
                         mess.createdAt,
                          (() => {
                            const date = new Date(input.createdAt[0]);
                            date.setHours(0, 0, 0, 0);
                            return date.toISOString();
                          })(),
                        )
                      : undefined,
                    input.createdAt[1]
                      ? lte(
                        mess.createdAt,
                          (() => {
                            const date = new Date(input.createdAt[1]);
                            date.setHours(23, 59, 59, 999);
                            return date.toISOString();
                          })(),
                        )
                      : undefined,
                  )
                : undefined,
            );

        const orderBy =
          input.sort.length > 0
            ? input.sort.map((item) =>
                item.desc ? desc(mess[item.id]) : asc(mess[item.id]),
              )
            : [asc(mess.createdAt)];

        const { data, total } = await db.transaction(async (tx) => {
          // Subquery untuk menghitung jumlah rooms per mess
          const roomCount = tx
            .select({
              messId: schema.rooms.meesId,
              count: count(schema.rooms.id).as('roomCount')
            })
            .from(schema.rooms)
            .groupBy(schema.rooms.meesId)
            .as('roomCounts');

          // Subquery untuk menghitung total employees per mess
          // Kita perlu join rooms dengan employees, lalu group by mess_id
          const employeeCount = tx
            .select({
              messId: schema.rooms.meesId,
              count: count(schema.employes.id).as('employeeCount')
            })
            .from(schema.rooms)
            .leftJoin(schema.employes, eq(schema.rooms.id, schema.employes.roomId))
            .groupBy(schema.rooms.meesId)
            .as('employeeCounts');

          const data = await tx
            .select({
              id: mess.id,
              name: mess.name,
              location: mess.location,
              deskripcion: mess.deskripcion,
              capacityRoom: mess.capacityRoom,
              createdAt: mess.createdAt,
              status: mess.status,
              type: mess.type, 
              statusCapacity: mess.statusCapacity,
              roomCount: roomCount.count,
              employeeCount: employeeCount.count,
            })
            .from(mess)
            .limit(input.perPage)
            .leftJoin(roomCount, eq(mess.id, roomCount.messId))
            .leftJoin(employeeCount, eq(mess.id, employeeCount.messId))
            .offset(offset)
            .where(where)
            .orderBy(...orderBy);

          const total = await tx
            .select({
              count: count(),
            })
            .from(mess)
            .where(where)
            .execute()
            .then((res) => res[0]?.count ?? 0);

          return { data, total };
        });

        return {
          data,
          pageCount: Math.ceil(total / input.perPage),
        };
      } catch (err) {
        console.error("[Query Error]:", err);
        return { data: [], pageCount: 0 };
      }
    },
    [`mess-${user!.id}`, JSON.stringify(input)],
    {
      revalidate: 1,
      tags: [`user-${user!.id}`, "mess"],
    },
  )();
}

type StatusType = "active" | "not-active";

function isValidStatus(status: any): status is StatusType {
  return status === "active" || status === "not-active";
}


export async function getMessStatusCounts(user: User) {

  return unstable_cache(
    async () => {
      try {
        return await db
          .select({
            status: mess.status,
            count: count(),
          })
          .from(mess)
          .where(eq(mess.userId, user!.id))
          .groupBy(mess.status)
          .having(gt(count(mess.status), 0))
          .then((res) =>
            res.reduce(
              (acc, { status, count }) => {
                // Hanya assign jika status valid
                if (isValidStatus(status)) {
                  acc[status] = count;
                }
                return acc;
              },
              { active: 0, "not-active": 0 } as Record<StatusType, number>,
            ),
          );
      } catch (err) {
        console.error("[Count Error]:", err);
        return { active: 0, "not-active": 0 };
      }
    },
    [`status-counts-${user!.id}`,  "status-counts", `mess-status-counts`, "counts",],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, `mess-status-counts`, "counts",  "mess"],
    },
  )();
}





export async function getMessTypeCounts(user: User, ) {
  return unstable_cache(
    async () => {
      try {
      const messType = mess.type
    
        return await db
          .select({
            type: messType,
            count: count(),
          })
          .from(mess)
          .where(eq(mess.userId, user!.id))
          .groupBy(messType)
          .having(gt(count(), 0))
          .then((res) =>
            res.reduce(
              (acc , { type, count }) => {
                acc[type!] = count;
                return acc;
              },
              {
                male: 0,
                female: 0,
                mixture: 0,
              },
            ),
          );

      } catch (err) {
        console.error("[Count Error]:", err);
        return {
         male: 0,
                female: 0,
                mixture: 0,
        };
      }
    },
    [`type-counts-${user!.id}`, "mess-type-counts" , "counts"],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "mess-type-counts", "counts",  "mess"],
    },
  )();
}





export async function getMessCapacityCounts({ input, user}: querisType) {
  return unstable_cache(
    async () => {
      try {
      const messType = mess.statusCapacity
     
         const datePicker = input && input.createdAt.length > 0
                      ? and(
                         input.createdAt[0]
                           ? gte(
                              mess.createdAt,
                               (() => {
                                 const date = new Date(input.createdAt[0]);
                                 date.setHours(0, 0, 0, 0);
                                 return date.toISOString();
                               })(),
                             )
                           : undefined,
                         input.createdAt[1]
                           ? lte(
                             mess.createdAt,
                               (() => {
                                 const date = new Date(input.createdAt[1]);
                                 date.setHours(23, 59, 59, 999);
                                 return date.toISOString();
                               })(),
                             )
                           : undefined,
                       ) : undefined;

const userFilter = eq(mess.userId, user!.id);
 const where = and(userFilter, datePicker);


        return await db
          .select({
            type: messType,
            count: count(),
          })
          .from(mess)
          .where(where)
          .groupBy(messType)
          .having(gt(count(), 0))
          .then((res) =>
            res.reduce(
              (acc , { type, count }) => {
                acc[type!] = count;
                return acc;
              },
              {
                full: 0,
                available: 0
              },
            ),
          );

      } catch (err) {
        console.error("[Count Error]:", err);
        return {
       full: 0,
                available: 0
        };
      }
    },
    [`capacity-counts-${user!.id}`, "mess-capacity-counts" , "counts",   JSON.stringify(input)],
    {
      revalidate: 60,
      tags: [`user-${user!.id}`, "mess-capacity-counts", "counts",  "mess"],
    },
  )();
}



