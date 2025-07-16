import React from 'react'


import { BriefcaseBusiness, Mars, UserRoundX, Venus } from 'lucide-react';

import { EmployeeCounts, getEmployesCountsByDate } from '@/queries/employee/dashboard-employee-queris';
import { DataCard } from '@/types';
import { SectionCards } from '../../../report/components/section-card';
import { ChartAreaInteractive } from '../../../report/components/chart/chart-area-interactive';
import { ChartPie } from '../../../report/components/chart/chart-pie-donut-text';
import { getEmployeeStatusCounts, getEmployesGenderCounts, getEmployesRoleCounts } from '@/queries/employee/data-table-employee-queries';
import { getroomDetail } from '@/queries/rooms/detail-rooms-queris';
import DetailCard from '../../components/detail-card';
import { RoomsDataDetailCounts } from '@/queries/rooms/dashboard-rooms-queris';







interface type {
  promises: Promise<
    [
   
      Awaited<ReturnType<typeof getroomDetail>>,
      Awaited<ReturnType<typeof RoomsDataDetailCounts>>,

      Awaited<ReturnType<typeof getEmployesCountsByDate>>,
      Awaited<ReturnType<typeof getEmployesRoleCounts>>,
      Awaited<ReturnType<typeof getEmployesGenderCounts>>,
      Awaited<ReturnType<typeof getEmployeeStatusCounts>>,

      // Awaited<ReturnType<typeof getRooms>>,
      
    ]
  >;
  children?: React.ReactNode
}


function OverviewDetailRooms({ promises }: type) {

  const [
getroomDetail,
   EmployeeCounts,

    getEmployesCountsByDate,
    EmployesRoleCounts,
    getEmployesGenderCounts,
    getEmployeeStatusCounts
    ] = React.use(promises);
  




  const roomDetail =  getroomDetail.data || null;

  const  RoomsDataDetailCounts = EmployeeCounts.data || null
const dataCards: DataCard[] = [ 

    {
      title: "Total Employee",
      description: `Total of employe `,
      value: RoomsDataDetailCounts['Total Employee'],
      icon: BriefcaseBusiness,
      label: "Employee"
    },
       {
      title: "Not-Active Employee",
      description: `Total of Not-Active employee  `,
      value: RoomsDataDetailCounts['Total NotActive Employee'],
      icon: UserRoundX,
      label: "Employee"
    },
       {
      title: "Male Employee",
      description: `Total of Male employee `,
      value: RoomsDataDetailCounts['Total Karyawan Male'],
      icon: Mars,
      label: "Employee"
    },
       {
      title: "Femalee Employee",
      description: `Total of Female employee `,
      value: RoomsDataDetailCounts['Total Female Employe'],
      icon: Venus,
      label: "Employee"
    },


  
  ];


  return (

   <main className='space-y-4 mt-4.5 '>
          <div className="@container/main flex flex-1 flex-col gap-4">
            <div className="flex flex-col gap-4 md:gap-6">
              <SectionCards
               dataCards={dataCards}
              />
        
            </div>
      <div className=" *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs grid grid-cols-1 gap-y-4 lg:gap-4 lg:grid-cols-2    ">
  
              <DetailCard description='Showing detailed rooms information  '
                roomData={roomDetail}/>
                         
        
                         <ChartPie className='    col-span-2 lg:col-span-1 ' data={EmployesRoleCounts}/>


                         <ChartAreaInteractive chartData={
                             Array.isArray(getEmployesCountsByDate)
                               ? getEmployesCountsByDate.map(item => ({
                                   ...item,
                                 
                                 }))
                               : []
                           } 
                                 isShowMess={false}
         isShowRooms={false}
  deskripcion='Showing total data employe Count for the last 3 month'
              title='Employe Chart - Interactive' className=' col-span-2' />
             </div>

               <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs   @5xl/main:grid-cols-3">
                         <ChartPie title='Employee Distribution - Gender' description='Current employee count by gender' className='    col-span-2 lg:col-span-1 ' data={getEmployesGenderCounts}/>
                         <ChartPie title='Employee Distribution - Status' description='Current employee count by status' className='    col-span-2 lg:col-span-1 ' data={getEmployeeStatusCounts}/>
               </div>
          </div>
        </main>




   
  )
}

export default OverviewDetailRooms
