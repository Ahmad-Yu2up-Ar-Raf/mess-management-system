"use client"
import React from 'react'

import { Button } from '@/components/ui/fragments/button';
import { Building2, Download, LucideLoader} from 'lucide-react';


import { getMessDetail } from '@/queries/mess/detail-mess-queris'

import { tabsLinktype } from '@/types';
import TabsLink from '@/components/ui/fragments/Tabs-Link';
import { usePathname } from 'next/navigation';
import { CalendarDateRangePicker } from '../../report/components/DateRangePicker';
import { useDashboardFilters } from '@/hooks/use-dashboard-filters';
import { toast } from 'sonner';
import { exportDataAction } from '@/lib/action/mess-actions';
import { exportDataToExcel } from '@/lib/export';





interface type {
  promises: Promise<
    [
      Awaited<ReturnType<typeof getMessDetail>>,
    
      
    ]
  >;
  children?: React.ReactNode
}


function Detail({ promises , children}: type) {

  const [
    messDetailResult,

    ] = React.use(promises);
  
  
  const messDetail = messDetailResult.data || null;

   const { hasActiveFilters, clearFilters } = useDashboardFilters()


const  paths = usePathname()
const dataId  =  messDetail?.id
const overviewUrl : string = `/dashboard/mess/${dataId}/overview`
const Tabslink: tabsLinktype[] = [
  { 
   link: `/dashboard/mess/${dataId}`,
     name: 'General'
  },
  { 
   link: overviewUrl ,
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
      toast.loading("Exporting rooms data...", {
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
      <header className='flex mb-4 w-full flex-col md:flex-row md:items-center md:justify-between gap-4'>
       <div className="">
        <div className="flex items-center gap-4">
          <h2 className='text-3xl font-bold tracking-tight'>{messDetail.name}</h2>
          <Building2/>
       
        </div>
  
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
