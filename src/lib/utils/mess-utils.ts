import { type Mess} from "@/db/schema";

import {
 

  CircleIcon,


  Mars,

 
  UserRoundCheck,

 
  UserRoundXIcon,

 
  UsersRound,

  Venus,
  VenusAndMars,

} from "lucide-react";





export function getType(gender: Mess["type"]) {
  const genderIcons = {
    male: Mars,
    female: Venus,
   mixture: VenusAndMars
  };

  return genderIcons[gender!] || CircleIcon;
}

export function getStatusCapacity(role: Mess["statusCapacity"]) {
  const roleIcons = {
       available: UserRoundCheck,
    full: UserRoundXIcon,
  

  };

  return roleIcons[role!] || CircleIcon;
}
