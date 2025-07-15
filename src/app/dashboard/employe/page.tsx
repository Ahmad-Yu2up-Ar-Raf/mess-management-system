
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
RoomsAvailable
  } from "@/queries/employee/data-table-employee-queries";




interface PageProps {
  searchParams: Promise<SearchParams>;
}

export default async function Page(props: PageProps) {
  const user = await getUser();
   const userHasData = await checkUserHasEmployees({ user: user! });
  const availableRooms = Promise.all([

RoomsAvailable(user!)
  ]);



  // Extract data untuk empty state check






if(!userHasData){
  return (
    <>
   <header className="flex flex-col  gap-0.5 ">
            <h2 className="text-3xl  font-bold tracking-tight font-sans">Employe Management</h2>
            <p className=" text-muted-foreground">Here is your employe list. Manage your employe here.</p>
          </header>
          <main>

         <FeatureFlagsProvider key="employe" availableRooms={availableRooms} data={userHasData}  />
 
  
          </main>
      
    </>
  )
}else {
 const searchParams = await props.searchParams;
  const search = searchParamsCacheEmployee.parse(searchParams);
   
  const validFilters = getValidFilters(search.filters);
 
  const promises = Promise.all([
    getEmploye({
       getEmployeInput: {

        ...search,
        filters: validFilters,
      },
      user : user!
      
    }),
   getEmployeeStatusCounts({ user: user! }),
   getEmployesRoleCounts({ user: user! }),
  getEmployesGenderCounts({ user: user! }),
RoomsAvailable(user!)
  ]);
 return (
    <>
   <header className="flex flex-col  gap-0.5 ">
            <h2 className="text-3xl  font-bold tracking-tight font-sans">Employe Management</h2>
            <p className=" text-muted-foreground">Here is your employe list. Manage your employe here.</p>
          </header>
          <main>

         <FeatureFlagsProvider TableName="employe" availableRooms={availableRooms} data={userHasData}  >
        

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
          <TasksTable  promises={promises} />
        </React.Suspense>
     </FeatureFlagsProvider>
          </main>
      
    </>
  )
}
}