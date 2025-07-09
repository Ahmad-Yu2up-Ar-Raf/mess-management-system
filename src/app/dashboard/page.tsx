
import OverviewSkeleton from "@/components/ui/core/dashboard/main/report/components/report-skeleton";
import {   getEmployesCountsByDate} from "@/queries/employee/dashboard-employee-queris";
import type { SearchParams } from "@/types";
import { getEmployeeStatusCounts, getEmployesGenderCounts, getEmployesRoleCounts } from "@/queries/employee/data-table-employee-queries";
import {  messsEmployeeCounts } from "@/queries/mess/dashboard-mess-queris";

import {getroomsCapacityCounts, getRoomsStatusCounts, getroomsTypeCounts} from "@/queries/rooms/data-table-rooms-queris";
import { getUser } from "@/queries/user";
import { Suspense } from "react";
import Wrapper from "@/components/ui/core/dashboard/main/report/wrapper";
import { DateRange } from "@/lib/validations/index";

import MainSection from "@/components/ui/core/dashboard/main/report/components/main";
import { getMessCapacityCounts } from "@/queries/mess/data-table-mess-queris";
import { ReportDataQueris , getCountsByDate,   RoomsMessDataCounts } from "@/queries/dashboard-queris";


interface PageProps {
  searchParams: Promise<SearchParams>;
}

export default async function Page(props: PageProps) {
 const user = await getUser();
  const searchParams = await props.searchParams;
  const search = DateRange.parse(searchParams);
console.log( process.env.NODE_ENV )
  // console.log(...search.createdAt)
  const promises = Promise.all([
    ReportDataQueris({
      input: {
        ...search
      },
      user: user!
    }),
     RoomsMessDataCounts({
 input: { ...search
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
     getEmployesCountsByDate({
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
    getroomsTypeCounts({
   input: {
      ...search,
    },
 user: user!
   
  } ),
     getroomsCapacityCounts({
   input: {
      ...search,
    },
 user: user!
   
  } ),
   getEmployesGenderCounts({
   input: {
      ...search,
    },
 user: user!
   
  } ),
  getMessCapacityCounts({
   input: {
      ...search,
    },
 user: user!
   
  } ),
  getRoomsStatusCounts({
    input: {
      ...search
    },
    user: user!
  }),
  getEmployeeStatusCounts({
  input: {
    ...search
  },
  user: user!
  })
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