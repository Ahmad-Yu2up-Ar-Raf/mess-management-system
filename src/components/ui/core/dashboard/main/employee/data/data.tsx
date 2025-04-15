import {
  CheckCircle2,
  XCircle,
  Mars,
  Venus,
  ClipboardCheck,
  Settings,
  Wrench,
  CarFront,
  Hammer,
  HardHat
} from "lucide-react"

export const statuses = [
  {
    value: "active",
    label: "Active",
    icon: CheckCircle2,
  },
  {
    value: "inactive",
    label: "Inactive",
    icon: XCircle,
  }
]

export const genders = [
  {
    value: "male",
    label: "Male",
    icon: Mars,
  },
  {
    value: "female",
    label: "Female",
    icon: Venus,
  }
]

export const roles = [
  {
    value: "supervisor",
    label: "Supervisor",
    icon: ClipboardCheck,
  },
  {
    value: "operator",
    label: "Operator",
    icon: Settings,
  },
  {
    value: "mechanic",
    label: "Mechanic",
    icon: Wrench,
  },
  {
    value: "driver",
    label: "Driver",
    icon: CarFront,
  },
  {
    value: "technician",
    label: "Technician",
    icon: Hammer,
  },
  {
    value: "engineer",
    label: "Engineer",
    icon: HardHat,
  }
]
