import type { SearchParams } from "@/types";
import * as React from "react";
import { DataTableSkeleton } from "@/components/ui/fragments/data-table/data-table-skeleton"
import { FeatureFlagsProvider } from "@/components/ui/core/dashboard/main/table/feature-flags-provider";
import { TasksTable } from "@/components/ui/core/dashboard/main/table/rooms/rooms-table";

import { getValidFilters } from "@/lib/data-table";
import { getUser } from "@/queries/user";

import { getRooms, messAvailable, getroomsCapacityCounts, getroomsTypeCounts ,getRoomsStatusCounts, checkUserHasrooms} from "@/queries/rooms/data-table-rooms-queris";
import { searchParamsCacheRooms } from "@/lib/validations/rooms-validations";

interface PageProps {
  searchParams: Promise<SearchParams>;
}

export default async function Page(props: PageProps) {
  const user = await getUser();
  
  // 1. Pertama cek apakah user memiliki data
  const userHasData = await checkUserHasrooms({ user: user! });
     const availableMess = Promise.all([
  
  messAvailable(user!)
    ]);
  // 2. Jika user tidak memiliki data, langsung return dengan state kosong
  if (!userHasData) {
    
    
    return (
      <>
        <header className="flex flex-col gap-0.5">
          <h2 className="text-3xl font-bold tracking-tight font-sans">Rooms Management</h2>
          <p className="text-muted-foreground">Here is your rooms list. Manage your rooms here.</p>
        </header>
        <main>
          <FeatureFlagsProvider 
            key="rooms"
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
       
            </React.Suspense>
          </FeatureFlagsProvider>
        </main>
      </>
    );
  }else{

  // 3. Jika user memiliki data, baru jalankan semua queries secara parallel
  const searchParams = await props.searchParams;
  const search = searchParamsCacheRooms.parse(searchParams);
  const validFilters = getValidFilters(search.filters);

  const promises = Promise.all([
    getRooms({
      getRoomsInput: {
        ...search,
        filters: validFilters,
      },
      user: user!
    }),
    getRoomsStatusCounts({ user: user! }),
    getroomsTypeCounts({ user: user! }),
    getroomsCapacityCounts({ user: user! }),
    messAvailable(user!)
  ]);
  



  return (
    <>
      <header className="flex flex-col gap-0.5">
        <h2 className="text-3xl font-bold tracking-tight font-sans">Rooms Management</h2>
        <p className="text-muted-foreground">Here is your rooms list. Manage your rooms here.</p>
      </header>
      <main>
        <FeatureFlagsProvider 
          TableName="rooms"
          data={userHasData}
          availableMess={availableMess}
        >
          <React.Suspense
          key={JSON.stringify(searchParams)} 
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
  );
}
}