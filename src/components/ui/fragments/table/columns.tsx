import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/fragments/badge"
import { Checkbox } from "@/components/ui/fragments/checkbox"
import { DataTableColumnHeader } from "./data-table-column-header"
import { DataTableRowActions } from "./data-table-row-actions"
// We don't need to import all the icons again!

import { DataOption } from "@/config/data" // Import our helper functions

export interface TableColumn {
  accessorKey: string
  header: string
  enableSorting?: boolean
  enableHiding?: boolean
  showSelectCheckbox?: boolean
  cell?: (value: any) => React.ReactNode
  cellFormat?: string
  filterOptions?: DataOption[] // Use our DataOption type directly!
  optionSetName?: string // New property to reference a predefined option set
}

export function createColumns<TData>(
  columns: TableColumn[],
  options: {
    showSelect?: boolean
    showActions?: boolean
  } = {}
): ColumnDef<TData>[] {
  const { showSelect = true, showActions = true } = options

  // Initialize with select column if needed
  const tableColumns: ColumnDef<TData>[] = showSelect
    ? [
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
              className="translate-y-[2px]"
            />
          ),
          cell: ({ row }) => (
            <Checkbox
              checked={row.getIsSelected()}
              onCheckedChange={(value) => row.toggleSelected(!!value)}
              aria-label="Select row"
              className="translate-y-[2px]"
            />
          ),
          enableSorting: false,
          enableHiding: false,
        },
      ]
    : []

  // Add data columns
  columns.forEach((column) => {
    // Get the options whether directly provided or by name
    const columnOptions = column.filterOptions || [];
    
    tableColumns.push({
      accessorKey: column.accessorKey,
      header: ({ column: tableColumn }) => (
        <DataTableColumnHeader column={tableColumn} title={column.header} />
      ),
      cell: ({ row }) => {
        const value = row.getValue(column.accessorKey)
        
        // Handle cell formatter if provided
        if (column.cell) {
          return column.cell(value)
        }
        
        // Handle cellFormat for simple formatting
        if (column.cellFormat && value !== undefined && value !== null) {
          return `${value} ${column.cellFormat}`
        }

        // Check if this column has filter options (for badges)
        if (columnOptions.length > 0) {
          const option = columnOptions.find(opt => opt.value === value)
          if (option) {
            const IconComponent = option.icon;
            
            return (
              <div className="flex w-fit items-center">
                <Badge variant="outline" className="capitalize">
                  {IconComponent && (
                    <IconComponent className="mr-2 h-4 w-4" />
                  )}
                  {option.label}
                </Badge>
              </div>
            )
          }
        }

        // Default cell renderer
        return (
          <div className="flex space-x-2">
            <span className="max-w-[500px] truncate">
              {value?.toString()}
            </span>
          </div>
        )
      },
      enableSorting: column.enableSorting ?? true,
      enableHiding: column.enableHiding ?? true,
      filterFn: (row, columnId, filterValue) => {
        // If column has filter options, use the multi-select filter
        if (columnOptions.length > 0) {
          const value = row.getValue(columnId)
          return (filterValue as string[])?.includes(value as string)
        }
        
        // Otherwise use text filter for searchable columns
        const value = (row.getValue(columnId) as string | number)?.toString().toLowerCase()
        return value?.includes((filterValue as string)?.toLowerCase() ?? '')
      },
      meta: {
        label: column.header
      }
    })
  })

  // Add actions column if needed
  if (showActions) {
    tableColumns.push({
      id: "actions",
      cell: ({ row }) => <DataTableRowActions row={row} />,
      enableSorting: false,
      enableHiding: false,
    })
  }

  return tableColumns
}
