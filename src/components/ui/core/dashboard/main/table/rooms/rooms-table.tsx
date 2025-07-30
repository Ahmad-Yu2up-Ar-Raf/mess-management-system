
"use client";

import type {  Rooms } from "@/db/schema";
import type { DataTableRowAction } from "@/types/data-table";
import * as React from "react";

import { DataTable } from "@/components/ui/fragments/data-table/data-table";
import { useDataTable } from "@/hooks/use-data-table";

import { DataTableAdvancedToolbar } from "@/components/ui/fragments/data-table/data-table-advanced-toolbar";
import { DataTableFilterList } from "@/components/ui/fragments/data-table/data-table-filter-list";
import { DataTableFilterMenu } from "@/components/ui/fragments/data-table/data-table-filter-menu";
import { DataTableSortList } from "@/components/ui/fragments/data-table/data-table-sort-list";
import { DataTableToolbar } from "@/components/ui/fragments/data-table/data-table-toolbar";


import { DeleteTasksDialog } from "./delete-room-dialog";
import { useFeatureFlags } from "../feature-flags-provider";
import { TasksTableActionBar } from "./rooms-table-action-bar";
import { getTasksTableColumns } from "./rooms-table-columns";
import { UpdateTaskSheet } from "./room-update-sheet";
import { getRooms, getroomsCapacityCounts, getroomsTypeCounts,    getRoomsStatusCounts, messAvailable } from "@/queries/rooms/data-table-rooms-queris";
import { TasksTableToolbarActions } from "./rooms-table-toolbar-actions";
import { toast } from "sonner";
import { deleteRooms, updateRooms } from "@/lib/action/rooms-actions";
import { exportDataToExcel, exportTableToCSV } from "@/lib/export";
import { RoomsColumType } from "@/types";
import { ColumnDef } from "@tanstack/react-table";
interface TasksTableProps {
  promises: Promise<
    [
      Awaited<ReturnType<typeof getRooms>>,
      Awaited<ReturnType<typeof  getRoomsStatusCounts>>,
      Awaited<ReturnType<typeof getroomsTypeCounts>>,
      Awaited<ReturnType<typeof getroomsCapacityCounts>>,
  

    ]
  >;


 availableMess: Promise<[Awaited<ReturnType<typeof messAvailable>>]>;

messId?: number
}

export function TasksTable({ promises , messId, availableMess  }: TasksTableProps) {
  const { enableAdvancedFilter, filterFlag } = useFeatureFlags();
const [ availablemess ] = React.use(availableMess)




  const [
    { data, pageCount },
    statusCounts,
   typeCounts ,
    capacityCounts,

  ] = React.use(promises);

  const [rowAction, setRowAction] =
    React.useState<DataTableRowAction<RoomsColumType> | null>(null);

  const typedData = data as RoomsColumType[];

  const columns = React.useMemo(
    () =>
      getTasksTableColumns({
      statusCounts,
      typeCounts,
      capacityCounts,
      setRowAction : setRowAction as React.Dispatch<React.SetStateAction<DataTableRowAction<Rooms> | null>>
      })  as ColumnDef<RoomsColumType>[],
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

  const getIsActionPending = React.useCallback(
    (action: Action) => isPending && currentAction === action,
    [isPending, currentAction],
  );

  // Better approach: Monitor isPending state changes
  React.useEffect(() => {

const actionDelete = currentAction == "delete"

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


 const onTaskUpdate = React.useCallback(
    ({
      field,
      value,
    }: {
      field: "status" | "type" ;
      value: string;
    }) => {
      const actionType : Action = 
        field === "status" ? "update-status" :"update-type" ;
      
      setCurrentAction(actionType);

      startTransition(async () => {
        try {
          const { error } = await updateRooms({
            ids: rows.map((row) => row.original.id),
            [field]: value as Rooms[typeof field],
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

    startTransition(() => {
      try {
        exportTableToCSV(table, {
          excludeColumns: ["select", "actions"],
          onlySelected: true,
        });
        // Success will be handled by useEffect
      } catch(error) {
        console.error('Error exporting data:', error);
        toast.error(`Export failed: ${error}`, {
          id: "export"
        });
        setCurrentAction(null);
        setLastAction(null);
      }
    });
  }, [table]);

  const onTaskDelete = React.useCallback(() => {
    setCurrentAction("delete");
    // toast.loading("Items deleting..." , {
    //     id: "delete"
    //   });
    startTransition(async () => {
      try {
        const { error } = await deleteRooms({
          ids: rows.map((row) => row.original.id),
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
        actionBar={<TasksTableActionBar  onTaskDelete={onTaskDelete} onTaskUpdate={onTaskUpdate} onTaskExport={onTaskExport} table={table}  getIsActionPending={getIsActionPending} />}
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
            <TasksTableToolbarActions messId={messId}/>
            <DataTableSortList table={table} align="end" />
          </DataTableToolbar>
        )}
      </DataTable>
      <UpdateTaskSheet
      totalCount={availablemess.totalCount}
      availableMess={availablemess.data}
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
