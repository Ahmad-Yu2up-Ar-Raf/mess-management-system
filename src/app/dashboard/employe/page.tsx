
import type { SearchParams } from "@/types";
import * as React from "react";
import { DataTableSkeleton } from "@/components/ui/fragments/data-table/data-table-skeleton"
import { FeatureFlagsProvider } from "@/components/ui/core/dashboard/main/table/feature-flags-provider";
import { TasksTable } from "@/components/ui/core/dashboard/main/table/employee/employee-table";
import { searchParamsCacheEmployee } from "@/lib/validations/employee-validations";
import { getValidFilters } from "@/lib/data-table";
import { getUser } from "@/queries/user";

import {
 
 getEmployeeStatusCounts,
  getEmployesGenderCounts,
  getEmployesRoleCounts,
  getEmploye,
  checkUserHasEmployees,

  } from "@/queries/data-employee-queries";
import { RoomsAvailable } from "@/queries/data-rooms-queris";
import { Rooms } from "@/db/schema";


interface PageProps {
  searchParams: Promise<SearchParams>;
}

export default async function Page(props: PageProps) {
  const user = await getUser();

 const searchParams = await props.searchParams;
  const search = searchParamsCacheEmployee.parse(searchParams);
   
  const validFilters = getValidFilters(search.filters);
 
  const promises = Promise.all([
    getEmploye({
      ...search,
      filters: validFilters,
      
    }, user!),
   getEmployeeStatusCounts(user!),
   getEmployesRoleCounts(user!),
  getEmployesGenderCounts(user!),

  ]);

  // Extract data untuk empty state check


  const userHasData = await checkUserHasEmployees(user!);
  const availableRooms: Rooms[] = await RoomsAvailable(user!);
  


  return (
    <>
   <header className="flex items-center justify-between ">
            <h2 className="text-2xl font-bold tracking-tight">Employee Management</h2>
          </header>
          <main>

         <FeatureFlagsProvider availableRooms={availableRooms} data={userHasData}  >
        

        <React.Suspense
          fallback={
            <DataTableSkeleton
              columnCount={7}
              filterCount={2}
              cellWidths={[
                "10rem",
                "30rem",
                "10rem",
                "10rem",
                "6rem",
                "6rem",
                "6rem",
              ]}
              shrinkZero
            />
          }
        >
          <TasksTable availableRooms={availableRooms} promises={promises} />
        </React.Suspense>
     </FeatureFlagsProvider>
          </main>
      
    </>
  )
}