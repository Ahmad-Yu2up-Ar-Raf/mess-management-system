"use client"
import React from 'react'

import { Button } from '@/components/ui/fragments/button';
import { DoorOpen, Download, LucideLoader } from 'lucide-react';


import { getroomDetail } from '@/queries/rooms/detail-rooms-queris';
import TabsLink from '@/components/ui/fragments/Tabs-Link';
import { tabsLinktype } from '@/types';
import { useDashboardFilters } from '@/hooks/use-dashboard-filters';
import { CalendarDateRangePicker } from '../../report/components/DateRangePicker';
import { usePathname } from 'next/navigation';
import { toast } from 'sonner';
import { exportRoomsAction } from '@/lib/action/rooms-actions';
import { exportDataToExcel } from '@/lib/export';





interface type {
  promises: Promise<
    [
      Awaited<ReturnType<typeof getroomDetail>>,


      // Awaited<ReturnType<typeof getRooms>>,
      
    ]
  >;
  children?: React.ReactNode
}



function Detail({ promises , children}: type) {

  const [
    getroomDetail,

    ] = React.use(promises);
  
  // Sekarang data sudah berupa object, bukan array
  const roomDetail =  getroomDetail.data || null;
const dataId = roomDetail?.id
const overviewUrl : string = `/dashboard/rooms/${dataId}/overview`

const Tabslink: tabsLinktype[] = [
  { 
   link: `/dashboard/rooms/${dataId}`,
     name: 'General'
  },
  { 
   link: overviewUrl ,
     name: 'overview'
  },

  { 
   link: `/dashboard/rooms/${dataId}/employe`,
     name: 'Employe'
  }
]
 const paths: string = usePathname()
       


  const [isExporting, setIsExporting] = React.useState(false);

  const handleExportmess = async () => {
    try {
      setIsExporting(true);
      
      // Show loading toast
      toast.loading("Exporting rooms data...", {
        id: "export-loading"
      });

      // Fetch data from server
      const result = await exportRoomsAction({ roomId: dataId });
      
      if (!result.success) {
        toast.error(result.error || "Failed to export data", {
          id: "export-loading"
        });
        return;
      }

      if (!result.data || result.data.length === 0) {
        toast.warning("No mess data to export", {
          id: "export-loading"
        });
        return;
      }

      // Export menggunakan function baru
      exportDataToExcel(
        result.data, 
        `rooms-data-${new Date().toISOString().split('T')[0]}`
      );

      // Success toast
      toast.success(`Successfully exported ${roomDetail?.name} rooms records`, {
        id: "export-loading"
      });

    } catch (error) {
      console.error('Export error:', error);
      toast.error("An error occurred while exporting", {
        id: "export-loading"
      });
    } finally {
      setIsExporting(false);
    }
  };

   const { hasActiveFilters, clearFilters } = useDashboardFilters()
if (roomDetail) 
  return (
    <div className='flex-1 '>
      <header className='flex mb-4 w-full flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className="flex items-center gap-4">
          <h2 className='text-3xl font-bold tracking-tight'>{roomDetail.name}</h2>
          <DoorOpen/>
       
        </div>
        <div className='flex flex-wrap items-center gap-2'>
   
  {hasActiveFilters && (paths === overviewUrl) && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={clearFilters}
              className="text-muted-foreground "
            >
              Clear Filters
            </Button>
          )}
          {(paths === overviewUrl) && (

          <CalendarDateRangePicker/>
          )}
             <Button className=''
             onClick={handleExportmess}
        disabled={isExporting}>
              {isExporting ? (
                    <>
                      <LucideLoader className="h-4 w-4 animate-spin" />
               <span className=" hidden md:inline-flex">Exporting...</span>       
                    </>
                  ) : (
                    <>
            <Download className="h-4 w-4" />
            <span className="">Export</span>
                    </>
                  )}
          </Button>
        </div>
      </header>

  <TabsLink Tabslink={Tabslink}/>
      {children}


     
    </div>


   
  )
}

export default Detail
