"use client";


import { Download, Loader2, LoaderIcon } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/fragments/button";
import { exportDataToExcel, exportEmployeeDataToExcel } from "@/lib/export";
import { exportEmployeeAction } from "@/lib/action/employee-actions";
import { toast } from "sonner"; // Assuming you're using sonner for toasts
import { querisType } from "@/types";


export function TasksTableToolbarActions({ messId, roomId } : querisType) {
  const [isExporting, setIsExporting] = React.useState(false);

  const handleExportEmployee = async () => {
    try {
      setIsExporting(true);
      
      // Show loading toast
      toast.loading("Exporting employee data...", {
        id: "export-loading"
      });

      // Fetch data from server
      const result = messId ?  await exportEmployeeAction({ messId: messId }) : roomId ? await exportEmployeeAction({ roomId : roomId }) : await exportEmployeeAction({ })   ;
      
      if (!result.success) {
        toast.error(result.error || "Failed to export data", {
          id: "export-loading"
        });
        return;
      }

      if (!result.data || result.data.length === 0) {
        toast.warning("No employee data to export", {
          id: "export-loading"
        });
        return;
      }

      // Export menggunakan function baru
     await exportEmployeeDataToExcel(result.data, {
        subtitle: messId 
          ? `Data Karyawan Mess • Total: ${result.count} karyawan`
          : roomId 
          ? `Data Karyawan Ruangan • Total: ${result.count} karyawan`
          : `Semua Data Karyawan • Total: ${result.count} karyawan`
      });

      // Success toast
      toast.success(`Successfully exported ${result.count} employee records`, {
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

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleExportEmployee}
        disabled={isExporting}
      >
        {isExporting ? (
          <>
            <LoaderIcon className="h-4 w-4 animate-spin" />
     <span className=" hidden md:inline-flex">Exporting...</span>       
          </>
        ) : (
          <>
            <Download className="h-4 w-4" />
            <span className=" ">Export  </span>
          </>
        )}
      </Button>
      
      {/**
       * Other actions can be added here.
       * For example, import, view, etc.
       */}
    </div>
  );
}