"use client";

import {  rooms, type Rooms } from "@/db/schema";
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
import { RoomsColumType } from "@/types";


const actions = [
  "update-status",
  "update-type",

  "export",
  "delete",
] as const;

type Action = (typeof actions)[number];



interface TasksTableActionBarProps {
  exportLoading: boolean,
  table: Table<RoomsColumType>;
    getIsActionPending: (action: Action) => boolean
  onTaskDelete: () => void;
  onTaskExport: () => void;
   onTaskUpdate: ({ field, value, }: {
    field: "status" | "type";
    value: string;
}) => void
}

export function TasksTableActionBar({ table , exportLoading, onTaskDelete, onTaskExport, onTaskUpdate, getIsActionPending}: TasksTableActionBarProps) {
  const rows = table.getFilteredSelectedRowModel().rows;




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
              {rooms.status.enumValues.map((status) => (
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
              {rooms.type.enumValues.map((priority) => (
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
          isPending={exportLoading}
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
