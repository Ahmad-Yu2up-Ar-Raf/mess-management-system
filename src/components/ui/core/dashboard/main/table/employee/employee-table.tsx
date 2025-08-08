"use client";

import type { Employes, Rooms } from "@/db/schema";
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
  getEmployeeStatusCounts,
  getEmployesGenderCounts,
  getEmployesRoleCounts,
  getEmploye,
  RoomsAvailable
} from "@/queries/employee/data-table-employee-queries";
import { DeleteTasksDialog } from "./delete-employee-dialog";
import { useFeatureFlags } from "../feature-flags-provider";
import { TasksTableActionBar } from "./employee-table-action-bar";
import { getTasksTableColumns } from "./employee-table-columns";
import { UpdateTaskSheet } from "./employee-update-sheet";
import { TasksTableToolbarActions } from "./employee-table-toolbar-actions";
import { toast } from "sonner";
import { deleteEmployes, exportEmployeeAction, updateEmployes } from "@/lib/action/employee-actions";
import { exportDataToExcel, exportTableToCSV } from "@/lib/export";
import { ColumnDef } from "@tanstack/react-table";
import { EmployeeWithRelations } from "@/types";

interface TasksTableProps {
  promises: Promise<
    [
      Awaited<ReturnType<typeof getEmploye>>,
      Awaited<ReturnType<typeof getEmployeeStatusCounts>>,
      Awaited<ReturnType<typeof getEmployesRoleCounts>>,
      Awaited<ReturnType<typeof getEmployesGenderCounts>>,
    ]
  >;
  availableRooms: Promise<[Awaited<ReturnType<typeof RoomsAvailable>>]>;
  roomId?: number;
  messId?: number;
}

// Definisi tipe yang sesuai dengan struktur data aktual


export function TasksTable({ promises, roomId, availableRooms, messId }: TasksTableProps) {
  const { enableAdvancedFilter, filterFlag } = useFeatureFlags();
  const [availableroomsa] = React.use(availableRooms);
  const availablerooms = availableroomsa.groupedData;
  
  const [
    { data, pageCount },
    statusCounts,
    roleCounts,
    genderCounts,
  ] = React.use(promises);
  
  const available = availablerooms ? availablerooms.map(({ mess, rooms }) => ({ mess, room: rooms })) : [];
  
  const [rowAction, setRowAction] =
    React.useState<DataTableRowAction<EmployeeWithRelations> | null>(null);

  // Cast data ke tipe yang benar
  const typedData = data as EmployeeWithRelations[];

  const columns = React.useMemo(
    () =>
      getTasksTableColumns({
        statusCounts,
        roleCounts,
        genderCounts,
        setRowAction: setRowAction as React.Dispatch<React.SetStateAction<DataTableRowAction<Employes> | null>>,
      }) as ColumnDef<EmployeeWithRelations>[],
    [statusCounts, roleCounts, genderCounts],
  );

  const { table, shallow, debounceMs, throttleMs } = useDataTable({
    data: typedData,
    columns,
    pageCount,
    enableAdvancedFilter,
    initialState: {
      sorting: [{ id: "createdAt", desc: true }],
      columnPinning: { right: ["actions"] },
    },
    getRowId: (originalRow) => originalRow.id.toString(),
    shallow: false,
    clearOnDefault: true,
  });

  const actions = [
    "update-status",
    "update-role",
    "update-gender",
    "export",
    "delete",
  ] as const;

  type Action = (typeof actions)[number];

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
    const actionDelete = currentAction == "delete";

    if (isPending && currentAction && !actionDelete) {
      // Show loading toast when action starts
      const actionLabels = {
        "update-status": "Updating status",
        "update-role": "Updating role",
        "update-gender": "Updating gender",
        "export": "Exporting data",
        "delete": "Deleting items"
      };

      toast.loading(actionLabels[currentAction] + "...", {
        id: currentAction
      });
      setLastAction(currentAction);
    } else if (!isPending && lastAction && !actionDelete) {
      // Show success toast when action completes (isPending becomes false)
      const successLabels = {
        "update-status": "Status updated successfully",
        "update-role": "Role updated successfully",
        "update-gender": "Gender updated successfully",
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

  const rows = table.getFilteredSelectedRowModel().rows;
 const Ids = rows.map((row) => row.original.id)
  const onTaskUpdate = React.useCallback(
    ({
      field,
      value,
    }: {
      field: "status" | "role" | "gender";
      value: string;
    }) => {
      const actionType: Action =
        field === "status" ? "update-status" :
          field === "role" ? "update-role" :
            "update-gender";

      setCurrentAction(actionType);

      startTransition(async () => {
        try {
          const { error } = await updateEmployes({
            ids:  Ids,
            [field]: value as Employes[typeof field],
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
    setIsExporting(true);
    startTransition(async() => {
      try {
   toast.loading("Exporting employee data...", {
        id: "export"
      });

      // Fetch data from server
      const result =  await exportEmployeeAction({  Ids: Ids })   ;
      
      if (!result.success) {
        toast.error(result.error || "Failed to export data", {
          id: "export"
        });
        return;
      }

      if (!result.data || result.data.length === 0) {
        toast.warning("No employee data to export", {
          id: "export"
        });
        return;
      }

      // Export menggunakan function baru
      exportDataToExcel(
        result.data, 
        `employee-data-${new Date().toISOString().split('T')[0]}`
      );


        // Success will be handled by useEffect
      } catch (error) {
        console.error('Error exporting data:', error);
        toast.error(`Export failed: ${error}`, {
          id: "export"
        });
        setCurrentAction(null);
        setLastAction(null);
      }finally {
                    setIsExporting(false);   
             toast.success(`Successfully exported employee records`, {
        id: "export"
      });
                 
                     table.toggleAllRowsSelected(false);
                 
                } 
    });
  }, [rows]);

  const onTaskDelete = React.useCallback(() => {
    setCurrentAction("delete");

    startTransition(async () => {
      try {
        const { error } = await deleteEmployes({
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
          toast.success("Items deleted successfully", {
            id: "delete"
          });
        }, 2000);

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
        actionBar={
          <TasksTableActionBar 
          isPendingExport={isExporting}
            onTaskDelete={onTaskDelete} 
            onTaskUpdate={onTaskUpdate} 
            onTaskExport={onTaskExport} 
            table={table } // Cast untuk mengatasi masalah tipe
            getIsActionPending={getIsActionPending}
          />
        }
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
            <TasksTableToolbarActions roomId={roomId} messId={messId} />
            <DataTableSortList table={table} align="end" />
          </DataTableToolbar>
        )}
      </DataTable>
      <UpdateTaskSheet
        availableRooms={available}
        totalRooms={availableroomsa.totalCount}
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