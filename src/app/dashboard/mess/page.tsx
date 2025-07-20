import type { SearchParams } from "@/types";
import * as React from "react";
import { DataTableSkeleton } from "@/components/ui/fragments/data-table/data-table-skeleton"
import { FeatureFlagsProvider } from "@/components/ui/core/dashboard/main/table/feature-flags-provider";
import { TasksTable } from "@/components/ui/core/dashboard/main/table/mess/mess-table";

import { getValidFilters } from "@/lib/data-table";
import { getUser } from "@/queries/user";

import {
  getMessStatusCounts,
  getMessCapacityCounts,
  getMessTypeCounts,
  getMess, 
  checkUserHasMess,
} from "@/queries/mess/data-table-mess-queris";
import { searchParamsCacheMess } from "@/lib/validations/mess-validations";

interface PageProps {
  searchParams: Promise<SearchParams>;
}

// Ekstrak header ke komponen terpisah untuk menghindari re-render
const PageHeader = React.memo(() => (
  <header className="flex flex-col gap-0.5">
    <h2 className="text-3xl font-bold tracking-tight font-sans">Mess Management</h2>
    <p className="text-muted-foreground">Here is your mess list. Manage your mess here.</p>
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
  promises?: any;
}

const TableContent = React.memo(({ userHasData, searchParams, promises }: TableContentProps) => {
  if (!userHasData) {
    return null; // FeatureFlagsProvider akan handle empty state
  }

  return (
    <React.Suspense
      key={JSON.stringify(searchParams)}
      fallback={<TableSkeleton />}
    >
      <TasksTable promises={promises} />
    </React.Suspense>
  );
});

TableContent.displayName = 'TableContent';

export default async function Page(props: PageProps) {
  const user = await getUser();
  
  // 1. Cek apakah user memiliki data
  const userHasData = await checkUserHasMess(user!);
  
  // 2. Untuk mess tidak memerlukan availableRooms atau availableMess tambahan
  // berdasarkan FeatureFlagsProvider, mess hanya memerlukan data boolean
  
  // 3. Hanya jalankan queries tambahan jika user memiliki data
  let promises: any = null;
  let searchParams: any = null;
  
  if (userHasData) {
    const searchParamsResolved = await props.searchParams;
    const search = searchParamsCacheMess.parse(searchParamsResolved);
    const validFilters = getValidFilters(search.filters);
    
    searchParams = searchParamsResolved;
    promises = Promise.all([
      getMess({
        getMessInput: {
          ...search,
          filters: validFilters,
        },
        user: user!
      }),
      getMessStatusCounts(user!),
      getMessTypeCounts(user!),
      getMessCapacityCounts({ user: user! }),
    ]);
  }

  return (
    <>
      <PageHeader />
      <main>
        <FeatureFlagsProvider 
          TableName="mess"
          data={userHasData}
        >
          <TableContent 
            userHasData={userHasData}
            searchParams={searchParams}
            promises={promises}
          />
        </FeatureFlagsProvider>
      </main>
    </>
  );
}