"use client";

import { type Mess, mess} from "@/db/schema";
import type { DataTableRowAction } from "@/types/data-table";
import type { ColumnDef } from "@tanstack/react-table";
import {
 
  CalendarIcon,
  CheckCircle2,

  DoorOpen,

  Ellipsis,

  Phone,
  Settings,
  Text,
  Users2Icon,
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


import {  getStatusIcon } from "@/lib/utils/employee-utils";
import { getType, getStatusCapacity } from "@/lib/utils/mess-utils";

import { exportDataAction, updateMess } from "@/lib/action/mess-actions";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { exportDataToExcel } from "@/lib/export";

interface GetTasksTableColumnsProps {
  statusCounts: Record<Mess["status"] , number>;
  typeCounts: Record<Mess["type"], number>;
  capacityCounts: Record<Mess["statusCapacity"], number>;

  setRowAction: React.Dispatch<
    React.SetStateAction<DataTableRowAction<Mess> | null>
  >;
}


interface type extends Mess {

   roomCount: number
      employeeCount: number
}

export function getTasksTableColumns({
  statusCounts,
  typeCounts,
   capacityCounts,
 
  setRowAction,
}: GetTasksTableColumnsProps): ColumnDef<type>[] {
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
            className="translate-y-0.5  mx-3   mr-4"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(value) => row.toggleSelected(!!value)}
            aria-label="Select row"
            className="translate-y-0.5  mx-3   mr-4"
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
        <DataTableColumnHeader column={column} title="Name" />
      ),
         cell: ({ row }) =>    (
<div className="35 ">

      <Link href={`/dashboard/mess/${row.original.id}`}>
        
        <span className=" underline-offset-4  hover:underline">{row.getValue("name")}</span>
        </Link>
</div>
      ),
    meta: {
        label: "Name",
        placeholder: "Search name...",
        variant: "text",
        icon: Text,
      },
      enableColumnFilter: true,
 
    },
{
  id: "capacityRoom",
  accessorKey: "capacityRoom", // Ubah dari "Capacity_Room" ke "capacityRoom"
  header: ({ column }) => (
    <DataTableColumnHeader column={column} title="Rooms Max" />
  ),
  cell: ({ row }) => <div className="20 font-mono!">{row.getValue("capacityRoom")}</div>,
  meta: {
    label: "Rooms Max",
    variant: "number",
    icon: Text,
  },
  enableSorting: false,
  enableHiding: true,
},
{
  id: "capacityEmploye",
  accessorKey: "capacityEmploye", // Ubah dari "Capacity_Room" ke "capacityRoom"
  header: ({ column }) => (
    <DataTableColumnHeader column={column} title="Employe Max" />
  ),
  cell: ({ row }) => <div  className={cn("25 ", !row.getValue("capacityEmploye") ? 'text-muted-foreground ' : 'font-mono!' )}>{row.getValue("capacityEmploye") ? row.getValue("capacityEmploye") : 'N/A'}</div>,
  meta: {
    label: "Employe Max",
    variant: "number",
    icon: Text,
  },
  enableSorting: false,
  enableHiding: true,
},

   
 {
      id: "roomCount",
      accessorKey: "roomCount",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Total Rooms" />
      ),
      cell: ({ row }) => {
        const  roomCount = row.original.roomCount;
        
        if (!roomCount) {
          return (
          <Badge variant="outline" className="py-1 [&>svg]:size-3.5">
            <DoorOpen />
                <Link href={`mess/${row.id}/rooms`}>
            <span className="capitalize font-mono! underline-offset-4  hover:underline">0</span>
                </Link>
          </Badge>
          );
        }
        
        return (
       <Badge variant="outline" className="py-1 [&>svg]:size-3.5">
            <DoorOpen />
            <Link href={`mess/${row.id}/rooms`}>
            <span className="capitalize font-mono! underline-offset-4  hover:underline">{roomCount  > 30  || roomCount == 30 ? '30+' : roomCount  }</span>
            </Link>
          </Badge>
        );
      },
      meta: {
        label: "Total Rooms",
        variant: "number",
        icon: DoorOpen,
      },
      enableSorting: false,
      enableHiding: true,
    },
     {
      id: "employeeCount",
      accessorKey: "employeeCount",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Total Employe" />
      ),
      cell: ({ row }) => {
        const  employeeCount = row.original.employeeCount;
        
        if (!employeeCount) {
          return (
          <Badge variant="outline" className="py-1 [&>svg]:size-3.5 ">
            <Users2Icon />
               <Link href={`mess/${row.id}/employe`}>
            <span className="capitalize font-mono! underline-offset-4  hover:underline">0</span>
               </Link>
          </Badge>
          );
        }
        
        return (
            

       <Badge variant="outline" className="py-1 [&>svg]:size-3.5">
            <Users2Icon />
            <Link href={`mess/${row.id}/employe`}>
            <span className="capitalize font-mono! underline-offset-4  hover:underline">{employeeCount  > 30  || employeeCount == 30 ? '30+' : employeeCount  }</span>
            </Link>
          </Badge>
           
        );
      },
      meta: {
        label: "Total Employe",
        variant: "number",
        icon: Users2Icon,
      },
      enableSorting: false,
      enableHiding: true,
    },
    {
      id: "status",
      accessorKey: "status",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Status"  />
      ),
      cell: ({ cell }) => {
        const status = mess.status.enumValues.find(
          (status) => status === (cell.getValue<Mess["status"]>() ?? ""),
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
        options: mess.status.enumValues.map((status) => ({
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
      id: "type",
      accessorKey: "type",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Type" />
      ),
      cell: ({ cell }) => {
        const priority = mess.type.enumValues.find(
          (priority) => priority === cell.getValue<Mess["type"]>(),
        );

        if (!priority) return null;

        const Icon =  getType(priority);

        return (
          <Badge variant="outline" className="py-1 [&>svg]:size-3.5">
            <Icon />
            <span className="capitalize">{priority}</span>
          </Badge>
        );
      },
      meta: {
        label: "Type",
        variant: "multiSelect",
        options: mess.type.enumValues.map((priority) => ({
          label: priority.charAt(0).toUpperCase() + priority.slice(1),
          value: priority,
          count: typeCounts[priority],
          icon:  getType(priority),
        })),
        icon: Settings,
      },
      enableColumnFilter: true,
    },
    {
      id: "statusCapacity",
      accessorKey: "statusCapacity",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Capacity Status " />
      ),
      cell: ({ cell }) => {
        const priority = mess.statusCapacity.enumValues.find(
          (priority) => priority === cell.getValue<Mess["statusCapacity"]>(),
        );

        if (!priority) return null;

        const Icon =  getStatusCapacity(priority);

        return (
          <Badge variant="outline" className="py-1 [&>svg]:size-3.5">
            <Icon />
            <span className="capitalize">{priority}</span>
          </Badge>
        );
      },
      meta: {
        label: "Capacity",
        variant: "multiSelect",
        options: mess.statusCapacity.enumValues.map((priority) => ({
          label: priority.charAt(0).toUpperCase() + priority.slice(1),
          value: priority,
          count: capacityCounts[priority],
          icon:  getStatusCapacity(priority),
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
 const [isExporting, setIsExporting] = React.useState(false);

  const handleExportmess = async () => {
    try {
      setIsExporting(true);
      
      // Show loading toast
      toast.loading("Exporting mess data...", {
        id: "export-loading"
      });

      // Fetch data from server
      const result = await exportDataAction({ messId: row.original.id});
      
      if (!result.success) {
        toast.error(result.error || "Failed to export data", {
          id: "export-loading"
        });
        return;
      }

      if (!result.data || result.data.length === 0) {
        toast.warning("No mess data to export", {
          id: "export-loading"
        });
        return;
      }

      // Export menggunakan function baru
      exportDataToExcel(
        result.data, 
        `mess-data-${new Date().toISOString().split('T')[0]}`
      );

      // Success toast
      toast.success(`Successfully exported ${row.original.name} mess records`, {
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
              <DropdownMenuItem
                onSelect={() => handleExportmess()}
              >
                Export
              </DropdownMenuItem>
                    <Link className="w-full " href={`/dashboard/mess/${row.original.id}`}>
                 <DropdownMenuItem
                       className=" cursor-pointer"
                            >
                              
                      view 
                     
                            
                            </DropdownMenuItem>
                                     </Link>
                 <DropdownMenuSub>
                <DropdownMenuSubTrigger>Status</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuRadioGroup
                    value={`${row.original.status}`}
                    onValueChange={(value) => {
                      startUpdateTransition(() => {
                        toast.promise(
                          updateMess({
                            id: row.original.id,
                            status: value as Mess["status"],

                            name: row.original.name,
                            capacityRoom: row.original?.capacityRoom!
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
                    {mess.status.enumValues.map((label) => (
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
