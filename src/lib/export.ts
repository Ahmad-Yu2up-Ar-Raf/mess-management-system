// Enhanced Excel Export using ExcelJS - Best Practice
import type { Table } from "@tanstack/react-table";
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { exportDataReportAction } from "./action/mess-actions";

// Export options interface
export interface ExcelExportOptions {
  title?: string;
  subtitle?: string;
  sheetName?: string;
  headerStyle?: {
    backgroundColor?: string;
    fontColor?: string;
  };
  showLogo?: boolean;
  showDate?: boolean;
}

// Function yang sudah ada tetap ada (CSV Export)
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

// Enhanced Excel Export using ExcelJS with Beautiful Styling
export async function exportDataToExcel<TData extends Record<string, any>>(
  data: TData[] | TData,
  filename: string = "export",
  options: ExcelExportOptions = {}
): Promise<void> {
  if (!data) {
    console.warn("No data to export");
    return;
  }

  const {
    title = "Data Export",
    subtitle,
    sheetName = "Data",
    headerStyle = {
      backgroundColor: "4472C4",
      fontColor: "FFFFFF"
    },
    showDate = true
  } = options;

  // Handle single object
  let dataArray: TData[];
  if (Array.isArray(data)) {
    if (data.length === 0) {
      console.warn("No data to export");
      return;
    }
    dataArray = data;
  } else {
    dataArray = [data];
  }

  // Create workbook and worksheet
  const workbook = new ExcelJS.Workbook();
  
  // Set workbook properties
  workbook.creator = 'System Export';
  workbook.lastModifiedBy = 'System Export';
  workbook.created = new Date();
  workbook.modified = new Date();

  const worksheet = workbook.addWorksheet(sheetName, {
    pageSetup: {
      paperSize: 9, // A4
      orientation: 'portrait',
      margins: {
        left: 0.7,
        right: 0.7,
        top: 0.75,
        bottom: 0.75,
        header: 0.3,
        footer: 0.3
      }
    }
  });

  const headers = Object.keys(dataArray[0]);
  let currentRow = 1;

  // Add Title
  const titleCell = worksheet.getCell(`A${currentRow}`);
  titleCell.value = title;
  titleCell.font = {
    name: 'Calibri',
    size: 18,
    bold: true,
    color: { argb: '1F4E79' }
  };
  titleCell.alignment = { 
    horizontal: 'center', 
    vertical: 'middle' 
  };
  titleCell.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'E7F3FF' }
  };
  titleCell.border = {
    top: { style: 'thick', color: { argb: '1F4E79' } },
    left: { style: 'thick', color: { argb: '1F4E79' } },
    bottom: { style: 'thick', color: { argb: '1F4E79' } },
    right: { style: 'thick', color: { argb: '1F4E79' } }
  };

  // Merge title cells
  worksheet.mergeCells(`A${currentRow}:${getColumnLetter(headers.length)}${currentRow}`);
  worksheet.getRow(currentRow).height = 40;
  currentRow++;

  // Add Subtitle (if provided or show date)
  const subtitleText = subtitle || (showDate ? `Exported on ${new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric', 
    month: 'long',
    day: 'numeric'
  })} at ${new Date().toLocaleTimeString('id-ID')}` : '');
  
  if (subtitleText) {
    const subtitleCell = worksheet.getCell(`A${currentRow}`);
    subtitleCell.value = subtitleText;
    subtitleCell.font = {
      name: 'Calibri',
      size: 11,
      italic: true,
      color: { argb: '666666' }
    };
    subtitleCell.alignment = { 
      horizontal: 'center', 
      vertical: 'middle' 
    };
    subtitleCell.border = {
      left: { style: 'thin', color: { argb: 'CCCCCC' } },
      right: { style: 'thin', color: { argb: 'CCCCCC' } },
      bottom: { style: 'thin', color: { argb: 'CCCCCC' } }
    };
    
    // Merge subtitle cells
    worksheet.mergeCells(`A${currentRow}:${getColumnLetter(headers.length)}${currentRow}`);
    worksheet.getRow(currentRow).height = 25;
    currentRow++;
  }

  // Add empty row
  worksheet.getRow(currentRow).height = 15;
  currentRow++;

  // Add Headers
  const headerRow = worksheet.getRow(currentRow);
  headerRow.height = 35;
  
  headers.forEach((header, index) => {
    const cell = headerRow.getCell(index + 1);
    cell.value = formatHeaderName(header);
    
    // Header styling
    cell.font = {
      name: 'Calibri',
      size: 12,
      bold: true,
      color: { argb: headerStyle.fontColor }
    };
    
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: headerStyle.backgroundColor }
    };
    
    cell.alignment = {
      horizontal: 'center',
      vertical: 'middle',
      wrapText: true
    };
    
    cell.border = {
      top: { style: 'medium', color: { argb: '000000' } },
      left: { style: 'medium', color: { argb: '000000' } },
      bottom: { style: 'medium', color: { argb: '000000' } },
      right: { style: 'medium', color: { argb: '000000' } }
    };
  });
  
  currentRow++;

  // Add Data Rows
  dataArray.forEach((rowData, rowIndex) => {
    const row = worksheet.getRow(currentRow);
    row.height = 25;
    
    headers.forEach((header, colIndex) => {
      const cell = row.getCell(colIndex + 1);
      cell.value = formatCellValue(rowData[header]);
      
      // Alternate row coloring
      const isEvenRow = rowIndex % 2 === 0;
      const backgroundColor = isEvenRow ? 'F8F9FA' : 'FFFFFF';
      
      // Data cell styling
      cell.font = {
        name: 'Calibri',
        size: 11,
        color: { argb: '000000' }
      };
      
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: backgroundColor }
      };
      
      cell.alignment = {
        horizontal: 'left',
        vertical: 'middle',
        indent: 1
      };
      
      cell.border = {
        top: { style: 'medium', color: { argb: '000000' } },
        left: { style: 'medium', color: { argb: '000000' } },
        bottom: { style: 'medium', color: { argb: '000000' } },
        right: { style: 'medium', color: { argb: '000000' } }
      };
    });
    
    currentRow++;
  });

  // Auto-size columns
  headers.forEach((header, index) => {
    const column = worksheet.getColumn(index + 1);
    const headerLength = formatHeaderName(header).length;
    const maxDataLength = Math.max(
      ...dataArray.map(row => {
        const cellValue = formatCellValue(row[header]);
        return cellValue ? cellValue.toString().length : 0;
      })
    );
    
    column.width = Math.min(Math.max(headerLength + 2, maxDataLength + 2, 12), 50);
  });

  // Generate file and download
  try {
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    });
    saveAs(blob, `${filename}.xlsx`);
  } catch (error) {
    console.error('Error generating Excel file:', error);
    throw new Error('Failed to generate Excel file');
  }
}

// Specialized Export Functions
export async function exportEmployeeDataToExcel(
  data: any[],
  options: Partial<ExcelExportOptions> = {}
): Promise<void> {
  return exportDataToExcel(
    data,
    `employee-data-${new Date().toISOString().split('T')[0]}`,
    {
      title: "📊 DATA KARYAWAN",
      subtitle: `Total: ${data.length} karyawan`,
      sheetName: "Data Karyawan",
      headerStyle: {
        backgroundColor: "2E7D32", // Green
        fontColor: "FFFFFF"
      },
      showDate: true,
      ...options
    }
  );
}

export async function exportMessDataToExcel(
  data: any[],
  options: Partial<ExcelExportOptions> = {}
): Promise<void> {
  return exportDataToExcel(
    data,
    `mess-data-${new Date().toISOString().split('T')[0]}`,
    {
      title: "🏠 DATA MESS",
      subtitle: `Total: ${data.length} mess`,
      sheetName: "Data Mess", 
      headerStyle: {
        backgroundColor: "D32F2F", // Red
        fontColor: "FFFFFF"
      },
      showDate: true,
      ...options
    }
  );
}

export async function exportRoomsDataToExcel(
  data: Record<string, any>[],
  options: Partial<ExcelExportOptions> = {}
): Promise<void> {
  return exportDataToExcel(
    data,
    `rooms-data-${new Date().toISOString().split('T')[0]}`,
    {
      title: "🏢 DATA RUANGAN",
      subtitle: `Total: ${data.length} ruangan`,
      sheetName: "Data Ruangan",
      headerStyle: {
        backgroundColor: "7B1FA2", // Purple
        fontColor: "FFFFFF"
      },
      showDate: true,
      ...options
    }
  );
}

type dataType =  {
    success: boolean;
    error: string | null;
    data?: undefined;
} | {
    success: boolean;
    data: {
        "Total Mess": number;
        "Total Ruangan": number;
        "Total Karyawan": number;
        "Total Mess Full": number;
        "Employee Status": Record<StatusType, number>;
        "Mess Status": Record<StatusType, number>;
        "Rooms Status": Record<StatusType, number>;
        "Gender Employee": {
            male: number;
            female: number;
        };
        "Rooms Type": {
            male: number;
            female: number;
            mixture: number;
        };
        "Mess Type": {
            male: number;
            female: number;
            mixture: number;
        };
             "Mess Status Capacity": {
    full: number;
         available: number
        };
        "Rooms Status Capacity": {
      full: number;
         available: number
        };
    } | {
        "Total Mess": number;
        "Total Ruangan": number;
        "Total Karyawan": number;
        "Employee Status": {
            active: number;
            "not-active": number;
        };
        "Mess Status": {
            active: number;
            "not-active": number;
        };
        "Rooms Status": {
            active: number;
            "not-active": number;
        };
         "Gender Employee": {
            male: number;
            female: number;
        };
        "Rooms Type": {
            male: number;
            female: number;
            mixture: number;
        };
        "Mess Type": {
            male: number;
            female: number;
            mixture: number;
        };
          "Mess Status Capacity": {
    full: number;
         available: number
        };
        "Rooms Status Capacity": {
      full: number;
         available: number
        };
    };
    error?: undefined;
}

 type StatusType = "active" | "not-active";
export async function exportReportDataToExcel(
  datas: dataType,
  
     
  filename: string = "report-summary"
): Promise<void> {
  if (!datas.data) {
    console.warn("No report data to export");
    return;
  }


const data = datas.data


const employeeCount = data["Total Karyawan"]
const roomsCount = data["Total Ruangan"]
const messCount = data["Total Mess"]
// const totalCount = employeeCount + roomsCount + messCount

  const reportData = [
    { 
      kategori: "Karyawan", 
      jumlah: employeeCount,
      'Status Active':  data["Employee Status"]["active"],
      'Status Not-Active': data["Employee Status"]["not-active"],
      "Gender/Type Female": data["Gender Employee"]["female"],
      "Gender/Type Male": data["Gender Employee"]["male"],
      "Type Mixture": 'N/A',
      "Status Full": 'N/A',
      "Status Available": 'N/A'
    },
    { 
      kategori: "Mess", 
      jumlah: messCount,
   'Status Active':  data["Mess Status"]["active"],
      'Status Not-Active': data["Mess Status"]["not-active"],
        "Gender/Type Female": data["Rooms Type"]["female"],
              "Gender/Type Male": data["Rooms Type"]["male"],
               "Type Mixture": data["Rooms Type"]["mixture"],
              "Status Full": data["Mess Status Capacity"]["full"],
                    "Status Available":  data["Mess Status Capacity"]["available"]
    },
    { 
      kategori: "Ruangan", 
      jumlah: roomsCount,
      'Status Active':  data["Rooms Status"]["active"],
      'Status Not-Active': data["Rooms Status"]["not-active"],
          "Gender/Type Female": data["Mess Type"]["female"],
              "Gender/Type Male": data["Mess Type"]["male"],
                  "Type Mixture": data["Mess Type"]["mixture"],
                   "Status Full": data["Rooms Status Capacity"]["full"],
                      "Status Available":  data["Rooms Status Capacity"]["available"]
    },



  ];

  return exportDataToExcel(
    reportData,
    filename,
    {
      title: "📈 LAPORAN SUMMARY DATA",
      subtitle: `Here the report data count`,
      sheetName: "Summary Report",
      headerStyle: {
        backgroundColor: "FF6D00", // Orange
        fontColor: "FFFFFF"
      },
      showDate: true
    }
  );
}

// Helper Functions
function formatHeaderName(header: string): string {
  return header
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, str => str.toUpperCase())
    .replace(/_/g, ' ')
    .trim();
}

function formatCellValue(value: any): any {
  if (value === null || value === undefined) {
    return '';
  }
  
  if (value instanceof Date) {
    return value.toLocaleDateString('id-ID');
  }
  
  if (typeof value === 'boolean') {
    return value ? 'Ya' : 'Tidak';
  }
  
  // Handle numbers
  if (typeof value === 'number') {
    return value;
  }
  
  return value;
}

function getColumnLetter(columnNumber: number): string {
  let columnName = '';
  while (columnNumber > 0) {
    const modulo = (columnNumber - 1) % 26;
    columnName = String.fromCharCode(65 + modulo) + columnName;
    columnNumber = Math.floor((columnNumber - 1) / 26);
  }
  return columnName;
}

// Backward compatibility - Simple CSV export (existing function)
export function exportDataToCSV<TData extends Record<string, any>>(
  data: TData[] | TData,
  filename: string = "export"
): void {
  if (!data) {
    console.warn("No data to export");
    return;
  }

  let dataArray: TData[];
  if (Array.isArray(data)) {
    if (data.length === 0) {
      console.warn("No data to export");
      return;
    }
    dataArray = data;
  } else {
    dataArray = [data];
  }

  const headers = Object.keys(dataArray[0]);
  
  const csvContent = [
    headers.join(","),
    ...dataArray.map((row) =>
      headers
        .map((header) => {
          const cellValue = row[header];
          if (cellValue === null || cellValue === undefined) {
            return '';
          }
          if (typeof cellValue === "string") {
            return `"${cellValue.replace(/"/g, '""')}"`;
          }
          return cellValue;
        })
        .join(",")
    ),
  ].join("\n");

  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { 
    type: "text/csv;charset=utf-8;" 
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}