import React from 'react'

import { Button } from '@/components/ui/fragments/button';
import { BriefcaseBusiness, Building2, Download, LucideLoader } from 'lucide-react';
// import { CalendarDateRangePicker } from '@/components/ui/fragments/';
// import { Tabs,  TabsList, TabsTrigger } from '@/components/ui/fragments/tabs'

import { getDetailEmploye } from '@/queries/employee/detail-employe-queris';
import { toast } from 'sonner';
import { exportEmployeeAction } from '@/lib/action/employee-actions';
import { exportDataToExcel } from '@/lib/export';





interface type {
  promises: Promise<
    [
      Awaited<ReturnType<typeof getDetailEmploye>>,
      // Awaited<ReturnType<typeof getEmploye>>,
      // Awaited<ReturnType<typeof getemploye>>,
      
    ]
  >;
  children?: React.ReactNode
}


function Detail({ promises , children}: type) {

  const [
    getDetailEmploye,
    //  getEmploye,
    //  getemploye
    
    ] = React.use(promises);
  
  // Sekarang data sudah berupa object, bukan array
  const DetailData = getDetailEmploye.data || null;

const dataId = DetailData?.id

  const [isExporting, setIsExporting] = React.useState(false);

  const handleExportmess = async () => {
    try {
      setIsExporting(true);
      
      // Show loading toast
      toast.loading("Exporting employe data...", {
        id: "export-loading"
      });

      // Fetch data from server
      const result = await exportEmployeeAction({ employeId: dataId });
      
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
        `employe-data-${new Date().toISOString().split('T')[0]}`
      );

      // Success toast
      toast.success(`Successfully exported ${DetailData?.name} employe records`, {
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



if (DetailData) 
  return (
    <div className='flex-1 space-y-4'>
      <header className='flex w-full flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className="flex items-center gap-4">
          <h2 className='text-3xl font-bold tracking-tight'>{DetailData.name}</h2>
          <BriefcaseBusiness/>
       
        </div>
        <div className='flex flex-wrap items-center gap-2'>
   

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

      {/* <Tabs  defaultValue={"employe"} >
        <TabsList className=''>
          <TabsTrigger value='employe'>employe</TabsTrigger>
          <TabsTrigger value='employe'>
            Employe
          </TabsTrigger>
 
        </TabsList> */}

      {children}


      {/* </Tabs> */}
    </div>


   
  )
}

export default Detail
