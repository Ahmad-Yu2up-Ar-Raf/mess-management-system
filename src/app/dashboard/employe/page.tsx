import { DataTableWrapper } from "@/components/ui/fragments/table/data-table-wrapper"
import rawEmployeeData from "@/config/data/employee.json"
import { employeeSchema } from "@/config/schema"
import * as React from "react";
import { DataTableSkeleton } from "@/components/ui/fragments/table/data-table-skeleton"
import { MyForm, onSubmit, form}from "@/components/ui/core/dashboard/main/components/EmployeForm";

export default function EmployeePage() {
  // Process data on the server side
  const employeeData = rawEmployeeData.data.map(employee => employeeSchema.parse(employee))
  
  const tableConfig = {
    data: employeeData,
    columns: [
      {
        accessorKey: "name",
        header: "Name",
      },
      {
        accessorKey: "nik",
        header: "NIK",
      },
      {
        accessorKey: "email",
        header: "Email",
      },
      {
        accessorKey: "phone",
        header: "Phone",
      },
      {
        accessorKey: "gender",
        header: "Gender",
        optionSetName: "genders" // Use option set by name!
      },
      {
        accessorKey: "role",
        header: "Role",
        optionSetName: "roles" // Use option set by name!
      },
      {
        accessorKey: "status",
        header: "Status",
        optionSetName: "statuses" // Use option set by name!
      }
    ],
    toolbar: {
      filters: [
        {
          column: "role",
          title: "Role",
          options: "roles" // Reference to option set by name!
        },
        {
          column: "status",
          title: "Status",
          options: "statuses" // Reference to option set by name!
        },
        {
          column: "gender",
          title: "Gender",
          options: "genders" // Reference to option set by name!
        }
      ],
      searchableColumn: "name",
      searchPlaceholder: "Search name...",
      addNewButton: {
        href: "/dashboard/employe/form",
        label: "Add Employee"
      }
    }
  }

  return (
    <>
      <header className="flex items-center justify-between space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">Employes Mannagement</h2>
      </header>
      <main>
        <React.Suspense fallback={<DataTableSkeleton columnCount={7} filterCount={2} cellWidths={["10rem", "30rem", "10rem", "10rem", "6rem", "6rem", "6rem"]} shrinkZero />}>
          <DataTableWrapper {...tableConfig} />
        </React.Suspense>
      </main>
    </>
  )
}