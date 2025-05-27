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
import type { GetEmployeSchema,} from "../lib/validations/employee-validations";


// Add userId to GetTasksSchema type

export async function getEmploye(input: GetEmployeSchema,   user: User) {
  return unstable_cache(
    async () => {
      try {
        const offset = (input.page - 1) * input.perPage;
        const advancedTable =
          input.filterFlag === "advancedFilters" ||
          input.filterFlag === "commandFilters";

        const advancedWhere = filterColumns({
          table: schema.employes,
          filters: input.filters,
          joinOperator: input.joinOperator,
        });

        const userFilter = eq(schema.employes.userId, user.id);

        const where = advancedTable
          ? and(userFilter, advancedWhere)
          : and(
              userFilter,
              input.name ? ilike(schema.employes.name, `%${input.name}%`) : undefined,
              input.status.length > 0
                ? inArray(schema.employes.status, input.status)
                : undefined,
              input.role.length > 0
                ? inArray(schema.employes.role, input.role)
                : undefined,
              input.gender.length > 0
                ? inArray(schema.employes.gender, input.gender)
                : undefined,
              input.createdAt.length > 0
                ? and(
                    input.createdAt[0]
                      ? gte(
                          schema.employes.createdAt,
                          (() => {
                            const date = new Date(input.createdAt[0]);
                            date.setHours(0, 0, 0, 0);
                            return date.toISOString();
                          })(),
                        )
                      : undefined,
                    input.createdAt[1]
                      ? lte(
                          schema.employes.createdAt,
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
                item.desc ? desc(schema.employes[item.id]) : asc(schema.employes[item.id]),
              )
            : [asc(schema.employes.createdAt)];

        const { data, total } = await db.transaction(async (tx) => {
          const data = await tx
            .select()
            .from(schema.employes)
            .limit(input.perPage)
            .offset(offset)
            .where(where)
            // .leftJoin(schema.rooms, eq(schema.employes.roomId, schema.rooms.id))
            .orderBy(...orderBy);

          const total = await tx
            .select({
              count: count(),
            })
            .from(schema.employes)
            .where(where)
            .execute()
            .then((res) => res[0]?.count ?? 0);
  console.log(data)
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
    [`employee-${user.id}`, JSON.stringify(input)],
    {
      revalidate: 1,
      tags: [`user-${user.id}`, "employee"],
    },
  )();
}












type StatusType = "active" | "not-active";

function isValidStatus(status: any): status is StatusType {
  return status === "active" || status === "not-active";
}

export async function getStatusCounts(user: User, table: any) {
  return unstable_cache(
    async () => {
      try {
        return await db
          .select({
            status: table.status,
            count: count(),
          })
          .from(table)
          .where(eq(table.userId, user.id))
          .groupBy(table.status)
          .having(gt(count(table.status), 0))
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
    [`status-counts-${user.id}`,  "status-counts", `${table}-status-counts`, "counts"],
    {
      revalidate: 60,
      tags: [`user-${user.id}`, `${table}-status-counts`, "counts",  "employee"],
    },
  )();
}


export async function getEmployesRoleCounts(user: User) {
  return unstable_cache(
    async () => {
      try {
        return await db
          .select({
            role: schema.employes.role,
            count: count(),
          })
          .from(schema.employes)
          .where(eq(schema.employes.userId, user.id))
          .groupBy(schema.employes.role)
          .having(gt(count(), 0))
          .then((res) =>
            res.reduce(
              (acc, { role, count }) => {
                acc[role!] = count;
                return acc;
              },
              {
                supervisor: 0,
                operator: 0,
                engineer: 0,
                mechanic: 0,
                technician: 0,
                driver: 0,
              },
            ),
          );
      } catch (err) {
        console.error("[Count Error]:", err);
        return {
          supervisor: 0,
          operator: 0,
          engineer: 0,
          mechanic: 0,
          technician: 0,
          driver: 0,
        };
      }
    },
    [`employee-role-counts-${user.id}`, "employee-role-counts", "counts"],
    {
      revalidate: 60,
      tags: [`user-${user.id}`, "employee-role-counts", "counts",  "employee"],
    },
  )();
}





export async function getEmployesGenderCounts(user: User) {
  return unstable_cache(
    async () => {
      try {
    
        return await db
          .select({
            gender: schema.employes.gender,
            count: count(),
          })
          .from(schema.employes)
          .where(eq(schema.employes.userId, user.id))
          .groupBy(schema.employes.gender)
          .having(gt(count(), 0))
          .then((res) =>
            res.reduce(
              (acc, { gender, count }) => {
                acc[gender!] = count;
                return acc;
              },
              {
                male: 0,
                female: 0,
              },
            ),
          );

      } catch (err) {
        console.error("[Count Error]:", err);
        return {
          male: 0,
          female: 0,
        };
      }
    },
    [`gender-counts-${user.id}`, "employee-gender-counts" , "counts"],
    {
      revalidate: 60,
      tags: [`user-${user.id}`, "employee-gender-counts", "counts",  "employee"],
    },
  )();
}





