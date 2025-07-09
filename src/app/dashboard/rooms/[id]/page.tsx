
import { getUser } from "@/queries/user";

import { Suspense } from "react";

import { EmployeeCounts, getEmployesCountsByDate } from "@/queries/employee/dashboard-employee-queris";

import OverviewDetailRooms from "@/components/ui/core/dashboard/main/detail/rooms/components/overview";
import { getEmployeeStatusCounts, getEmployesGenderCounts, getEmployesRoleCounts } from "@/queries/employee/data-table-employee-queries";
import OverviewSkeleton from "@/components/ui/core/dashboard/main/report/components/report-skeleton";
import { SearchParams } from "@/types";
import { DateRange } from "@/lib/validations/index";
import { getroomDetail } from "@/queries/rooms/detail-rooms-queris";

interface PageProps {
 params: Promise<{ id:   number  }>;
   searchParams: Promise<SearchParams>;
}

export default async function Page( props  : PageProps) {
  const user = await getUser();
 const searchParams = await props.searchParams;

  const search = DateRange.parse(searchParams);



    const { id } = await props.params

     const promises = Promise.all([


getroomDetail({
user: user!, id: id
}),
    EmployeeCounts({ 
  input: {
    ...search,

  },
      user: user!, roomId: id
    }),
    EmployeeCounts({ 
        input: {
    ...search,
   
  },
      user: user!, roomId: id, Employeestatus: "not-active"
    }),
    EmployeeCounts({ 
            input: {
    ...search,

  },
      user: user!, roomId: id, gender: "male"
    }),
    EmployeeCounts({ 
            input: {
    ...search,
 
  },
      user: user!, roomId: id, gender: "female"
    }),
    getEmployesCountsByDate({
            input: {
    ...search,

  },
      user: user!, roomId: id
    }),
    getEmployesRoleCounts({
            input: {
    ...search,

  },
       user: user!, roomId: id
    }),
    getEmployesGenderCounts({
            input: {
    ...search,

  },
       user: user!, roomId: id
    }),
    getEmployeeStatusCounts({
          input: {
    ...search,

  },
       user: user!, roomId: id
    })
   
     ])
     
     ;












  return  (
       <Suspense
          key={JSON.stringify(searchParams)}
      fallback={<OverviewSkeleton className=" mt-4.5" />}
    >
      <OverviewDetailRooms promises={promises}/>
      </Suspense>
  )
}