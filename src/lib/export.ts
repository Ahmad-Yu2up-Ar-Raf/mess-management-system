// Modifikasi file export.ts - tambahkan function baru ini

import type { Table } from "@tanstack/react-table";

// Function yang sudah ada tetap ada
export function exportTableToCSV<TData>(
  table: Table<TData>,
  opts: {
    filename?: string;
    excludeColumns?: (keyof TData | "select" | "actions" | string)[];
    onlySelected?: boolean;
  } = {},
): void {
  const {
    filename = "table",
    excludeColumns = [],
    onlySelected = false,
  } = opts;

  const headers = table
    .getAllLeafColumns()
    .map((column) => column.id)
    .filter((id) => !excludeColumns.includes(id));

  const csvContent = [
    headers.join(","),
    ...(onlySelected
      ? table.getFilteredSelectedRowModel().rows
      : table.getRowModel().rows
    ).map((row) =>
      headers
        .map((header) => {
          const cellValue = row.getValue(header);
          return typeof cellValue === "string"
            ? `"${cellValue.replace(/"/g, '""')}"`
            : cellValue;
        })
        .join(","),
    ),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Function baru untuk export data dari server - FIXED VERSION
export function exportDataToExcel<TData extends Record<string, any>>(
  data: TData[] | TData,
  filename: string = "export"
): void {
  if (!data) {
    console.warn("No data to export");
    return;
  }

  // Handle single object - convert to array format
  let dataArray: TData[];
  if (Array.isArray(data)) {
    if (data.length === 0) {
      console.warn("No data to export");
      return;
    }
    dataArray = data;
  } else {
    // Convert single object to array with one item
    dataArray = [data];
  }

  // Ambil headers dari object pertama
  const headers = Object.keys(dataArray[0]);
  
  // Buat CSV content
  const csvContent = [
    // Header row
    headers.join(","),
    // Data rows
    ...dataArray.map((row) =>
      headers
        .map((header) => {
          const cellValue = row[header];
          // Handle null/undefined values
          if (cellValue === null || cellValue === undefined) {
            return '';
          }
          // Handle string values yang mengandung comma
          if (typeof cellValue === "string") {
            return `"${cellValue.replace(/"/g, '""')}"`;
          }
          return cellValue;
        })
        .join(",")
    ),
  ].join("\n");

  // Buat blob dengan BOM untuk Excel compatibility
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { 
    type: "text/csv;charset=utf-8;" 
  });

  // Download file
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Cleanup
  URL.revokeObjectURL(url);
}

// Alternative: Specialized function for report data export
export function exportReportDataToExcel(
  data: {
    employeeCount: number;
    messCount: number;
    roomCount: number;
    totalCount: number;
  },
  filename: string = "report-summary"
): void {
  if (!data) {
    console.warn("No report data to export");
    return;
  }

  // Transform data to more readable format for Excel
  const reportData = [
    { Category: "Employees", Count: data.employeeCount },
    { Category: "Mess", Count: data.messCount },
    { Category: "Rooms", Count: data.roomCount },
    { Category: "Total", Count: data.totalCount },
  ];

  // Headers
  const headers = ["Category", "Count"];
  
  // Create CSV content
  const csvContent = [
    // Header row
    headers.join(","),
    // Data rows
    ...reportData.map((row) =>
      headers
        .map((header) => {
          const cellValue = row[header as keyof typeof row];
          if (typeof cellValue === "string") {
            return `"${cellValue.replace(/"/g, '""')}"`;
          }
          return cellValue;
        })
        .join(",")
    ),
  ].join("\n");

  // Create blob with BOM for Excel compatibility
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { 
    type: "text/csv;charset=utf-8;" 
  });

  // Download file
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Cleanup
  URL.revokeObjectURL(url);
}