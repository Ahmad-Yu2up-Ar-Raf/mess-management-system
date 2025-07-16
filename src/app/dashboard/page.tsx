
import OverviewSkeleton from "@/components/ui/core/dashboard/main/report/components/report-skeleton";

import type { SearchParams } from "@/types";
import {  getEmployesRoleCounts } from "@/queries/employee/data-table-employee-queries";
import {  messsEmployeeCounts } from "@/queries/mess/dashboard-mess-queris";


import { getUser } from "@/queries/user";
import { Suspense } from "react";

import { DateRange } from "@/lib/validations/index";

import MainSection from "@/components/ui/core/dashboard/main/report/components/overview";
import { getMessCapacityCounts } from "@/queries/mess/data-table-mess-queris";
import { ReportDataQueris , getCountsByDate,   } from "@/queries/dashboard-queris";
import Wrapper from "@/components/ui/core/dashboard/main/report/wrapper";


interface PageProps {
  searchParams: Promise<SearchParams>;
}

export default async function Page(props: PageProps) {
 const user = await getUser();
  const searchParams = await props.searchParams;
  const search = DateRange.parse(searchParams);

  // console.log(...search.createdAt)
  const promises = Promise.all([
    ReportDataQueris({
      input: {
        ...search
      },
      user: user!
    }),
  
  getEmployesRoleCounts({
   input: {
      ...search,
    },
      user: user!
  }),
  
    getCountsByDate({
   input: {
      ...search,
    },
      user: user!
  }),
    
     messsEmployeeCounts({
 input: { ...search
 },
      user: user!

   
  } ),
  
  getMessCapacityCounts({
   input: {
      ...search,
    },
 user: user!
   
  } ),

  ]);


  return (
<Wrapper input={search}>

    <Suspense
      key={JSON.stringify(searchParams)} // Key untuk force re-render saat searchParams berubah
      fallback={<OverviewSkeleton />}
    >
     <MainSection  promises={promises} />
   
    </Suspense>
</Wrapper>

  );
}