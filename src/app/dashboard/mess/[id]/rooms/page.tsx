
import { TasksTable as RoomsTable} from "@/components/ui/core/dashboard/main/table/rooms/rooms-table";

import { FeatureFlagsProvider } from "@/components/ui/core/dashboard/main/table/feature-flags-provider";
import { getValidFilters } from "@/lib/data-table";

import { searchParamsCacheRooms } from "@/lib/validations/rooms-validations";

import { getRooms, messAvailable, getroomsCapacityCounts, getroomsTypeCounts ,getRoomsStatusCounts, checkUserHasrooms} from "@/queries/rooms/data-table-rooms-queris";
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
 const userHasData = await checkUserHasrooms({ user: user!, messId: id});

 const availableMess = Promise.all([

messAvailable(user!),

  ]);







if(!userHasData){

  return (


      
<main className="mt-3">

               <FeatureFlagsProvider 
            
                 data={userHasData}
         TableName="rooms"
                availableMess={availableMess}
                 />
                 
         
              
            
</main>




 
  )
}else {
 const searchParams = await props.searchParams;
  const searchRooms = searchParamsCacheRooms.parse(searchParams);

  const validFiltersRooms = getValidFilters(searchRooms.filters);





  const promisesRooms = Promise.all([
  getRooms({
    getRoomsInput : {
      ...searchRooms,
      filters: validFiltersRooms,
    }, user: user!, messId: id
    }),
  getRoomsStatusCounts({ user: user!, messId: id}),
   getroomsTypeCounts({ user: user!, messId: id}),
   getroomsCapacityCounts({ user : user! ,  messId: id}),
messAvailable(user!)
  ]);

return (


      
<main className="mt-3">

               <FeatureFlagsProvider 
            
                 data={userHasData}
         TableName="rooms"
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
                   <RoomsTable messId={id} promises={promisesRooms} />
                 </React.Suspense>
              </FeatureFlagsProvider> 
</main>




 
  )

}
}