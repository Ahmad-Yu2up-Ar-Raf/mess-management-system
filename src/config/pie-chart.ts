import { ChartConfig } from "@/components/ui/fragments/chart";

export const chartConfig = {
  count: {
    label: "Employees",
  },
  supervisor: {
    label: "Supervisor",
    color: "var(--chart-1)",
  },
  operator: {
    label: "Operator", 
    color: "var(--chart-2)",
  },
  engineer: {
    label: "Engineer",
    color: "var(--chart-3)",
  },
  mechanic: {
    label: "Mechanic",
    color: "var(--chart-4)",
  },
  full: {
    label: "Full",
    color: "var(--chart-3)",
  },
  available: {
    label: "Available",
    color: "var(--chart-4)",
  },
  technician: {
    label: "Technician",
    color: "var(--chart-5)",
  },
  male: {
    label: "Male",
    color: "var(--chart-3)",
  },
  female: {
    label: "Female",
    color: "var(--chart-4)",
  },
  mixture: {
    label: "Mixture",
    color: "var(--chart-5)",
  },
  driver: {
    label: "Driver",
    color: "var(--primary)",
  },
  other: {
    label: "Other",
    color: "var(--primary)",
  },
  HRD: {
    label: "HRD",
    color: "var(--chart-5)",
  },
  active: {
    label: "Active",
    color: "var(--chart-5)",
  },
  "not-active": {
    label: "Not-Active",
       color: "var(--chart-4)",
  },
} satisfies ChartConfig
