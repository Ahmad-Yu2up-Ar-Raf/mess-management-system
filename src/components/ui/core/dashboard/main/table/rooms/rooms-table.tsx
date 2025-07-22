// @ts-nocheck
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
    React.useState<DataTableRowAction<Rooms> | null>(null);

  const columns = React.useMemo(
    () =>
      getTasksTableColumns({
      statusCounts,
      typeCounts,
      capacityCounts,
      setRowAction
      }),
    [statusCounts,  typeCounts,   capacityCounts],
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
