// data-table-wrapper.tsx (modified)
"use client"

import { createColumns } from "./columns"
import { DataTable } from "./data-table"
import type { TableColumn } from "./columns"
import { getOptionSet, DataOption } from "@/config/data" // Import our option helpers
import { DataTableFilter } from "./data-table-toolbar" // Import the DataTableFilter type
import React from "react"

interface FilterOption {
  column: string
  title: string
  options: DataOption[] | string // Can be direct options or a string reference to optionSets
}

interface DataTableWrapperProps<TData> {
  data: TData[]

  columns: TableColumn[]
  toolbar?: {
    filters?: FilterOption[]
    searchableColumn?: string
    searchPlaceholder?: string
    addNewButton?: {
      href: string
      label: string
    }
  }
  options?: {
    showSelect?: boolean
    showActions?: boolean
  }
  pagination?: {
    pageSizeOptions?: number[]
    defaultPageSize?: number
  }
}

export function DataTableWrapper<TData>({
  data,

  columns: columnDefs,
  toolbar,

  options = { showSelect: true, showActions: true },
  pagination = {
    pageSizeOptions: [10, 20, 30, 40, 50],
    defaultPageSize: 10
  }
}: DataTableWrapperProps<TData>) {
  // Process columns to use option sets where specified
  const processedColumns = columnDefs.map(column => {
    // If optionSetName is provided, get options from centralized data
    if (column.optionSetName) {
      return {
        ...column,
        filterOptions: getOptionSet(column.optionSetName)
      };
    }
    return column;
  });
  
  // Convert FilterOption[] to DataTableFilter[]
  const processedFilters: DataTableFilter[] | undefined = toolbar?.filters?.map(filter => {
    const options = typeof filter.options === 'string' 
      ? getOptionSet(filter.options) 
      : filter.options;
      
    return {
      column: filter.column,
      title: filter.title,
      options: options
    };
  });
  
  // Create processed toolbar with correct types
  const processedToolbar = toolbar ? {
    ...toolbar,
    filters: processedFilters
  } : undefined;
  
  const columns = createColumns(processedColumns, options);
  
  const tableConfig = {
    data,
    columns,
    toolbar: processedToolbar,
    pagination
  };

  return <DataTable {...tableConfig} />;
}