"use client";

import { type Mess, mess } from "@/db/schema";
import { SelectTrigger } from "@radix-ui/react-select";
import type { Table } from "@tanstack/react-table";
import { ArrowUp, CheckCircle2, Download, HardHat, Trash2, UserRound, VenusAndMars } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import {
  DataTableActionBar,
  DataTableActionBarAction,
  DataTableActionBarSelection,
} from "@/components/ui/fragments/data-table/data-table-action-bar";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/ui/fragments/select";
import { Separator } from "@/components/ui/fragments/separator";
import { exportTableToCSV } from "@/lib/export";
import { deleteEmployes, updateEmployes } from "@/lib/action/employee-actions";
import { deleteMesss, updateMesss } from "@/lib/action/mess-actions";

const actions = [
  "update-status",
  "update-type",
  
  "export",
  "delete",
] as const;

type Action = (typeof actions)[number];

interface TasksTableActionBarProps {
  table: Table<Mess>;
}

export function TasksTableActionBar({ table }: TasksTableActionBarProps) {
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
      field: "status" | "type" | "statusCapacity";
      value: string;
    }) => {
      const actionType : Action = 
        field === "status" ? "update-status" :"update-type" ;
       
      
      setCurrentAction(actionType);

      startTransition(async () => {
        try {
          const { error } = await updateMesss({
            ids: rows.map((row) => row.original.id),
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
   toast.loading("Deleting items" + "...", {
        id: "delete"
      });
    startTransition(async () => {
      try {
        const { error } = await deleteMesss({
          ids: rows.map((row) => row.original.id),
        });

        if (error) {
          toast.error(error, { id: "delete" });
          setCurrentAction(null);
          setLastAction(null);
          return;
        }

        table.toggleAllRowsSelected(false);
          toast.success("Items deleted successfully" , {
        id: "delete"
      });
      } catch (error) {
        toast.error("Failed to delete items", { id: "delete" });
        setCurrentAction(null);
        setLastAction(null);
      }
    });
  }, [rows, table]);

  return (
    <DataTableActionBar table={table} visible={rows.length > 0}>
      <DataTableActionBarSelection table={table} />
      <Separator
        orientation="vertical"
        className="hidden data-[orientation=vertical]:h-5 sm:block"
      />
      <div className="flex items-center gap-1.5">
        <Select
          onValueChange={(value: string) =>
            onTaskUpdate({ field: "status", value })
          }
        >
          <SelectTrigger asChild>
            <DataTableActionBarAction
              size="icon"
              tooltip="Update status"
              isPending={getIsActionPending("update-status")}
            >
              <CheckCircle2 />
            </DataTableActionBarAction>
          </SelectTrigger>
          <SelectContent align="center">
            <SelectGroup>
              {mess.status.enumValues.map((status) => (
                <SelectItem key={status} value={status} className="capitalize">
                  {status}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Select
          onValueChange={(value: string) =>
            onTaskUpdate({ field: "type", value })
          }
        >
          <SelectTrigger asChild>
            <DataTableActionBarAction
              size="icon"
              tooltip="Update Type"
              isPending={getIsActionPending("update-type")}
            >
            <VenusAndMars />
            </DataTableActionBarAction>
          </SelectTrigger>
          <SelectContent align="center">
            <SelectGroup>
              {mess.type.enumValues.map((priority) => (
                <SelectItem
                  key={priority}
                  value={priority}
                  className="capitalize"
                >
                  {priority}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
     
        <DataTableActionBarAction
          size="icon"
          tooltip="Export tasks"
          isPending={getIsActionPending("export")}
          onClick={onTaskExport}
        >
          <Download />
        </DataTableActionBarAction>
        <DataTableActionBarAction
          size="icon"
          tooltip="Delete tasks"
          isPending={getIsActionPending("delete")}
          onClick={onTaskDelete}
        >
          <Trash2 />
        </DataTableActionBarAction>
      </div>
    </DataTableActionBar>
  );
}