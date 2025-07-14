import { type Employes} from "@/db/schema";

import {
  BriefcaseBusiness,
  Car,
  CheckCircle2,
  CircleIcon,
  CircleX,
  Hammer,
  HandCoins,
  HardHat,
  Mars,
  Settings,
  TrafficCone,
  Venus,
  Wrench,
} from "lucide-react";



export function getStatusIcon(status: Employes["status"]) {
  const statusIcons = {
    active: CheckCircle2,
    "not-active": CircleX,
  
  };

  return statusIcons[status!] || CircleIcon;
}


export function getGenderIcon(gender: Employes["gender"]) {
  const genderIcons = {
    male: Mars,
    female: Venus,

  };

  return genderIcons[gender!] || CircleIcon;
}

export function getRoleIcon(role: Employes["role"]) {
  const roleIcons = {
    supervisor: HardHat,
    operator: Settings,
    engineer: Hammer,
    mechanic: Wrench,
    technician: TrafficCone,
    driver: Car,
    "HR/HRD":  HandCoins  ,
    other: BriefcaseBusiness
  };

  return roleIcons[role!] || CircleIcon;
}
