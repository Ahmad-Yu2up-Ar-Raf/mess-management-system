"use client"
import React from 'react'


import {getroomsCapacityCounts, getRoomsStatusCounts, getroomsTypeCounts} from "@/queries/rooms/data-table-rooms-queris";
import {  getEmployesCountsByDate } from '@/queries/employee/dashboard-employee-queris';
import { getEmployeeStatusCounts, getEmployesGenderCounts } from '@/queries/employee/data-table-employee-queries';

import { ChartBarInteractive } from './chart/chart-bar-interactive';
import { ChartPie } from './chart/chart-pie-donut-text';
// import { ChartAreaGradient } from './chart/chart-area-gradient';
import {  ChartAreaInteractive } from './chart/chart-area-interactive';

import {    RoomsMessDataCounts } from '@/queries/dashboard-queris';




// import { ChartAreaGradient } from './chart/chart-area-gradient';

interface type {
 
  promises: Promise<
    [
     

      Awaited<ReturnType<typeof  RoomsMessDataCounts>>,
      
      Awaited<ReturnType<typeof getEmployesCountsByDate>>,
      
      Awaited<ReturnType<typeof getroomsTypeCounts>>,
      Awaited<ReturnType<typeof getroomsCapacityCounts>>,
      Awaited<ReturnType<typeof getEmployesGenderCounts>>,
     
      Awaited<ReturnType<typeof getRoomsStatusCounts>>,
      Awaited<ReturnType<typeof getEmployeeStatusCounts>>,
    ]
  >;
}

function MainSection({ promises }: type) {


  const [

    RoomsMessDataCounts,
  
     getEmployesCountsByDate,
    
       getRoomsTypeCounts,
       getroomsCapacityCounts,
       getEmployesGenderCounts,
     
       getRoomsStatusCounts,
       getEmployeeStatusCounts
  ] = React.use(promises);




  return (
 <>

 <section className='space-y-4'>
       <div className="@container/main flex flex-1 flex-col gap-4">
 
     <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-y-4 md:gap-x-4  *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs  @xl/main:grid-cols-2 @5xl/main:grid-cols-4 ">
            <ChartBarInteractive
            
              chartData={
                            Array.isArray(RoomsMessDataCounts)
                              ? RoomsMessDataCounts.map(item => ({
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
               <ChartPie showFooter={false} className='    col-span-2 lg:col-span-1 ' title='Rooms Distribution - Type Room' description='Current rooms count by type' data={getRoomsTypeCounts} nameKey='Rooms'/>
 
  
 
              <ChartAreaInteractive className='    col-span-2 lg:col-span-3 ' chartData={
                Array.isArray(getEmployesCountsByDate)
                  ? getEmployesCountsByDate.map(item => ({
                      ...item,
                    
                    }))
                  : []
              } 
              isShowMess={false}
              isShowRooms={false}
  deskripcion='Showing total data employe Count for the last 3 month'
              title='Employe Chart - Interactive'
               />
            
              <ChartPie showFooter={false} title='Employee Distribution - Gender' description='Current employe count by gender' footerDeskripcion={"Showing total employe by the gender distribution"}  className='    col-span-2 lg:col-span-1 ' data={getEmployesGenderCounts} />
        
        
               </div>
    <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs   @5xl/main:grid-cols-3">
                 
                      <ChartPie showFooter className='    col-span-2 lg:col-span-1 ' title='Rooms Distribution - Capacity Status' footerDeskripcion={"Showing total rooms by the Capacity Status distribution"} description='Current rooms count by capacity status' data={getroomsCapacityCounts} nameKey='Rooms'/>
                      <ChartPie showFooter className='    col-span-2 lg:col-span-1 ' title='Rooms Distribution - Status' footerDeskripcion={"Showing total rooms by the  Status distribution"} description='Current rooms count by status' data={getRoomsStatusCounts} nameKey='Rooms'/>
                      <ChartPie showFooter className='    col-span-2 lg:col-span-1 ' title='Employe Distribution - Status' footerDeskripcion={"Showing total employe by the  Status distribution"} description='Current employe count by status' data={getEmployeeStatusCounts} nameKey='Employe'/>
                  {/* <ChartPie showFooter className='    col-span-2 lg:col-span-1 ' title='Mess Distribution - Capacity Status' footerDeskripcion={"Showing total mess by the Capacity Status distribution"} description='Current mess count by capacity status' data={getMessCapacityCounts} nameKey='Mess'/> */}
             {/* <ChartPie showFooter title='Employee Distribution - Gender' description='Current employe count by gender' footerDeskripcion={"Showing total employe by the gender distribution"} className='    col-span-2 lg:col-span-1 ' data={getEmployesGenderCounts} /> */}
                 
</div>
          </div>
          </section>
 </>

  )
}

export default MainSection