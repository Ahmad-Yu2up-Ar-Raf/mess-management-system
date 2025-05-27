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
import type {  GetMessSchema } from "../lib/validations/mess-validations";



export async function getMess(input: GetMessSchema,   user: User) {
  return unstable_cache(
    async () => {
      try {
        const offset = (input.page - 1) * input.perPage;
        const advancedTable =
          input.filterFlag === "advancedFilters" ||
          input.filterFlag === "commandFilters";

        const advancedWhere = filterColumns({
          table: schema.mess,
          filters: input.filters,
          joinOperator: input.joinOperator,
        });

        const userFilter = eq(schema.mess.userId, user.id);

        const where = advancedTable
          ? and(userFilter, advancedWhere)
          : and(
              userFilter,
              input.name ? ilike(schema.mess.name, `%${input.name}%`) : undefined,
              input.status.length > 0
                ? inArray(schema.mess.status, input.status)
                : undefined,
              input.statusCapacity.length > 0
                ? inArray(schema.mess.statusCapacity, input.statusCapacity)
                : undefined,
              input.type.length > 0
                ? inArray(schema.mess.type, input.type)
                : undefined,
              input.createdAt.length > 0
                ? and(
                    input.createdAt[0]
                      ? gte(
                         schema.mess.createdAt,
                          (() => {
                            const date = new Date(input.createdAt[0]);
                            date.setHours(0, 0, 0, 0);
                            return date.toISOString();
                          })(),
                        )
                      : undefined,
                    input.createdAt[1]
                      ? lte(
                        schema.mess.createdAt,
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
                item.desc ? desc(schema.mess[item.id]) : asc(schema.mess[item.id]),
              )
            : [asc(schema.mess.createdAt)];

        const { data, total } = await db.transaction(async (tx) => {
          const data = await tx
            .select()
            .from(schema.mess)
            .limit(input.perPage)
            .offset(offset)
            .where(where)
            .orderBy(...orderBy);

          const total = await tx
            .select({
              count: count(),
            })
            .from(schema.mess)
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
    [`mess-${user.id}`, JSON.stringify(input)],
    {
      revalidate: 1,
      tags: [`user-${user.id}`, "mess", ],
    },
  )();
}





export async function getMessTypeCounts(user: User, ) {
  return unstable_cache(
    async () => {
      try {
      const messType = schema.mess.type
      const mess = schema.mess
        return await db
          .select({
            type: messType,
            count: count(),
          })
          .from(mess)
          .where(eq(mess.userId, user.id))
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
    [`type-counts-${user.id}`, "mess-type-counts" , "counts"],
    {
      revalidate: 60,
      tags: [`user-${user.id}`, "mess-type-counts", "counts",  "mess"],
    },
  )();
}





export async function getMessCapacityCounts(user: User) {
  return unstable_cache(
    async () => {
      try {
      const messType = schema.mess.statusCapacity
      const mess = schema.mess
        return await db
          .select({
            type: messType,
            count: count(),
          })
          .from(mess)
          .where(eq(mess.userId, user.id))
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
    [`capacity-counts-${user.id}`, "mess-capacity-counts" , "counts"],
    {
      revalidate: 60,
      tags: [`user-${user.id}`, "mess-capacity-counts", "counts",  "mess"],
    },
  )();
}
