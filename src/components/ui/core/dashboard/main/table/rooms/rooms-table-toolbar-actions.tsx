"use client";


import { Download, Loader2, LoaderIcon } from "lucide-react";
import * as React from "react";

import { Button } from "@/components/ui/fragments/button";
import { exportDataToExcel } from "@/lib/export";

import { toast } from "sonner"; // Assuming you're using sonner for toasts
import { exportRoomsAction } from "@/lib/action/rooms-actions";
import { querisType } from "@/types";



export function TasksTableToolbarActions({ messId } : querisType) {
  const [isExporting, setIsExporting] = React.useState(false);

  const handleExportrooms = async () => {
    try {
      setIsExporting(true);
      
      // Show loading toast
      toast.loading("Exporting rooms data...", {
        id: "export-loading"
      });

      // Fetch data from server
      const result = messId ? await  exportRoomsAction({messId: messId}) : await  exportRoomsAction({});
      
      if (!result.success) {
        toast.error(result.error || "Failed to export data", {
          id: "export-loading"
        });
        return;
      }

      if (!result.data || result.data.length === 0) {
        toast.warning("No rooms data to export", {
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
      toast.success(`Successfully exported  rooms records`, {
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
        onClick={handleExportrooms}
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
            <span className=" hidden md:inline-flex">Export  </span>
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