import type { SearchParams } from "@/types";
import * as React from "react";
import { DataTableSkeleton } from "@/components/ui/fragments/data-table/data-table-skeleton"
import { FeatureFlagsProvider } from "@/components/ui/core/dashboard/main/table/feature-flags-provider";
import { TasksTable } from "@/components/ui/core/dashboard/main/table/rooms/rooms-table";

import { getValidFilters } from "@/lib/data-table";
import { getUser } from "@/queries/user";


import { getRooms, getroomsCapacityCounts, getroomsTypeCounts ,getRoomsStatusCounts, checkUserHasrooms} from "@/queries/data-rooms-queris";
import { searchParamsCacheRooms } from "@/lib/validations/rooms-validations";

import { Mess } from "@/db/schema";
import { messAvailable } from "@/queries/data-mess-queris";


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
  getRoomsStatusCounts(user!),
   getroomsTypeCounts(user!),
   getroomsCapacityCounts(user!),

  ]);



  const userHasData = await checkUserHasrooms(user!);

  const availableMess: Mess[] = await messAvailable(user!);


  return (
    <>
        <header className="flex items-center justify-between ">
            <h2 className="text-2xl font-bold tracking-tight">Room Management</h2>
          </header>
          <main>
        <FeatureFlagsProvider 
        data={userHasData}
       availableMess={availableMess}
        >
        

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
          <TasksTable availableMess={availableMess} promises={promises} />
        </React.Suspense>
     </FeatureFlagsProvider>
     
          </main>
  
 
    </>
  )
}