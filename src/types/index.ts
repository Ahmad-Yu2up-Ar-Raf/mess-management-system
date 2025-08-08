import { Employes, Mess, Rooms } from "@/db/schema";
import { GetEmployeSchema } from "@/lib/validations/employee-validations";
import { GetDateRange, GetSearchAvailable } from "@/lib/validations/index";
import { GetMessSchema } from "@/lib/validations/mess-validations";
import { GetRoomsSchema } from "@/lib/validations/rooms-validations";
import { User } from "@supabase/supabase-js";
import type { SQL } from "drizzle-orm";
import { LucideIcon } from "lucide-react";

export type Prettify<T> = {
  [K in keyof T]: T[K];
} & {};

export type EmptyProps<T extends React.ElementType> = Omit<
  React.ComponentProps<T>,
  keyof React.ComponentProps<T>
>;

export interface SearchParams {
  [key: string]: string | string[] | undefined;
}

export interface QueryBuilderOpts {
  where?: SQL;
  orderBy?: SQL;
  distinct?: boolean;
  nullish?: boolean;
}


export interface DataCard { 
  title: string;
  description: string;
  value: number;
  icon: LucideIcon;
 label?: string;
}

export interface EmployeeWithRelations extends Employes {
  room: {
    id: number;
    name: string;
  } | null;
  mess: {
    id: number;
    name: string;
  } | null;
}


export interface RoomsColumType extends Rooms {
   mess: {
    id:number,
    name:string}
   employeeCount: number
}

export interface typeMessColum extends Mess {

   roomCount: number
      employeeCount: number
}


export interface querisType {
  input?: GetDateRange,

  getEmployeInput?: GetEmployeSchema
  getRoomsInput?: GetRoomsSchema
  getMessInput?: GetMessSchema
  searchInput?: GetSearchAvailable
   user?: User
   messId? : number
   Ids?: number[]
   roomId?: number
  employeId?: number
    RoomsstatusCapacity?: 'full' | 'available'
  Roomsstatus?: "active" | "not-active"
    MesstatusCapacity?: 'full' | 'available'
  Messtatus?: "active" | "not-active"
    gender?: "male" | "female",
  Employeestatus?: "active" | "not-active"
}


export interface EmployeeData {
  supervisor?: number;
  operator?: number;
  engineer?: number;
  mechanic?: number;
  technician?: number;
  driver?: number;
  male?: number;
  female?: number;
  mixture?: number;
  full?: number;
  available?: number;
  active?: number;
  "HRD"?: number
  other?: number
  "not-active"?: number
}

export interface tabsLinktype{
  link: string
  name: string
}

interface room {
   
              id: number,
              name: string
         
}

export interface availableRooms {

 
  mess: string
  room : room[]
          
}

export interface ChartDataType {
  date: string;
  employe?: number;
  mess?: number;
  rooms?: number;
}


export interface sidebarType {  items: {
    title: string
    url: string
    icon: LucideIcon
    isActive?: boolean
    items?: {
      title: string
      url: string
    }[]
  }[]
}
