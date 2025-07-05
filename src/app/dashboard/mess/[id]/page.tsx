
// import { getValidFilters } from "@/lib/data-table";
// import { searchParamsCacheEmployee } from "@/lib/validations/employee-validations";
// import { searchParamsCacheRooms } from "@/lib/validations/rooms-validations";
// import { checkUserHasEmployees, getEmploye, getEmployeeStatusCounts, getEmployesGenderCounts, getEmployesRoleCounts, RoomsAvailable } from "@/queries/employee/data-table-employee-queries";
// import { getMessDetail } from "@/queries/mess/detail-mess-queris";
// import { getRooms, messAvailable, getroomsCapacityCounts, getroomsTypeCounts ,getRoomsStatusCounts, checkUserHasrooms} from "@/queries/rooms/data-table-rooms-queris";
// import { getUser } from "@/queries/user";
import type { SearchParams } from "@/types";
import React from "react";

// import { RoomsCount, RoomsMessDataCounts  } from "@/queries/rooms/dashboard-rooms-queris";
// import { EmployeeCounts } from "@/queries/employee/dashboard-employee-queris";

interface PageProps {
 params: Promise<{ id:   number  }>;
  searchParams: Promise<SearchParams>;
}

export default async function Page( props  : PageProps) {
//   const user = await getUser();
//  const searchParams = await props.searchParams;
//   const searchRooms = searchParamsCacheRooms.parse(searchParams);

//   const validFiltersRooms = getValidFilters(searchRooms.filters);

//   const searchEmploye = searchParamsCacheEmployee.parse(searchParams);

//   const validFiltersEmploye = getValidFilters(searchEmploye.filters);
//     const { id } = await props.params

//      const promises = Promise.all([

//      getMessDetail({ user: user!, id: id }),
// RoomsCount({


//     user: user!,
//         messId: id,
// }),
// EmployeeCounts({
//         user: user!,
//         messId: id,
// }),
// RoomsCount({

//   statusCapacity: "full",
//     user: user!,
//         messId: id,
// }),
// EmployeeCounts({
//         user: user!,
//         messId: id,
//         status: "not-active"
// }),
// RoomsMessDataCounts({
//     user: user!,
//         messId: id,
//         runQueris: "roooms"
// }),
//    getroomsCapacityCounts({ user : user! ,  messId: id}),
//      ])
     
//      ;


//   const promisesRooms = Promise.all([
//   getRooms({
//     input : {
//       ...searchRooms,
//       filters: validFiltersRooms,
//     }, user: user!, messId: id
//     }),
//   getRoomsStatusCounts({ user: user!, messId: id}),
//    getroomsTypeCounts({ user: user!, messId: id}),
//    getroomsCapacityCounts({ user : user! ,  messId: id}),
// messAvailable(user!)
//   ]);


//  const userHasData = await checkUserHasrooms({ user: user!, messId: id});

//  const availableMess = Promise.all([

// messAvailable(user!),

//   ]);



//   const promisesEmploye = Promise.all([
//     getEmploye({
//       input: {
//       ...searchEmploye,
//       filters: validFiltersEmploye,
//       },
//        user: user!,
//         messId: id,
//     } ),
//    getEmployeeStatusCounts({ user: user!, messId: id }),
//    getEmployesRoleCounts({ user: user!, messId: id }),
//   getEmployesGenderCounts({ user: user!  ,  messId: id}),
// RoomsAvailable(user!)
//   ]);

//    const userHasDataEmploye = await checkUserHasEmployees({ user  :user!, messId:  id} );
//   const availableRooms = Promise.all([

// RoomsAvailable(user!)
//   ]);


  return (

    < >
      
{/* <TabsContent value='rooms' >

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
                   <RoomsTable promises={promisesRooms} />
                 </React.Suspense>
              </FeatureFlagsProvider> 
</TabsContent>
<TabsContent value='employe' >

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
</TabsContent> */}
     </>
 
  )
}