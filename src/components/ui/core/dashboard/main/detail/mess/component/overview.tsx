import React from 'react'


import { BriefcaseBusiness, DoorOpen, UserRoundXIcon, Users2Icon } from 'lucide-react';



import { RoomsCount, RoomsDataCounts} from '@/queries/rooms/dashboard-rooms-queris';
import { SectionCards } from '../../../report/components/section-card';
import { DataCard } from '@/types';
import { EmployeeCounts} from '@/queries/employee/dashboard-employee-queris';
import { ChartBarInteractive } from '../../../report/components/chart/chart-bar-interactive';
import { getroomsCapacityCounts, getRoomsStatusCounts, getroomsTypeCounts } from '@/queries/rooms/data-table-rooms-queris';
import { ChartPie } from '../../../report/components/chart/chart-pie-donut-text';
import { ChartAreaInteractive } from '../../../report/components/chart/chart-area-interactive';
import { getEmployeeStatusCounts, getEmployesGenderCounts, getEmployesRoleCounts } from '@/queries/employee/data-table-employee-queries';
import { getCountsByDateEmployeRooms } from '@/queries/dashboard-queris';
import DetailCard from '../../components/detail-card';
import { getMessDetail } from '@/queries/mess/detail-mess-queris';





interface type {
  promises: Promise<
    [

       Awaited<ReturnType<typeof getMessDetail>>,
       Awaited<ReturnType<typeof RoomsCount>>,
      Awaited<ReturnType<typeof EmployeeCounts>>,
      Awaited<ReturnType<typeof RoomsCount>>,
      Awaited<ReturnType<typeof EmployeeCounts>>,
   Awaited<ReturnType<typeof  RoomsDataCounts>>,
   Awaited<ReturnType<typeof  getroomsCapacityCounts>>,
   Awaited<ReturnType<typeof  getCountsByDateEmployeRooms>>,
   Awaited<ReturnType<typeof  getroomsTypeCounts>>,
   Awaited<ReturnType<typeof  getEmployesGenderCounts>>,
   Awaited<ReturnType<typeof  getEmployesRoleCounts>>,
   Awaited<ReturnType<typeof  getRoomsStatusCounts>>,
   Awaited<ReturnType<typeof  getEmployeeStatusCounts>>,
      
    ]
  >;

}


function OverviewDeatail({ promises }: type) {

  const [
  getMessDetail,
  RoomsCounts,
    EmployeeCounts,
    RoomsCount,
    NotActiveEmploye,
    RoomsDataCounts,
    getroomsCapacityCounts,
    getEmployesCountsByDate,
    getroomsTypeCounts,
    getEmployesGenderCounts,
    getEmployesRoleCounts,
    getRoomsStatusCounts,
    getEmployeeStatusCounts
    ] = React.use(promises);
  
  

const dataCards: DataCard[] = [ 
   
    {
      title: "Total Rooms",
      description: `Total of your rooms in`,
      value: RoomsCounts,
      icon: DoorOpen,
      label: "Rooms"
    },
    {
      title: "Total Employee",
      description: `Total of your employee   `,
      value: EmployeeCounts,
      icon: BriefcaseBusiness,
      label: "Employee"
    },
  
    {
      title: "Full Rooms",
      description: `Total of your Full rooms  `,
      value: RoomsCount,
      icon: Users2Icon,
      label: "Full Rooms"
    },
      {
      title: "Not-Active Employee",
      description: `Total of Not-Active employee  `,
      value: NotActiveEmploye,
      icon: UserRoundXIcon,
      label: "Employee"
    },

  
  ];

const Detail = getMessDetail.data || null

  return (
 
      <main className='space-y-4  mt-4.5'>
          <div className="@container/main flex flex-1 flex-col gap-4">
       
            <div className="flex flex-col gap-4 md:gap-6">
              <SectionCards
               dataCards={dataCards}
              />
        
            </div>
             <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs  @xl/main:grid-cols-2 @5xl/main:grid-cols-4 ">
                       
                       
                          <DetailCard messData={Detail!} className='    col-span-2 lg:col-span-3 ' />
                                <ChartPie showFooter={false}  nameKey='Rooms' description='Current rooms count by capacity status' title='Rooms Distribution - Capacity' className='    col-span-2 lg:col-span-1 ' data={getroomsCapacityCounts}/> 
                        <ChartBarInteractive
                         onlyRooms
                         defaultActive="Room"
                          chartData={
                            Array.isArray(RoomsDataCounts)
                              ? RoomsDataCounts.map(item => ({
                                  ...item,
                                  type:
                                    item.type === "Mess" || item.type === "Room"
                                      ? item.type
                                      : undefined,
                                  count: typeof item.count === "number" ? item.count : Number(item.count),
                                }))
                              : []
                          }
                        />
                       
                        
                       <ChartPie   title='Rooms Distribution - Status' showFooter={false} className='    col-span-2 lg:col-span-1 ' description='Current rooms count by status' nameKey='Rooms' data={getRoomsStatusCounts} />
                <ChartAreaInteractive className='    col-span-2 lg:col-span-3 ' chartData={
                           Array.isArray(getEmployesCountsByDate)
                             ? getEmployesCountsByDate.map(item => ({
                                 ...item,
                               
                               }))
                             : []
                         } 
                         
                            isShowMess={false}
         
  deskripcion='Showing total data employe & rooms Count for the last 3 month'
              title='Data Chart - Interactive'
                         />
                      <ChartPie showFooter={false} className='    col-span-2 lg:col-span-1 ' title='Rooms Distribution - Type Room' description='Current rooms count by type' data={getroomsTypeCounts} nameKey='Rooms'/>
                           </div>
                               <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs   @5xl/main:grid-cols-3">
                                            <ChartPie title='Employee Distribution - Gender' description='Current employe count by gender' footerDeskripcion={"Showing total employe by the gender distribution"} showFooter className='    col-span-2 lg:col-span-1 '  data={getEmployesGenderCounts} />
                                            <ChartPie title='Employee Distribution - Status' description='Current employe count by status' footerDeskripcion={"Showing total employe by the status distribution"} showFooter className='    col-span-2 lg:col-span-1 '  data={getEmployeeStatusCounts} />
                                            <ChartPie  showFooter className='    col-span-2 lg:col-span-1 '  data={getEmployesRoleCounts} />
                                       
                               </div>
          </div>
        </main>
 


 


   
  )
}

export default OverviewDeatail
