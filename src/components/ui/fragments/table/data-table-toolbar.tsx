import { Table } from "@tanstack/react-table"
import { X } from "lucide-react"
import { DataOption } from "@/config/data" 
import { Button } from "@/components/ui/fragments/button"
import { Input } from "@/components/ui/fragments/input"
import { DataTableViewOptions } from "./data-table-view-options"
import { DataTableFacetedFilter } from "./data-table-faceted-filter"
import React from "react"



export interface DataTableFilter {
  column: string
  title: string
  options: DataOption[]
}

interface DataTableToolbarProps<TData> {
  table: Table<TData>
  filters?: DataTableFilter[]
  searchableColumn?: string
  searchPlaceholder?: string
  addNewButton?: {
    href: string
    label: string
  }


}

export function DataTableToolbar<TData>({
  table,
  filters = [],
 
  searchableColumn,
  searchPlaceholder = "Search...",
  addNewButton,
}: DataTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0

  return (
    <div className="flex mb-5.5     items-start justify-between gap-4">
   
      <div className="flex flex-wrap flex-1 items-center gap-1 gap-y-2 md:gap-2">
        {searchableColumn && (
          <Input
            placeholder={searchPlaceholder}
            value={(table.getColumn(searchableColumn)?.getFilterValue() as string) ?? ""}
            onChange={(event) =>
              table.getColumn(searchableColumn)?.setFilterValue(event.target.value)
            }
            className="placeholder:text-sm    max-w-[17em]  h-8 w-full  md:w-[250px]"
          />
        )}
        {filters.map((filter) => {
          const column = table.getColumn(filter.column)
          if (!column) return null
          
          return (
            <DataTableFacetedFilter
              key={filter.column}
              column={column}
              title={filter.title}
              options={filter.options}
            />
          )
        })}
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => table.resetColumnFilters()}
            className="h-8 px-2 lg:px-3"
          >
            Reset
            <X className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
      <DataTableViewOptions table={table} addNewButton={addNewButton} />
    </div>
  )
}