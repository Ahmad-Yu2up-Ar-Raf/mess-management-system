import type { SearchParams } from "@/types";
import * as React from "react";
import { DataTableSkeleton } from "@/components/ui/fragments/data-table/data-table-skeleton"
import { FeatureFlagsProvider } from "@/components/ui/core/dashboard/main/table/feature-flags-provider";
import { TasksTable } from "@/components/ui/core/dashboard/main/table/rooms/rooms-table";
import { searchParamsCacheMess } from "@/lib/validations/mess-validations";
import { getValidFilters } from "@/lib/data-table";
import { getUser } from "@/queries/user";

import {

  
 getMessCapacityCounts ,
 getMessTypeCounts ,
 getMess ,

} from "@/queries/data-mess-queris";
import {  mess } from "@/db/schema";
import { getStatusCounts } from "@/queries/data-employee-queries";
import { getRooms, getroomsCapacityCounts, getroomsTypeCounts } from "@/queries/data-rooms-queris";
import { searchParamsCacheRooms } from "@/lib/validations/rooms-validations";


interface PageProps {
  searchParams: Promise<SearchParams>;
}

export default async function Page(props: PageProps) {
  const user = await getUser();

 const searchParams = await props.searchParams;
  const search = searchParamsCacheRooms.parse(searchParams);

  const validFilters = getValidFilters(search.filters);

  const promises = Promise.all([
    getRooms({
      ...search,
      filters: validFilters,
      
    }, user!),
   getStatusCounts(user!, mess),
   getroomsTypeCounts(user!),
   getroomsCapacityCounts(user!),

  ]);


  return (
    <>
      <header className="flex items-center justify-between ">
        <h2 className="text-2xl font-bold tracking-tight">Rooms Management</h2>
      </header>
      <main>
         <FeatureFlagsProvider>
        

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
          <TasksTable promises={promises} />
        </React.Suspense>
     </FeatureFlagsProvider>
      </main>
    </>
  )
}