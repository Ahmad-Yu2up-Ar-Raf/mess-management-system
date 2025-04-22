
import type { Table } from "@tanstack/react-table";
import { Check, ChevronsUpDown, MoreVertical, Settings2 } from "lucide-react";

import Link from "next/link"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/fragments/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/fragments/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/fragments/popover";
import { cn } from "@/lib/utils";
import * as React from "react";

interface DataTableViewOptionsProps<TData> {
  table: Table<TData>;
  addNewButton?: {
    href: string;
    label: string;
  };
}

interface ColumnMetaData {
  label: string
}

export function DataTableViewOptions<TData>({
  table,
  addNewButton,
}: DataTableViewOptionsProps<TData>) {
  const columns = React.useMemo(
    () =>
      table
        .getAllColumns()
        .filter(
          (column) =>
            typeof column.accessorFn !== "undefined" && column.getCanHide(),
        ),
    [table],
  );

  return (
    <div className="flex  md:order-2 gap-1 lg:gap-2 items-center">
      {addNewButton && (
        <Button  asChild variant={"outline"} className="text-sm h-8 hidden lg:inline-flex">
          <Link href={addNewButton.href}>
            <Plus className="md:me-2" /> {addNewButton.label}
          </Link>
        </Button>
      )}
      <Popover>
        <PopoverTrigger asChild className="lg:hidden">
          <Button
            aria-label="Toggle columns"
            role="combobox"
            variant="outline"
            size="sm"
            className="ml-auto h-8 lg:hidden"
          >
            <MoreVertical />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-36 p-0  lg:hidden">
          {addNewButton && (
            <Button asChild variant={"ghost"} className="lg:hidden justify-start w-full inline-flex">
              <Link href={addNewButton.href}>
                <Plus className="md:me-2" /> Add New
              </Link>
            </Button>
          )}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                aria-label="Toggle columns"
                role="combobox"
                variant="ghost"
                size="sm"
                className="ml-auto w-full justify-start h-8 lg:flex"
              >
                <ChevronsUpDown className="mx-0.5 size-4" />
                <span>View</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-44 bg-primary p-0">
              <Command className="">
                <CommandInput placeholder="Search columns..." />
                <CommandList>
                  <CommandEmpty>No columns found.</CommandEmpty>
                  <CommandGroup>
                    {columns.map((column) => (
                      <CommandItem
                        key={column.id}
                        onSelect={() =>
                          column.toggleVisibility(!column.getIsVisible())
                        }
                      >
                        <span className="truncate">
                          {(column.columnDef.meta as ColumnMetaData)?.label ?? column.id}
                        </span>
                        <Check
                          className={cn(
                            "ml-auto size-4 shrink-0",
                            column.getIsVisible() ? "opacity-100" : "opacity-0",
                          )}
                        />
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </PopoverContent>
      </Popover>
      <Popover>
        <PopoverTrigger asChild className="hidden lg:inline-flex">
          <Button
            aria-label="Toggle columns"
            role="combobox"
            variant="outline"
            size="sm"
            className="ml-auto h-8 lg:flex"
          >
            <Settings2 className="" />
            <span className="ml-2">View</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-44 p-0 ">
          <Command className="">
            <CommandInput placeholder="Search columns..." />
            <CommandList>
              <CommandEmpty>No columns found.</CommandEmpty>
              <CommandGroup>
                {columns.map((column) => (
                  <CommandItem
                    key={column.id}
                    onSelect={() =>
                      column.toggleVisibility(!column.getIsVisible())
                    }
                  >
                    <span className="truncate">
                      {(column.columnDef.meta as ColumnMetaData)?.label ?? column.id}
                    </span>
                    <Check
                      className={cn(
                        "ml-auto size-4 shrink-0",
                        column.getIsVisible() ? "opacity-100" : "opacity-0",
                      )}
                    />
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}