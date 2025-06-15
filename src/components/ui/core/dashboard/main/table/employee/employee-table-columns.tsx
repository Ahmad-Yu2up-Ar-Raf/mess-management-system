"use client";

import { type Employes, employes, Rooms} from "@/db/schema";
import type { DataTableRowAction } from "@/types/data-table";
import type { ColumnDef } from "@tanstack/react-table";
import {
 
  CalendarIcon,
  CheckCircle2,

  DoorClosed,

  DoorOpen,

  Ellipsis,

  Home,

  Phone,
  Settings,
  Text,
  VenusAndMars,
} from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import { DataTableColumnHeader } from "@/components/ui/fragments/data-table/data-table-column-header";
import { Badge } from "@/components/ui/fragments/badge";
import { Button } from "@/components/ui/fragments/button";
import { Checkbox } from "@/components/ui/fragments/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/fragments/dropdown-menu";
import { formatDate } from "@/lib/format";
import { getErrorMessage } from "@/lib/handle-error";

import { updateEmploye } from "@/lib/action/employee-actions";
import { getGenderIcon, getRoleIcon, getStatusIcon } from "@/lib/utils/employee-utils";
import { cn } from "@/lib/utils";

interface GetTasksTableColumnsProps {
  statusCounts: Record<Employes["status"], number>;
  roleCounts: Record<Employes["role"], number>;
  genderCounts: Record<Employes["gender"], number>;
  // estimatedHoursRange: { min: number; max: number };
  setRowAction: React.Dispatch<
    React.SetStateAction<DataTableRowAction<Employes> | null>
  >;
}






interface Colum extends Employes {
  room: string
}

export function getTasksTableColumns({
  statusCounts,
  roleCounts,
  genderCounts,
 
  setRowAction,
}: GetTasksTableColumnsProps): ColumnDef<Colum >[] {
 
  return [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
          className="translate-y-0.5 mx-3 mr-4"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
          className="translate-y-0.5 mx-3   mr-4" 
        />
      ),
      enableSorting: false,
      enableHiding: false,
      size: 40,
    },
    {
      id: "name",
      accessorKey: "name",
      header: ({ column }) => (
        <DataTableColumnHeader  column={column} title="Name" />
      ),
      cell: ({ row }) => <div className=" min-w-30 ">{row.getValue("name")}</div>,
    meta: {
        label: "Name",
        placeholder: "Search name...",
        variant: "text",
        icon: Text,
      },
      enableColumnFilter: true,
    },

     {
      id: "nik",
      accessorKey: "nik",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Nik" />
      ),
      cell: ({ row }) => <div  className=" min-w-40 ">{row.getValue("nik")}</div>,
          meta: {
        label: "Nik",
     
        variant: "number",
        icon: Text,
      },
      enableSorting: false,
      enableHiding: true,
    },

   
    {
      id: "phone",
      accessorKey: "phone",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Phone" />
      ),
      cell: ({ row }) => <div className={cn("min-w-25 ", !row.getValue("phone") && 'text-muted-foreground ' )}>{row.getValue("phone") ? row.getValue("phone") : 'N/A'}</div>,
          meta: {
        label: "Phone",
        // placeholder: "Search name...",
        variant: "text",
        icon: Phone,
      },
      enableSorting: false,
      enableHiding: true,
    },
     {

      id: "room",
      accessorKey: "room",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Room" />
      ),
      cell: ({ row }) => {
        const room = row.original.room;
        
        if (!room) {
          return (
            <div className="text-muted-foreground min-w-32">
          N/A
            </div>
          );
        }
        
        return (
       <Badge variant="outline" className="py-1 [&>svg]:size-3.5">
            <DoorOpen />
            <span className="capitalize">{room}</span>
          </Badge>
        );
      },
           meta: {
        label: "Rooms",
     
        variant: "text",
        icon: DoorOpen,
      },
      enableSorting: false,
      enableHiding: true,
    },
    {
      id: "status",
      accessorKey: "status",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Status" />
      ),
      cell: ({ cell }) => {
        const status = employes.status.enumValues.find(
          (status) => status === (cell.getValue<Employes["status"]>() ?? ""),
        );

        if (!status) return null;

        const Icon = getStatusIcon(status);

        return (
          <Badge variant="outline" className="py-1 [&>svg]:size-3.5">
            <Icon />
            <span className="capitalize">{status}</span>
          </Badge>
        );
      },
      meta: {
        label: "Status",
        variant: "multiSelect",
        options: employes.status.enumValues.map((status) => ({
          label: status.charAt(0).toUpperCase() + status.slice(1),
          value: status,
          count: statusCounts[status],
          icon: getStatusIcon(status),
        })),
        icon: CheckCircle2,
      },
      enableColumnFilter: true,
    },
    {
      id: "role",
      accessorKey: "role",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Role" />
      ),
      cell: ({ cell }) => {
        const priority = employes.role.enumValues.find(
          (priority) => priority === cell.getValue<Employes["role"]>(),
        );

        if (!priority) return null;

        const Icon =  getRoleIcon(priority);

        return (
          <Badge variant="outline" className="py-1 [&>svg]:size-3.5">
            <Icon />
            <span className="capitalize">{priority}</span>
          </Badge>
        );
      },
      meta: {
        label: "Role",
        variant: "multiSelect",
        options: employes.role.enumValues.map((priority) => ({
          label: priority.charAt(0).toUpperCase() + priority.slice(1),
          value: priority,
          count: roleCounts[priority],
          icon:  getRoleIcon(priority),
        })),
        icon: Settings,
      },
      enableColumnFilter: true,
    },
    {
      id: "gender",
      accessorKey: "gender",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Gender" />
      ),
      cell: ({ cell }) => {
        const priority = employes.gender.enumValues.find(
          (priority) => priority === cell.getValue<Employes["gender"]>(),
        );

        if (!priority) return null;

        const Icon =  getGenderIcon(priority);

        return (
          <Badge variant="outline" className="py-1 [&>svg]:size-3.5">
            <Icon />
            <span className="capitalize">{priority}</span>
          </Badge>
        );
      },
      meta: {
        label: "Gender",
        variant: "multiSelect",
        options: employes.gender.enumValues.map((priority) => ({
          label: priority.charAt(0).toUpperCase() + priority.slice(1),
          value: priority,
          count: genderCounts[priority],
          icon:  getGenderIcon(priority),
        })),
        icon: VenusAndMars,
      },
      enableColumnFilter: true,
    },
  

    {
      id: "createdAt",
      accessorKey: "createdAt",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Created At" />
      ),
      cell: ({ cell }) => formatDate(cell.getValue<Date>()),
      meta: {
        label: "Created At",
        variant: "dateRange",
        icon: CalendarIcon,
      },
      enableColumnFilter: true,
    },
    {
      id: "actions",
      cell: function Cell({ row }) {
        const [isUpdatePending, startUpdateTransition] = React.useTransition();

        return (
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                aria-label="Open menu"
                variant="ghost"
                className="flex size-8 p-0 data-[state=open]:bg-muted"
              >
                <Ellipsis className="size-4" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem
                onSelect={() => setRowAction({ row, variant: "update" })}
              >
                Edit
              </DropdownMenuItem>
                 <DropdownMenuSub>
                <DropdownMenuSubTrigger>Status</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuRadioGroup
                    value={row.original.status}
                    onValueChange={(value) => {
                      startUpdateTransition(() => {
                        toast.promise(
                          updateEmploye({
                            id: row.original.id,
                            status: value as Employes["status"],
                            name:  row.original.name || undefined as any,
                            role: row.original.role,
                            birth: row.original.birth ? new Date(row.original.birth) : undefined,
                            phone: row.original.phone || undefined,
                            nik:  row.original.nik ? row.original.nik : undefined as any,
                            address: row.original.address || undefined,
                            email:  row.original.email || undefined,
                            gender: row.original.gender
                          }),
                          {
                            loading: "Updating...",
                            success: "Status updated",
                            error: (err) => getErrorMessage(err),
                          },
                        );
                      });
                    }}
                  >
                    {employes.status.enumValues.map((label) => (
                      <DropdownMenuRadioItem
                        key={label}
                        value={label}
                        className="capitalize"
                        disabled={isUpdatePending}
                      >
                        {label}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => setRowAction({ row, variant: "delete" })}
              >
                Delete
                <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
      size: 40,
    },
  ];
}
