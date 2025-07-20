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
  promises?: any;
  roomId: number;
}

const TableContent = React.memo(({ userHasData, searchParams, promises, roomId }: TableContentProps) => {
  if (!userHasData) {
    return null; // FeatureFlagsProvider akan handle empty state
  }

  return (
    <React.Suspense
      key={JSON.stringify(searchParams)}
      fallback={<TableSkeleton />}
    >
      <EmployeeTable  roomId={roomId} promises={promises} />
    </React.Suspense>
  );
});

TableContent.displayName = 'TableContent';

export default async function Page(props: PageProps) {
  const user = await getUser();
  const { id } = await props.params;
  
  // 1. Cek apakah user memiliki data
  const userHasData = await checkUserHasEmployees({ user: user!, roomId: id });
  
  // 2. Siapkan availableRooms untuk kedua kondisi (resolve Promise di sini)
  const availableRoomsData = await RoomsAvailable(user!);
  
  // 3. Hanya jalankan queries tambahan jika user memiliki data
  let promises: any = null;
  let searchParams: any = null;
  
  if (userHasData) {
    const searchParamsResolved = await props.searchParams;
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
        roomId: id,
      }),
      getEmployeeStatusCounts({ user: user!, roomId: id }),
      getEmployesRoleCounts({ user: user!, roomId: id }),
      getEmployesGenderCounts({ user: user!, roomId: id }),
      RoomsAvailable(user!)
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
          userHasData={userHasData}
          searchParams={searchParams}
          promises={promises}
          roomId={id}
        />
      </FeatureFlagsProvider>
    </main>
  );
}