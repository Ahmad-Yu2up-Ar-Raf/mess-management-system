import type { SearchParams } from "@/types";
import * as React from "react";
import { DataTableSkeleton } from "@/components/ui/fragments/data-table/data-table-skeleton"
import { FeatureFlagsProvider } from "@/components/ui/core/dashboard/main/table/feature-flags-provider";
import { TasksTable } from "@/components/ui/core/dashboard/main/table/employee/employee-table";

import { getValidFilters } from "@/lib/data-table";
import { getUser } from "@/queries/user";
import { searchParamsCache } from "@/lib/validations";
import {
  getEmployeeStatusCounts,
  getEmployesGenderCounts,
  getEmployesRoleCounts,
  getEmploye,
  checkUserHasEmployees,
  RoomsAvailable
} from "@/queries/employee/data-table-employee-queries";
import { searchParamsCacheEmployee } from "@/lib/validations/employee-validations";

interface PageProps {
  searchParams: Promise<SearchParams>;
}

// Ekstrak header ke komponen terpisah untuk menghindari re-render
const PageHeader = React.memo(() => (
  <header className="flex flex-col gap-0.5">
    <h2 className="text-3xl font-bold tracking-tight font-sans">Employee Management</h2>
    <p className="text-muted-foreground">Here is your employee list. Manage your employees here.</p>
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
      Awaited<ReturnType<typeof getEmploye>>,
      Awaited<ReturnType<typeof  getEmployeeStatusCounts>>,
      Awaited<ReturnType<typeof getEmployesRoleCounts>>,
      Awaited<ReturnType<typeof getEmployesGenderCounts>>,
  

  
    ]
  >;
   availableRooms: Promise<[Awaited<ReturnType<typeof RoomsAvailable>>]>;
}

const TableContent = React.memo(({ userHasData, searchParams, promises , availableRooms}: TableContentProps) => {
  if (!userHasData) {
    return null; // FeatureFlagsProvider akan handle empty state
  }

  return (
    <React.Suspense
      key={JSON.stringify(searchParams)}
      fallback={<TableSkeleton />}
    >
      <TasksTable promises={promises} availableRooms={availableRooms} />
    </React.Suspense>
  );
});

TableContent.displayName = 'TableContent';

export default async function Page(props: PageProps) {
  const user = await getUser();
  
  // 1. Cek apakah user memiliki data
  const userHasData = await checkUserHasEmployees({ user: user! });
    const searchParamsResolved = await props.searchParams;
  // 2. Siapkan availableRooms untuk kedua kondisi (resolve Promise di sini)
  const searchAvailabeRooms = searchParamsCache.parse(searchParamsResolved);
  const availableRoomsData = await RoomsAvailable({user: user!, searchInput: searchAvailabeRooms});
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
        user: user!
      }),
      getEmployeeStatusCounts({ user: user! }),
      getEmployesRoleCounts({ user: user! }),
      getEmployesGenderCounts({ user: user! }),

    ]);
  }

  return (
    <>
      <PageHeader />
      <main>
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
          />
        </FeatureFlagsProvider>
      </main>
    </>
  );
}