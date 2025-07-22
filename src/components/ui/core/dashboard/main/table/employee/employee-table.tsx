// @ts-nocheck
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

interface TasksTableProps {
  promises: Promise<
    [
      Awaited<ReturnType<typeof getEmploye>>,
      Awaited<ReturnType<typeof  getEmployeeStatusCounts>>,
      Awaited<ReturnType<typeof getEmployesRoleCounts>>,
      Awaited<ReturnType<typeof getEmployesGenderCounts>>,
  

  
    ]
  >;
   availableRooms: Promise<[Awaited<ReturnType<typeof RoomsAvailable>>]>;
  roomId ? : number
  messId ? : number
}

export function TasksTable({ promises, roomId, availableRooms, messId }: TasksTableProps) {
  const { enableAdvancedFilter, filterFlag } = useFeatureFlags();
const [ availableroomsa ] = React.use( availableRooms)
const availablerooms = availableroomsa.groupedData
  const [
    { data, pageCount },
    statusCounts,
    roleCounts ,
    genderCounts,
   
  ] = React.use(promises);
 const available = availablerooms ? availablerooms.map(({ mess, rooms }) => ({ mess, room: rooms })) : []
  const [rowAction, setRowAction] =
    React.useState<DataTableRowAction<Employes> | null>(null);

  const columns = React.useMemo(
    () =>
      getTasksTableColumns({
        statusCounts,
      roleCounts,
       genderCounts,
        setRowAction,
      }),
    [statusCounts, roleCounts,   genderCounts],
  );

  const { table, shallow, debounceMs, throttleMs } = useDataTable({
    data,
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





  return (
    <>
      <DataTable
        table={table}
        actionBar={<TasksTableActionBar table={table} />}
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
             <TasksTableToolbarActions roomId={roomId} messId={messId}/>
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
