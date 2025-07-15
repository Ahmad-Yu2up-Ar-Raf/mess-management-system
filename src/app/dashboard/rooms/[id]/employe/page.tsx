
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
  const { id } = await props.params
   const userHasDataEmploye = await checkUserHasEmployees({user: user!, roomId: id });
    const availableRooms = Promise.all([

RoomsAvailable(user!)
  ]);
  
  
  
  
  
  
  
  



   


if(!userHasDataEmploye){
  return (

    
      

<main className="mt-3">

               <FeatureFlagsProvider 
                 data={userHasDataEmploye}
                  TableName="employe"
                 availableRooms={availableRooms}
                />
                 
         
          
         
</main>

 
  )
}else {
    const searchParams = await props.searchParams;
   const searchEmploye = searchParamsCacheEmployee.parse(searchParams);
   const validFiltersEmploye = getValidFilters(searchEmploye.filters);
  const promisesEmploye = Promise.all([
    getEmploye({
      getEmployeInput: {
      ...searchEmploye,
      filters: validFiltersEmploye,
      },
       user: user!,
        roomId: id,
    } ),
   getEmployeeStatusCounts({ user: user!, roomId: id }),
   getEmployesRoleCounts({ user: user!, roomId: id }),
  getEmployesGenderCounts({ user: user!  ,  roomId: id}),
RoomsAvailable(user!)
  ]);


   return (

    
      

<main className="mt-3">

               <FeatureFlagsProvider 
            key={JSON.stringify(searchParams)} 
                 data={userHasDataEmploye}
                  TableName="employe"
                 availableRooms={availableRooms}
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
                   <EmployeTable roomId={id} promises={promisesEmploye} />
                 </React.Suspense>
              </FeatureFlagsProvider> 
</main>

 
  )
  
}
}