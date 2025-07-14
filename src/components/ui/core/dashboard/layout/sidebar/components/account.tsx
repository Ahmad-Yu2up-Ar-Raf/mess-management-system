
import * as React from "react"
import {  Activity, BedSingle, DoorOpen, LucideScanFace } from "lucide-react"


import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,

} from "@/components/ui/fragments/sidebar"
import Link from "next/link"


interface typeComponentProps {
 role: string
}

export function Logo({ role} : typeComponentProps) {
 

  return (
    <SidebarMenu>
      <SidebarMenuItem>
      <SidebarMenuButton size="lg" asChild>
              <Link href="/dashboard">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <DoorOpen className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">DormFlow</span>
                  <span className="truncate text-xs">{role}</span>
                </div>
              </Link>
            </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
