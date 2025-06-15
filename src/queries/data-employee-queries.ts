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
import type { GetEmployeSchema } from "../lib/validations/employee-validations";
import { getUser } from "./user";



const employee = schema.employes


export async function checkUserHasEmployees(user: User): Promise<boolean> {
  return unstable_cache(
    async () => {
      try {
         
        const result = await db
          .select({ count: count() })
          .from(employee)
          .where(eq(employee.userId, user.id))
          .limit(1);
        
        return (result[0]?.count ?? 0) > 0;
      } catch (err) {
        console.error("[Check User Has Employees Error]:", err);
        return false;
      }
    },
    [`user-has-employees-${user.id}`],
    {
      revalidate: 60,
      tags: [`user-${user.id}`, "employee", "user-has-data"],
    },
  )();
}

  
export async function getEmploye(input: GetEmployeSchema, user: User) {
  return unstable_cache(
    async () => {
      try {
      
        const offset = (input.page - 1) * input.perPage;
        const advancedTable =
          input.filterFlag === "advancedFilters" ||
          input.filterFlag === "commandFilters";

        const advancedWhere = filterColumns({
          table: employee,
          filters: input.filters,
          joinOperator: input.joinOperator,
        });

        const userFilter = eq(employee.userId, user.id);

        const where = advancedTable
          ? and(userFilter, advancedWhere)
          : and(
              userFilter,
              input.name ? ilike(employee.name, `%${input.name}%`) : undefined,
              input.status.length > 0
                ? inArray(employee.status, input.status)
                : undefined,
              input.role.length > 0
                ? inArray(employee.role, input.role)
                : undefined,
              input.gender.length > 0
                ? inArray(employee.gender, input.gender)
                : undefined,
              input.createdAt.length > 0
                ? and(
                    input.createdAt[0]
                      ? gte(
                          employee.createdAt,
                          (() => {
                            const date = new Date(input.createdAt[0]);
                            date.setHours(0, 0, 0, 0);
                            return date.toISOString();
                          })(),
                        )
                      : undefined,
                    input.createdAt[1]
                      ? lte(
                          employee.createdAt,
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
                item.desc ? desc(employee[item.id]) : asc(employee[item.id]),
              )
            : [asc(employee.createdAt)];

        const { data, total } = await db.transaction(async (tx) => {
          const data = await tx
            .select({
              // Employee fields
              id: employee.id,
              name: employee.name,
              phone: employee.phone,
              nik: employee.nik,
              createdAt: employee.createdAt,
              gender: employee.gender,
              role: employee.role,
              status: employee.status,
            roomId: employee.roomId,
            email: employee.email,
          address: employee.address,
        birth  : employee.birth,
              
              room: schema.rooms.name,
              
            })
            .from(employee)
            .limit(input.perPage)
            .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id))
            .offset(offset)
            .where(where)
            .orderBy(...orderBy);

          const total = await tx
            .select({
              count: count(),
            })
            .from(employee)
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
    [`employee-list-${user.id}`, JSON.stringify(input)],
    {
      revalidate: 1,
      tags: [`user-${user.id}`, "employee", "employee-list"],
    },
  )();
}

type StatusType = "active" | "not-active";

function isValidStatus(status: any): status is StatusType {
  return status === "active" || status === "not-active";
}

export async function getEmployeeStatusCounts(user: User) {
  return unstable_cache(
    async () => {
      try {
       
        return await db
          .select({
            status: employee.status,
            count: count(),
          })
          .from(employee)
          .where(eq(employee.userId, user.id))
          .groupBy(employee.status)
          .having(gt(count(employee.status), 0))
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
    [`employee-status-counts-${user.id}`],
    {
      revalidate: 60,
      tags: [`user-${user.id}`, "employee", "employee-status-counts", "counts"],
    },
  )();
}

export async function getEmployesRoleCounts(user: User) {
  return unstable_cache(
    async () => {
      try {
       
        return await db
          .select({
            role: employee.role,
            count: count(),
          })
          .from(employee)
          .where(eq(employee.userId, user.id))
          .groupBy(employee.role)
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
    [`employee-role-counts-${user.id}`],
    {
      revalidate: 60,
      tags: [`user-${user.id}`, "employee", "employee-role-counts", "counts"],
    },
  )();
}

export async function getEmployesGenderCounts(user: User) {
  return unstable_cache(
    async () => {
      try {
      
        return await db
          .select({
            gender: employee.gender,
            count: count(),
          })
          .from(employee)
          .where(eq(employee.userId, user.id))
          .groupBy(employee.gender)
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
    [`employee-gender-counts-${user.id}`],
    {
      revalidate: 60,
      tags: [`user-${user.id}`, "employee", "employee-gender-counts", "counts"],
    },
  )();
}



export async function exportEmployeeData(user: User) {
  return unstable_cache(
    async () => {
      try {
        // Query semua data employee tanpa pagination
        const employees = await db
          .select({
            id: employee.id,
            name: employee.name,
            nik: employee.nik,
            phone: employee.phone,
            email: employee.email,
            address: employee.address,
            birth: employee.birth,
            gender: employee.gender,
            role: employee.role,
            status: employee.status,
            roomName: schema.rooms.name, // Ini akan mengambil nama room dari join
            createdAt: employee.createdAt,
          })
          .from(employee)
          .leftJoin(schema.rooms, eq(employee.roomId, schema.rooms.id))
          .where(eq(employee.userId, user.id))
          .orderBy(asc(employee.createdAt));

        return {
          success: true,
          data: employees,
          count: employees.length
        };

      } catch (error) {
        console.error('Export Employee Error:', error);
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Export failed',
          data: [],
          count: 0
        };
      }
    },
    [`export-employee-data-${user.id}`],
    {
      revalidate: 1, // Cache 1 detik saja untuk data export
      tags: [`user-${user.id}`, "employee", "export"],
    },
  )();
}