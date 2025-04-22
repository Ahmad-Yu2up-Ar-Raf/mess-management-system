import {
  CheckCircle2,
  XCircle,
  Users,
  UserSquare2,
  HardHat,
  Wrench,
  Settings,
  Car,
  Venus,
  Mars,
  Hotel
} from "lucide-react"

export interface DataOption {
  value: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

// Your existing option arrays
export const statuses: DataOption[] = [
  {
    value: "active",
    label: "Active",
    icon: CheckCircle2
  },
  {
    value: "inactive",
    label: "Inactive",
    icon: XCircle
  }
]

export const genders: DataOption[] = [
  {
    value: "male",
    label: "Male",
    icon: Venus
  },
  {
    value: "female",
    label: "Female",
    icon: Mars
  }
]

export const roles: DataOption[] = [
  {
    value: "supervisor",
    label: "Supervisor",
    icon: HardHat
  },
  {
    value: "operator",
    label: "Operator",
    icon: Settings
  },
  {
    value: "engineer",
    label: "Engineer",
    icon: Settings
  },
  {
    value: "mechanic",
    label: "Mechanic",
    icon: Wrench
  },
  {
    value: "technician",
    label: "Technician",
    icon: Settings
  },
  {
    value: "driver",
    label: "Driver",
    icon: Car
  }
]

export const statusOptions: DataOption[] = [
  {
    value: "aktif",
    label: "Aktif",
    icon: CheckCircle2,
  },
  {
    value: "nonaktif",
    label: "Non-Aktif",
    icon: XCircle,
  }
]

export const jenisOptions: DataOption[] = [
  {
    value: "pria",
    label: "Pria",
    icon: Mars,
  },
  {
    value: "wanita",
    label: "Wanita",
    icon: Venus,
  },
  {
    value: "campuran",
    label: "Campuran",
    icon: Users,
  }
]

// Collection of all option sets for easy access
export const optionSets = {
  statuses,
  genders,
  roles,
  statusOptions,
  jenisOptions
}

// Helper function to get an option by value from any option set
export function getOptionByValue(optionSet: DataOption[], value: string): DataOption | undefined {
  return optionSet.find(option => option.value === value);
}

// Helper function to find the right option set based on name
export function getOptionSet(setName: string): DataOption[] {
  return optionSets[setName as keyof typeof optionSets] || [];
}

