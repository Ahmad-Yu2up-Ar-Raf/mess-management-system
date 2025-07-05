
import { getroomsCapacityCounts, getRoomsStatusCounts, getroomsTypeCounts} from "@/queries/rooms/data-table-rooms-queris";
import { getUser } from "@/queries/user";

import React, { Suspense } from "react";

import { RoomsCount, RoomsDataCounts, } from "@/queries/rooms/dashboard-rooms-queris";
import { EmployeeCounts, getCountsByDateEmployeRooms } from "@/queries/employee/dashboard-employee-queris";
import OverviewDeatail from "@/components/ui/core/dashboard/main/detail/mess/component/overview";
import OverviewSkeleton from "@/components/ui/core/dashboard/main/report/components/report-skeleton";
import { searchParamsCacheMessCounts } from "@/lib/validations/mess-validations";
import { SearchParams } from "@/types";
import { getEmployesGenderCounts, getEmployesRoleCounts } from "@/queries/employee/data-table-employee-queries";

interface PageProps {
 params: Promise<{ id:   number  }>;
 searchParams: Promise<SearchParams>;
}

export default async function Page( props  : PageProps) {
  const user = await getUser();
    const { id } = await props.params
 const searchParams = await props.searchParams;

  const search = searchParamsCacheMessCounts.parse(searchParams);
     const promises = Promise.all([

    
RoomsCount({
input: {
        ...search
},

    user: user!,
        messId: id,
}),
EmployeeCounts({
        input: {
        ...search
},
        user: user!,
        messId: id,
}),
RoomsCount({
input: {
        ...search
},
  statusCapacity: "full",
    user: user!,
        messId: id,
}),
EmployeeCounts({
        input: {
        ...search
},
        user: user!,
        messId: id,
        status: "not-active"
}),
RoomsDataCounts({
        input: {
        ...search
},
    user: user!,
        messId: id,
        
}),
   getroomsCapacityCounts({ input: {
        ...search
}, user : user! ,  messId: id}),
   getCountsByDateEmployeRooms({
        messId: id,
   input: {
      ...search,
    },
      user: user!
  }),
  getroomsTypeCounts({
          messId: id,
   input: {
      ...search,
    },
      user: user!
  }),
  getEmployesGenderCounts({
        messId: id,
   input: {
      ...search,
    },
      user: user!   
  }),
 getEmployesRoleCounts({
        messId: id,
   input: {
      ...search,
    },
      user: user!   
  }),
 getRoomsStatusCounts({
        messId: id,
   input: {
      ...search,
    },
      user: user!   
  }),
     ])
     
     ;





  return (
   <Suspense
          key={JSON.stringify(searchParams)}
      fallback={<OverviewSkeleton className="mt-4.5" />}
    >

            <OverviewDeatail promises={promises}/>
    </Suspense>
 
  )
}