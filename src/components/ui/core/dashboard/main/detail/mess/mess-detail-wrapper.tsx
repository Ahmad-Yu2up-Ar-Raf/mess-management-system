"use client"
import React from 'react'

import { Button } from '@/components/ui/fragments/button';
import { Building2, Download, LucideLoader} from 'lucide-react';


import {  getMessName } from '@/queries/mess/detail-mess-queris'

import { tabsLinktype } from '@/types';
import TabsLink from '@/components/ui/fragments/Tabs-Link';
import { usePathname } from 'next/navigation';
import { CalendarDateRangePicker } from '../../report/components/DateRangePicker';
import { useDashboardFilters } from '@/hooks/use-dashboard-filters';
import { toast } from 'sonner';
import { exportDataAction } from '@/lib/action/mess-actions';
import { exportDataToExcel } from '@/lib/export';
import { cn } from '@/lib/utils';





interface type {
  promises: Promise<
    [
      Awaited<ReturnType<typeof getMessName>>,
    
      
    ]
  >;
  children?: React.ReactNode
  id : number
}


function Detail({ promises , id, children}: type) {

  const [
    messDetailResult,

    ] = React.use(promises);
  
  
  const messDetail = messDetailResult.data || null;

   const { hasActiveFilters, clearFilters } = useDashboardFilters()


const  paths = usePathname()
const dataId  =  id
const overviewUrl : string = `/dashboard/mess/${dataId}`
const Tabslink: tabsLinktype[] = [
  { 
   link: `/dashboard/mess/${dataId}`,
     name: 'Overview'
  },

  { 
   link: `/dashboard/mess/${dataId}/rooms`,
     name: 'Rooms'
  },
  { 
   link: `/dashboard/mess/${dataId}/employe`,
     name: 'Employe'
  }
]

  const [isExporting, setIsExporting] = React.useState(false);

  const handleExportmess = async () => {
    try {
      setIsExporting(true);
      
      // Show loading toast
      toast.loading("Exporting mess data...", {
        id: "export-loading"
      });

      // Fetch data from server
      const result = await exportDataAction({ messId: dataId});
      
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
        `mess-data-${new Date().toISOString().split('T')[0]}`
      );

      // Success toast
      toast.success(`Successfully exported ${messDetail?.name} mess records`, {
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



if (messDetail) 
  return (
    <div className='flex-1 '>
      <header className={cn(' mb-4 w-full flex md:justify-between gap-4 ' ,
paths !== overviewUrl ? "flex-row   items-center   gap-20" : "flex-col md:items-center md:flex-row"

      )}>
     <div className="flex flex-col gap-0.5">
        <h2 className="text-3xl font-bold tracking-tight font-sans">{messDetail.name}</h2>
        
        <p className="text-muted-foreground">Here is your detail mess. Manage your {messDetail.name} here.</p>
      
      </div>
        <div className='flex flex-wrap items-center gap-2'>
   
  {hasActiveFilters && (paths === overviewUrl) &&  (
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
            <span className="  hidden  md:inline-flex">Export</span>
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
