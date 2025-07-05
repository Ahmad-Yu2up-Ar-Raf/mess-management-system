
import { TasksTable as EmployeTable} from "@/components/ui/core/dashboard/main/table/employee/employee-table";
import { FeatureFlagsProvider } from "@/components/ui/core/dashboard/main/table/feature-flags-provider";
import { getValidFilters } from "@/lib/data-table";
import { searchParamsCacheEmployee } from "@/lib/validations/employee-validations";

import { checkUserHasEmployees, getEmploye, getEmployeeStatusCounts, getEmployesGenderCounts, getEmployesRoleCounts, RoomsAvailable } from "@/queries/employee/data-table-employee-queries";

import { getUser } from "@/queries/user";
import type { SearchParams } from "@/types";
import React from "react";
import { DataTableSkeleton } from "@/components/ui/fragments/data-table/data-table-skeleton";


interface PageProps {
 params: Promise<{ id:   number  }>;
  searchParams: Promise<SearchParams>;
}

export default async function Page( props  : PageProps) {
  const user = await getUser();
 const searchParams = await props.searchParams;


  const searchEmploye = searchParamsCacheEmployee.parse(searchParams);

  const validFiltersEmploye = getValidFilters(searchEmploye.filters);
    const { id } = await props.params





  const promisesEmploye = Promise.all([
    getEmploye({
      input: {
      ...searchEmploye,
      filters: validFiltersEmploye,
      },
       user: user!,
        messId: id,
    } ),
   getEmployeeStatusCounts({ user: user!, messId: id }),
   getEmployesRoleCounts({ user: user!, messId: id }),
  getEmployesGenderCounts({ user: user!  ,  messId: id}),
RoomsAvailable(user!)
  ]);

   const userHasDataEmploye = await checkUserHasEmployees({ user  :user!, messId:  id} );
  const availableRooms = Promise.all([

RoomsAvailable(user!)
  ]);


  return (

    < >
      

<main className="mt-3">

               <FeatureFlagsProvider 
            
                 data={userHasDataEmploye}
                  TableName="employe"
                 availableRooms={availableRooms}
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
                   <EmployeTable promises={promisesEmploye} />
                 </React.Suspense>
              </FeatureFlagsProvider> 
</main>
     </>
 
  )
}