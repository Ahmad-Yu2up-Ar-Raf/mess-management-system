"use client"
import React from 'react'
import { SectionCards } from './section-card'
import {  messsEmployeeCounts } from '@/queries/mess/dashboard-mess-queris';

import {getroomsCapacityCounts, getRoomsStatusCounts, getroomsTypeCounts} from "@/queries/rooms/data-table-rooms-queris";
import {  getEmployesCountsByDate } from '@/queries/employee/dashboard-employee-queris';
import { getEmployeeStatusCounts, getEmployesGenderCounts, getEmployesRoleCounts } from '@/queries/employee/data-table-employee-queries';
import { BriefcaseBusiness, Building2,  DoorOpen, UsersRound } from "lucide-react";
import {  TabsContent } from '@/components/ui/fragments/tabs'
import { ChartBarInteractive } from './chart/chart-bar-interactive';
import { ChartPie } from './chart/chart-pie-donut-text';
// import { ChartAreaGradient } from './chart/chart-area-gradient';
import {  ChartAreaInteractive } from './chart/chart-area-interactive';
import { ChartBarActive } from './chart/chart-bar-active';
import { getMessCapacityCounts } from '@/queries/mess/data-table-mess-queris';
import { DataCard } from '@/types';
import {  ReportDataQueris,  getCountsByDate,  RoomsMessDataCounts } from '@/queries/dashboard-queris';




// import { ChartAreaGradient } from './chart/chart-area-gradient';

interface type {
 
  promises: Promise<
    [
      Awaited<ReturnType<typeof ReportDataQueris>>,
      Awaited<ReturnType<typeof getEmployesRoleCounts>>,
      Awaited<ReturnType<typeof getCountsByDate>>,
      Awaited<ReturnType<typeof messsEmployeeCounts>>,
     
      Awaited<ReturnType<typeof getMessCapacityCounts>>,

    ]
  >;
}

function MainSection({ promises }: type) {


  const [
   ReportData,

   EmployesRoleCounts,
     getCountsByDate,
      messsEmployeeCounts,
     
       getMessCapacityCounts,

  ] = React.use(promises);


const { data } =  ReportData

const dataCards: DataCard[] = [ 
    {
      title: "Total Mess",
      description: "This is total of your mess ",
      value: data['Total Mess'],
      icon: Building2,
      label: "Mess"
    },
    {
      title: "Total Rooms",
      description: "This is total of your rooms ",
      value:  data['Total Ruangan'],
      icon: DoorOpen,
      label: "Rooms"
    },
    {
      title: "Total Employee",
      description: "This is total of your employee ",
      value: data['Total Karyawan'],
      icon: BriefcaseBusiness,
      label: "Employee"
    },
  
    {
      title: "Total Full Mess",
      description: "This is total of your full Mess ",
      value: data['Total Mess Full'],
      icon: UsersRound,
      label: "Full Mess"
    },
  
  ];

  return (
 <>
        <section className='space-y-4'>
          <div className="@container/main flex flex-1 flex-col gap-4">
            <div className="flex flex-col gap-4 md:gap-6">
              <SectionCards 
               dataCards={dataCards}
              />
        
            </div>
      
               <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 sm:grid-cols-2  *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs gap-y-4 md:gap-x-4   @5xl/main:grid-cols-3">
                      <ChartAreaInteractive className='    col-span-1 sm:col-span-2 lg:col-span-3 ' chartData={
                Array.isArray(getCountsByDate)
                  ? getCountsByDate.map(item => ({
                      ...item,
                    
                    }))
                  : []
              } />
                      <ChartPie showFooter className='    col-span-2 lg:col-span-1 ' title='Mess Distribution - Capacity Status' footerDeskripcion={"Showing total mess by the Capacity Status distribution"} description='Current mess count by capacity status' data={getMessCapacityCounts} nameKey='Mess'/>
                    <ChartBarActive className='    col-span-2 lg:col-span-1 '  data={
                Array.isArray(messsEmployeeCounts)
                  ? messsEmployeeCounts.map(item => ({
                      ...item,
                    
                    }))
                  : []
              }/>
            <ChartPie className='    col-span-2 lg:col-span-1 ' data={EmployesRoleCounts}/>
                 
</div>
          </div>
        </section>

 </>

  )
}

export default MainSection