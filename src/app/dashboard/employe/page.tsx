import { promises as fs } from "fs"
import path from "path"
import { Metadata } from "next"

import { z } from "zod"

import { columns } from "@/components/ui/core/dashboard/main/employee/components/columns"
import { DataTable } from "@/components/ui/core/dashboard/main/employee/components/data-table"

import { employeeSchema } from "@/components/ui/core/dashboard/main/employee/data/schema"

export const metadata: Metadata = {
  title: "Tasks",
  description: "A task and issue tracker build using Tanstack Table.",
}

// Simulate a database read for tasks.
async function getTasks() {
  const data = await fs.readFile(
    path.join(process.cwd(), "src/components/ui/core/dashboard/main/employee/data/tasks.json")
  )

  const tasks = JSON.parse(data.toString())

  return z.array(employeeSchema).parse(tasks)
}

export default async function TaskPage() {
  const tasks = await getTasks()

  return (   <>
  <header className="flex items-center justify-between space-y-2">
    <h1 className="text-2xl font-bold tracking-tight">Employee</h1>
   
  </header> 
   <DataTable data={tasks} columns={columns} />
  </>  )

}