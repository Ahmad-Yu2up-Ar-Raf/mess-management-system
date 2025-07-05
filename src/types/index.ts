import { GetCountsSchema } from "@/lib/validations/mess-validations";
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



export interface querisType {
  input?: GetCountsSchema,
   user?: User
   messId? : number
   roomId?: number
  employeId?: number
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
  "not-active"?: number
}

export interface tabsLinktype{
  link: string
  name: string
}