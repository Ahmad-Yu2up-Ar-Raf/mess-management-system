import type { SearchParams } from "@/types";
import * as React from "react";
import { DataTableSkeleton } from "@/components/ui/fragments/data-table/data-table-skeleton"
import { FeatureFlagsProvider } from "@/components/ui/core/dashboard/main/table/feature-flags-provider";
import { TasksTable as EmployeeTable } from "@/components/ui/core/dashboard/main/table/employee/employee-table";

import { getValidFilters } from "@/lib/data-table";
import { getUser } from "@/queries/user";

import {
  checkUserHasEmployees, 
  getEmploye, 
  getEmployeeStatusCounts, 
  getEmployesGenderCounts, 
  getEmployesRoleCounts, 
  RoomsAvailable 
} from "@/queries/employee/data-table-employee-queries";
import { searchParamsCacheEmployee } from "@/lib/validations/employee-validations";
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
      Awaited<ReturnType<typeof getEmploye>>,
      Awaited<ReturnType<typeof  getEmployeeStatusCounts>>,
      Awaited<ReturnType<typeof getEmployesRoleCounts>>,
      Awaited<ReturnType<typeof getEmployesGenderCounts>>,
  

  
    ]
  >;
   availableRooms: Promise<[Awaited<ReturnType<typeof RoomsAvailable>>]>;
  messId: number;
}

const TableContent = React.memo(({ userHasData, availableRooms, searchParams, promises, messId }: TableContentProps) => {
  if (!userHasData) {
    return null; // FeatureFlagsProvider akan handle empty state
  }

  return (
    <React.Suspense
      key={JSON.stringify(searchParams)}
      fallback={<TableSkeleton />}
    >
      <EmployeeTable messId={messId} availableRooms={availableRooms} promises={promises} />
    </React.Suspense>
  );
});

TableContent.displayName = 'TableContent';

export default async function Page(props: PageProps) {
  const user = await getUser();
  const { id } = await props.params;
  
  // 1. Cek apakah user memiliki data
  const userHasData = await checkUserHasEmployees({ user: user!, messId: id });
  

    const searchParamsResolved = await props.searchParams;
   const searchAvailabeRooms = searchParamsCache.parse(searchParamsResolved);
  // 2. Siapkan availableRooms untuk kedua kondisi (resolve Promise di sini)
  const availableRoomsData = await RoomsAvailable({ user: user!, searchInput: searchAvailabeRooms });
  
  // 3. Hanya jalankan queries tambahan jika user memiliki data
  let promises: any = null;
  let searchParams: any = null;
  
  if (userHasData) {

    const search = searchParamsCacheEmployee.parse(searchParamsResolved);
    const validFilters = getValidFilters(search.filters);
    
    searchParams = searchParamsResolved;
    promises = Promise.all([
      getEmploye({
        getEmployeInput: {
          ...search,
          filters: validFilters,
        },
        user: user!,
        messId: id,
      }),
      getEmployeeStatusCounts({ user: user!, messId: id }),
      getEmployesRoleCounts({ user: user!, messId: id }),
      getEmployesGenderCounts({ user: user!, messId: id }),
 
    ]);
  }

  return (
    <main className="mt-3">
      <FeatureFlagsProvider 
        TableName="employe"
        data={userHasData}
        availableRooms={Promise.resolve([availableRoomsData])}
      >
        <TableContent 
               availableRooms={Promise.resolve([availableRoomsData])}
          userHasData={userHasData}
          searchParams={searchParams}
          promises={promises}
          messId={id}
        />
      </FeatureFlagsProvider>
    </main>
  );
}