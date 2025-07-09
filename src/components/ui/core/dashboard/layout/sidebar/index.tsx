"use client"

import * as React from "react"
import {
  Building2,
  BriefcaseBusiness,
  Send,
  Frame,
  LifeBuoy,
  DoorOpen,
  LayoutDashboardIcon,
} from "lucide-react"

import { NavMain } from "@/components/ui/core/dashboard/layout/sidebar/components/nav-main"
import { NavUser } from "@/components/ui/core/dashboard/layout/sidebar/components/nav-user"
import { Logo } from "@/components/ui/core/dashboard/layout/sidebar/components/account"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/fragments/sidebar"
import { NavSecondary } from "./components/NavSecondary"
import { useIsMobile } from "@/hooks/use-mobile"
import { User } from "@supabase/supabase-js"


interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  user: User

}

export function AppSidebar({ user, ...props }: AppSidebarProps) {

  const data = {
    user: {
      name: user?.user_metadata?.name,
      email: `${user.email}`,
      avatar: user?.user_metadata?.avatar_url,
    },
    navMain: [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: LayoutDashboardIcon,
        isActive: false,
      },
      {
        title: "Mess",
        url: "/dashboard/mess",
        icon: Building2,
        isActive: false,
      },
      {  
        title: "Rooms",
        url: "/dashboard/rooms",
        icon: DoorOpen,
      },
      {
        title: "Employe",
        url: "/dashboard/employe",
        icon: BriefcaseBusiness,
      },
    ],
    projects: [
      {
        name: "Inventory",
        url: "/dashboard/inventory",
        icon: Frame,
      },
    ],
    navSecondary: [
      {
        title: "Support",
        url: "#",
        icon: LifeBuoy,
      },
      {
        title: "Feedback",
        url: "#",
        icon: Send,
      },
    ],
  }

  const isMob = useIsMobile()
  
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <Logo />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavSecondary 
          isMobile={isMob} 
          items={data.navSecondary} 
          className="mt-auto"
        
        />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}