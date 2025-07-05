
import OverviewSkeleton from "@/components/ui/core/dashboard/main/report/components/report-skeleton";
import { EmployeeCounts, getCountsByDate, getEmployesCountsByDate} from "@/queries/employee/dashboard-employee-queris";
import type { SearchParams } from "@/types";
import { getEmployesGenderCounts, getEmployesRoleCounts } from "@/queries/employee/data-table-employee-queries";
import {  MessCount, messsEmployeeCounts } from "@/queries/mess/dashboard-mess-queris";
import {   RoomsCount,    RoomsMessDataCounts } from "@/queries/rooms/dashboard-rooms-queris";
import {getroomsCapacityCounts, getroomsTypeCounts} from "@/queries/rooms/data-table-rooms-queris";
import { getUser } from "@/queries/user";
import { Suspense } from "react";
import Wrapper from "@/components/ui/core/dashboard/main/report/wrapper";
import { searchParamsCacheMessCounts } from "@/lib/validations/mess-validations";

import MainSection from "@/components/ui/core/dashboard/main/report/components/main";
import { getMessCapacityCounts } from "@/queries/mess/data-table-mess-queris";


interface PageProps {
  searchParams: Promise<SearchParams>;
}


async function DashboardData({ searchParams }: { searchParams: SearchParams }) {
  const user = await getUser();
  const search = searchParamsCacheMessCounts.parse(searchParams);

  const promises = Promise.all([
    MessCount({
 input: { ...search
 },
      user: user!

   
  }),
    RoomsCount({
 input: { ...search
 },
      user: user!

   
  }),
    EmployeeCounts({
 input: { ...search
 },
      user: user!,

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
    MessCount({
      statusCapacity: "full",
 input: { ...search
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
  ]);

  return <MainSection promises={promises} />;
}

export default async function Page(props: PageProps) {
  const searchParams = await props.searchParams;

  return (
    <Wrapper>
    <Suspense
      key={JSON.stringify(searchParams)} // Key untuk force re-render saat searchParams berubah
      fallback={<OverviewSkeleton />}
    >
      <DashboardData searchParams={searchParams} />
   
    </Suspense>
    </Wrapper>
  );
}