
"use client";

import type {  Mess } from "@/db/schema";
import type { DataTableRowAction } from "@/types/data-table";
import * as React from "react";

import { DataTable } from "@/components/ui/fragments/data-table/data-table";
import { useDataTable } from "@/hooks/use-data-table";

import { DataTableAdvancedToolbar } from "@/components/ui/fragments/data-table/data-table-advanced-toolbar";
import { DataTableFilterList } from "@/components/ui/fragments/data-table/data-table-filter-list";
import { DataTableFilterMenu } from "@/components/ui/fragments/data-table/data-table-filter-menu";
import { DataTableSortList } from "@/components/ui/fragments/data-table/data-table-sort-list";
import { DataTableToolbar } from "@/components/ui/fragments/data-table/data-table-toolbar";
import type {

   getMessStatusCounts,
 getMessCapacityCounts ,
 getMessTypeCounts ,
 getMess ,

} from "@/queries/mess/data-table-mess-queris";
import { TasksTableToolbarActions } from "./mess-table-toolbar-actions";
import { DeleteTasksDialog } from "./delete-mess-dialog";
import { useFeatureFlags } from "../feature-flags-provider";
import { TasksTableActionBar } from "./mess-table-action-bar";
import { getTasksTableColumns } from "./mess-table-columns";
import { UpdateTaskSheet } from "./mess-update-sheet";
import { toast } from "sonner";
import { deleteMesss, exportDataAction, updateMess, updateMesss } from "@/lib/action/mess-actions";
import { exportDataToExcel } from "@/lib/export";
import { typeMessColum } from "@/types";
import { ColumnDef } from "@tanstack/react-table";


interface TasksTableProps {
  promises: Promise<
    [
      Awaited<ReturnType<typeof getMess>>,
      Awaited<ReturnType<typeof  getMessStatusCounts>>,
      Awaited<ReturnType<typeof getMessTypeCounts>>,
      Awaited<ReturnType<typeof getMessCapacityCounts>>,
    ]
  >;
}

export function TasksTable({ promises }: TasksTableProps) {
  const { enableAdvancedFilter, filterFlag } = useFeatureFlags();

  const [
    { data, pageCount },
    statusCounts,
   typeCounts ,
    capacityCounts
  ] = React.use(promises);

  const [rowAction, setRowAction] =
    React.useState<DataTableRowAction<typeMessColum> | null>(null);

  const typedData = data as typeMessColum[];

  const columns = React.useMemo(
    () =>
      getTasksTableColumns({
      statusCounts,
      typeCounts,
      capacityCounts,
      setRowAction : setRowAction as React.Dispatch<React.SetStateAction<DataTableRowAction<Mess> | null>>
      } ) as ColumnDef<typeMessColum>[],
    [statusCounts,  typeCounts,   capacityCounts],
  );

  const { table, shallow, debounceMs, throttleMs } = useDataTable({
    data : typedData,
    columns,
    pageCount,
    enableAdvancedFilter,
    initialState: {
      sorting: [{ id: "createdAt", desc: true }],
      columnPinning: { right: ["actions"] },
    },
    getRowId: (originalRow) =>  originalRow.id.toString(),
    shallow: false,
    clearOnDefault: true,
  });

const actions = [
  "update-status",
  "update-type",
  
  "export",
  "delete",
] as const;

type Action = (typeof actions)[number];

const rows = table.getFilteredSelectedRowModel().rows;

 const [isPending, startTransition] = React.useTransition();
  const [currentAction, setCurrentAction] = React.useState<Action | null>(null);
  const [lastAction, setLastAction] = React.useState<Action | null>(null);
 const [isExporting, setIsExporting] = React.useState(false);
  const getIsActionPending = React.useCallback(
    (action: Action) => isPending && currentAction === action,
    [isPending, currentAction],
  );

  // Better approach: Monitor isPending state changes
  React.useEffect(() => {

const actionDelete = currentAction == "delete" || currentAction == "export"

    if (isPending && currentAction && !actionDelete) {
      // Show loading toast when action starts
      const actionLabels = {
        "update-status": "Updating status",
        "update-type": "Updating type", 

        "export": "Exporting data",
        "delete": "Deleting items"
      };
      
      toast.loading(actionLabels[currentAction] + "...", {
        id: currentAction
      });
      setLastAction(currentAction);
    } else if (!isPending && lastAction &&  !actionDelete) {
      // Show success toast when action completes (isPending becomes false)
      const successLabels = {
        "update-status": "Status updated successfully",
        "update-type": "Type updated successfully", 
      
        "export": "Data exported successfully",
        "delete": "Items deleted successfully"
      };
      
      toast.success(successLabels[lastAction], {
        id: lastAction
      });
      setLastAction(null);
      setCurrentAction(null);
    }
  }, [isPending, currentAction, lastAction]);


const Ids =  rows.map((row) => row.original.id)

  const onTaskUpdate = React.useCallback(
    ({
      field,
      value,
    }: {
      field: "status" | "type" | "statusCapacity";
      value: string;
    }) => {
      const actionType : Action = 
        field === "status" ? "update-status" :"update-type" ;
       
      
      setCurrentAction(actionType);

      startTransition(async () => {
        try {
          const { error } = await updateMesss({
            ids: Ids ,
            [field]: value as Mess[typeof field],
          });

          if (error) {
            toast.error(error, { id: actionType });
            setCurrentAction(null);
            setLastAction(null);
            return;
          }
          // Success will be handled by useEffect when isPending becomes false
        } catch (error) {
          toast.error(`Failed to update ${field}`, { id: actionType });
          setCurrentAction(null);
          setLastAction(null);
        }
      });
    },
    [rows],
  );

  const onTaskExport = React.useCallback(() => {
    setCurrentAction("export");

    startTransition(async () => {
      try {
    setIsExporting(true);
      
      // Show loading toast
      toast.loading("Exporting mess data...", {
        id: "export"
      });

      // Fetch data from server
      const result = await exportDataAction({ Ids: Ids});
      
      if (!result.success) {
        toast.error(result.error || "Failed to export data", {
          id: "export"
        });
        return;
      }

      if (!result.data || result.data.length === 0) {
        toast.warning("No mess data to export", {
          id: "export"
        });
        return;
      }

      // Export menggunakan function baru
      exportDataToExcel(
        result.data, 
        `mess-data-${new Date().toISOString().split('T')[0]}`
      );

      // Success toast


      } catch(error) {
        console.error('Error exporting data:', error);
        toast.error(`Export failed: ${error}`, {
          id: "export"
        });
        setCurrentAction(null);
        setLastAction(null);
      }finally {
              
              toast.success(`Successfully exported  mess records`, {
        id: "export"
      });
            setIsExporting(false);
               table.toggleAllRowsSelected(false);
           
          }
    });
  }, [rows]);

  const onTaskDelete = React.useCallback(() => {
    setCurrentAction("delete");
    //  toast.loading("Items deleting..." , {
    //     id: "delete"
    //   });
    startTransition(async () => {
      try {
        const { error } = await deleteMesss({
          ids: Ids,
        });

        if (error) {
          toast.error(error, { id: "delete" });
          setCurrentAction(null);
          setLastAction(null);
          return;
        }

        table.toggleAllRowsSelected(false);
        setTimeout(() => {

          toast.success("Items deleted successfully" , {
        id: "delete"
      });
        },2000)
      } catch (error) {
        toast.error("Failed to delete items", { id: "delete" });
        setCurrentAction(null);
        setLastAction(null);
      }
    });
  }, [rows, table]);

  return (
    <>
      <DataTable
        table={table}
        actionBar={<TasksTableActionBar onTaskDelete={onTaskDelete} onTaskUpdate={onTaskUpdate} onTaskExport={onTaskExport} table={table}  getIsActionPending={getIsActionPending} pendingExport={isExporting} />}
      >
        {enableAdvancedFilter ? (
          <DataTableAdvancedToolbar table={table}>
            <DataTableSortList table={table} align="start" />
            {filterFlag === "advancedFilters" ? (
              <DataTableFilterList
                table={table}
                shallow={shallow}
                debounceMs={debounceMs}
                throttleMs={throttleMs}
                align="start"
              />
            ) : (
              <DataTableFilterMenu
                table={table}
                shallow={shallow}
                debounceMs={debounceMs}
                throttleMs={throttleMs}
              />
            )}
          </DataTableAdvancedToolbar>
        ) : (
          <DataTableToolbar table={table}>
            <TasksTableToolbarActions/>
            <DataTableSortList table={table} align="end" />
          </DataTableToolbar>
        )}
      </DataTable>
      <UpdateTaskSheet
        open={rowAction?.variant === "update"}
        onOpenChange={() => setRowAction(null)}
        task={rowAction?.row.original ?? null}
      />
      <DeleteTasksDialog
        open={rowAction?.variant === "delete"}
        onOpenChange={() => setRowAction(null)}
        tasks={rowAction?.row.original ? [rowAction?.row.original] : []}
        showTrigger={false}
        onSuccess={() => rowAction?.row.toggleSelected(false)}
      />
    </>
  );
}
