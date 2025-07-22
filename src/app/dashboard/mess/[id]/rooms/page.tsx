import type { SearchParams } from "@/types";
import * as React from "react";
import { DataTableSkeleton } from "@/components/ui/fragments/data-table/data-table-skeleton"
import { FeatureFlagsProvider } from "@/components/ui/core/dashboard/main/table/feature-flags-provider";
import { TasksTable as RoomsTable } from "@/components/ui/core/dashboard/main/table/rooms/rooms-table";

import { getValidFilters } from "@/lib/data-table";
import { getUser } from "@/queries/user";

import { 
  getRooms, 
  messAvailable, 
  getroomsCapacityCounts, 
  getroomsTypeCounts, 
  getRoomsStatusCounts, 
  checkUserHasrooms 
} from "@/queries/rooms/data-table-rooms-queris";
import { searchParamsCacheRooms } from "@/lib/validations/rooms-validations";
import { searchParamsCache } from "@/lib/validations";

interface PageProps {
  params: Promise<{ id: number }>;
  searchParams: Promise<SearchParams>;
}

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
  messId: number;
}

const TableContent = React.memo(({ userHasData, searchParams, availableMess, promises, messId }: TableContentProps) => {
  if (!userHasData) {
    return null; // FeatureFlagsProvider akan handle empty state
  }

  return (
    <React.Suspense
      key={JSON.stringify(searchParams)}
      fallback={<TableSkeleton />}
    >
      <RoomsTable messId={messId} promises={promises}  availableMess={availableMess}/>
    </React.Suspense>
  );
});

TableContent.displayName = 'TableContent';

export default async function Page(props: PageProps) {
  const user = await getUser();
  const { id } = await props.params;
  
  // 1. Cek apakah user memiliki data
  const userHasData = await checkUserHasrooms({ user: user!, messId: id });
      const searchParamsResolved = await props.searchParams;


         const searchAvailabeMess = searchParamsCache.parse(searchParamsResolved);
  // 2. Siapkan availableMess untuk kedua kondisi (resolve Promise di sini)
  const availableMessData = await messAvailable({ user: user!, searchInput:searchAvailabeMess });
  
  // 3. Hanya jalankan queries tambahan jika user memiliki data
  let promises: any = null;
  let searchParams: any = null;
  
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
        user: user!,
        messId: id
      }),
      getRoomsStatusCounts({ user: user!, messId: id }),
      getroomsTypeCounts({ user: user!, messId: id }),
      getroomsCapacityCounts({ user: user!, messId: id }),
   
    ]);
  }

  return (
    <main className="mt-3">
      <FeatureFlagsProvider 
        TableName="rooms"
        data={userHasData}
        availableMess={Promise.resolve([availableMessData])}
      >
        <TableContent 
          availableMess={Promise.resolve([availableMessData])}
          userHasData={userHasData}
          searchParams={searchParams}
          promises={promises}
          messId={id}
        />
      </FeatureFlagsProvider>
    </main>
  );
}