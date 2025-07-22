import type { SearchParams } from "@/types";
import * as React from "react";
import { DataTableSkeleton } from "@/components/ui/fragments/data-table/data-table-skeleton"
import { FeatureFlagsProvider } from "@/components/ui/core/dashboard/main/table/feature-flags-provider";
import { TasksTable } from "@/components/ui/core/dashboard/main/table/rooms/rooms-table";

import { getValidFilters } from "@/lib/data-table";
import { getUser } from "@/queries/user";

import { getRooms, messAvailable, getroomsCapacityCounts, getroomsTypeCounts ,getRoomsStatusCounts, checkUserHasrooms} from "@/queries/rooms/data-table-rooms-queris";
import { searchParamsCacheRooms } from "@/lib/validations/rooms-validations";
import { searchParamsCache } from "@/lib/validations";
import { Mess } from "@/db/schema";

interface PageProps {
  searchParams: Promise<SearchParams>;
}

// Ekstrak header ke komponen terpisah untuk menghindari re-render
const PageHeader = React.memo(() => (
  <header className="flex flex-col gap-0.5">
    <h2 className="text-3xl font-bold tracking-tight font-sans">Rooms Management</h2>
    <p className="text-muted-foreground">Here is your rooms list. Manage your rooms here.</p>
  </header>
));

PageHeader.displayName = 'PageHeader';

// Komponen untuk menangani loading state
const TableSkeleton = React.memo(() => (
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
));

TableSkeleton.displayName = 'TableSkeleton';

// Komponen untuk konten tabel
interface TableContentProps {
  userHasData: boolean;
  searchParams?: any;
  promises: Promise<
    [
      Awaited<ReturnType<typeof getRooms>>,
      Awaited<ReturnType<typeof  getRoomsStatusCounts>>,
      Awaited<ReturnType<typeof getroomsTypeCounts>>,
      Awaited<ReturnType<typeof getroomsCapacityCounts>>,
  

    ]
  >;
 
 availableMess: Promise<[Awaited<ReturnType<typeof messAvailable>>]>;

}

const TableContent = React.memo(({ userHasData, searchParams, promises, availableMess }: TableContentProps) => {
  if (!userHasData) {
    return null; // FeatureFlagsProvider akan handle empty state
  }

  return (
    <React.Suspense
      key={JSON.stringify(searchParams)}
      fallback={<TableSkeleton />}
    >
      <TasksTable promises={promises} availableMess={availableMess} />
    </React.Suspense>
  );
});

TableContent.displayName = 'TableContent';

export default async function Page(props: PageProps) {
  const user = await getUser();
  
  // 1. Cek apakah user memiliki data
  const userHasData = await checkUserHasrooms({ user: user! });
  
  // 2. Siapkan availableMess untuk kedua kondisi (resolve Promise di sini)
 
     const searchParamsResolved = await props.searchParams;
  let promises: any = null;
  let searchParams: any = null;
   const searchAvailabeMess = searchParamsCache.parse(searchParamsResolved);


 const availableMessData = await messAvailable({ user: user!, searchInput: searchAvailabeMess});
  




  if (userHasData) {
 
   
    const search = searchParamsCacheRooms.parse(searchParamsResolved);
    const validFilters = getValidFilters(search.filters);
    
    searchParams = searchParamsResolved;
    promises = Promise.all([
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
     
    ]);
  }

  return (
    <>
      <PageHeader />
      <main>
        <FeatureFlagsProvider 
          TableName="rooms"
          data={userHasData}
          availableMess={Promise.resolve([availableMessData])}
        >
          <TableContent 
            userHasData={userHasData}
            searchParams={searchParams}
            promises={promises}
              availableMess={Promise.resolve([availableMessData])}
          />
        </FeatureFlagsProvider>
      </main>
    </>
  );
}