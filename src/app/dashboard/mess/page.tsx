import { DataTableWrapper } from "@/components/ui/fragments/table/data-table-wrapper"
import * as React from "react";
import { DataTableSkeleton } from "@/components/ui/fragments/table/data-table-skeleton"
import rawMessData from "@/config/data/mess.json"
import { messSchema } from "@/config/schema"
// Import your option sets
import { statusOptions, jenisOptions } from "@/config/data"

export default function MessPage() {
  // Process data on the server side
  const messData = rawMessData.map(mess => messSchema.parse(mess))
  
  const tableConfig = {
    data: messData,
    columns: [
      {
        accessorKey: "nama_mess",
        header: "Nama Mess",
      },
      {
        accessorKey: "lokasi",
        header: "Lokasi",
      },
      {
        accessorKey: "kapasitas_total_penghuni",
        header: "Kapasitas",
        cellFormat: "orang"
      },
      {
        accessorKey: "total_room",
        header: "Total Kamar",
      },
      {
        accessorKey: "jenis",
        header: "Jenis",
        optionSetName: "jenisOptions" // Use option set by name!
      },
      {
        accessorKey: "status",
        header: "Status",
        optionSetName: "statusOptions" // Use option set by name!
      }
    ],
    toolbar: {
      filters: [
        {
          column: "jenis",
          title: "Jenis",
          options: "jenisOptions" // Reference to option set by name!
        },
        {
          column: "status",
          title: "Status",
          options: "statusOptions" // Reference to option set by name!
        }
      ],
      searchableColumn: "nama_mess",
      searchPlaceholder: "Search mess",
      addNewButton: {
        href: "/dashboard/mess/form",
        label: "Tambah Mess"
      }
    }
  }

  return (
    <>
      <header className="flex items-center justify-between space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">Mess Management</h2>
      </header>
      <main>
        <React.Suspense fallback={<DataTableSkeleton columnCount={7} filterCount={2} cellWidths={["10rem", "30rem", "10rem", "10rem", "6rem", "6rem", "6rem"]} shrinkZero />}>
          <DataTableWrapper {...tableConfig} />
        </React.Suspense>
      </main>
    </>
  )
}