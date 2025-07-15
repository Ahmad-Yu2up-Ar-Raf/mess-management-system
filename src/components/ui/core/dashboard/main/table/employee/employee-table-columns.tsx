"use client";

import { type Employes, employes, Rooms} from "@/db/schema";
import type { DataTableRowAction } from "@/types/data-table";
import type { ColumnDef } from "@tanstack/react-table";
import {
 
  Building2,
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

import { exportEmployeeAction, updateEmploye } from "@/lib/action/employee-actions";
import { getGenderIcon, getRoleIcon, getStatusIcon } from "@/lib/utils/employee-utils";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { exportDataToExcel } from "@/lib/export";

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
  room: {
    id:number,
  name:  string
  }
  mess:  {
    id:number,
  name:  string
  }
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
      cell: ({ row }) =>    (
<div className="30 " >

    
        
        <span className=" hover:underline underline-offset-4  cursor-pointer "     onClick={() => setRowAction({ row, variant: "update" })}>{row.getValue("name")}</span>
      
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
      id: "nik",
      accessorKey: "nik",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Nik" />
      ),
      cell: ({ row }) => <div  className={cn("25 ", !row.getValue("nik") ? 'text-muted-foreground ' : 'font-mono!' )}>{row.getValue("nik") ? row.getValue("nik") : 'N/A'}</div>,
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
      cell: ({ row }) => <div className={cn("25  ", !row.getValue("phone") ? 'text-muted-foreground ' : 'font-mono!' )}>{row.getValue("phone") ? row.getValue("phone") : 'N/A'}</div>,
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
        <DataTableColumnHeader column={column} title="Room Location" />
      ),
      cell: ({ row }) => {
        const room = row.original.room;
        
        if (!room) {
          return (
            <div className="text-muted-foreground 32">
          N/A
            </div>
          );
        }
        
        return (
       <Badge variant="outline" className="py-1 [&>svg]:size-3.5">
            <DoorOpen />
           
              <Link href={`/dashboard/rooms/${room.id}`}>
               <span className="capitalize underline-offset-4 hover:underline">{room.name}</span>
            </Link>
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
      id: "mess",
      accessorKey: "mess",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Mess Location" />
      ),
      cell: ({ row }) => {
        const mess = row.original.mess;
        
        if (!mess) {
          return (
            <div className="text-muted-foreground 36">
            N\A
            </div>
          );
        }
        
        return (
          <div className=" 40 ">

       <Badge variant="outline" className="py-1 [&>svg]:size-3.5">
            <Building2 />
            <Link href={`/dashboard/mess/${mess.id}`}>
            <span className="capitalize  underline-offset-4 hover:underline">{mess.name}</span>
            </Link>
          </Badge>
          </div>
        );
      },
      meta: {
        label: "Mess",
        variant: "text",
        icon: Building2,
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
   const [isExporting, setIsExporting] = React.useState(false);
 
   const handleExportEmployee = async () => {
     try {
       setIsExporting(true);
       
       // Show loading toast
       toast.loading("Exporting employee data...", {
         id: "export-loading"
       });
 
       // Fetch data from server
       const result =  await exportEmployeeAction({ employeId: row.original.id })   ;
       
       if (!result.success) {
         toast.error(result.error || "Failed to export data", {
           id: "export-loading"
         });
         return;
       }
 
       if (!result.data || result.data.length === 0) {
         toast.warning("No employee data to export", {
           id: "export-loading"
         });
         return;
       }
 
       // Export menggunakan function baru
       exportDataToExcel(
         result.data, 
         `employee-data-${new Date().toISOString().split('T')[0]}`
       );
 
       // Success toast
       toast.success(`Successfully exported ${row.original.name} employee records`, {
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
                onSelect={() => handleExportEmployee()}
              >
                Export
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
                            name: row.original.name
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
