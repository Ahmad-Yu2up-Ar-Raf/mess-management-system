
import { getroomsCapacityCounts, getRoomsStatusCounts, getroomsTypeCounts} from "@/queries/rooms/data-table-rooms-queris";
import { getUser } from "@/queries/user";

import React, { Suspense } from "react";

import { RoomsDataCounts, } from "@/queries/rooms/dashboard-rooms-queris";

import OverviewDeatail from "@/components/ui/core/dashboard/main/detail/mess/component/overview";
import OverviewSkeleton from "@/components/ui/core/dashboard/main/report/components/report-skeleton";
import { DateRange } from "@/lib/validations/index";
import { SearchParams } from "@/types";
import { getEmployeeStatusCounts, getEmployesGenderCounts, getEmployesRoleCounts } from "@/queries/employee/data-table-employee-queries";
import { getCountsByDateEmployeRooms } from "@/queries/dashboard-queris";
import { getMessDetail } from "@/queries/mess/detail-mess-queris";
import { ReportDataMessDetailQueris } from "@/queries/mess/dashboard-mess-queris";

interface PageProps {
 params: Promise<{ id: string }>;
 searchParams: Promise<SearchParams>;
}

export default async function Page( props  : PageProps) {
  const user = await getUser();
    const id = Number((await props.params).id)
 const searchParams = await props.searchParams;

  const search = DateRange.parse(searchParams);
     const promises = Promise.all([
   getMessDetail({ user: user!, id: id }),
    
ReportDataMessDetailQueris({
user: user!,  messId: id, input: {
        ...search
}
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
  getEmployeeStatusCounts({
        messId: id,
        input:{
                ...search
        },
        user: user!
  })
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