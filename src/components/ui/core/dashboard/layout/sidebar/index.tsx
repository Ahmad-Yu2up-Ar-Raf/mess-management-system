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
import type { Profiles } from "@/db/schema"


interface AppSidebarProps extends React.ComponentProps<typeof Sidebar> {
  user: Profiles

}

export function AppSidebar({ user, ...props }: AppSidebarProps) {

const number : string = "628999069933"
  const massage : string = "Hi Yusuf, I want to discuss a project with you!"
const link : string = `https://api.whatsapp.com/send?phone=${number}&text=${massage}&type=phone_number&app_absent=0`

  const data = {
    user: {
      name: user?.name,
      email: `${user.email}`,
      avatar: user?.avatarUrl,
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
        url: "https://github.com/Ahmad-Yu2up-Ar-Raf",
        icon: LifeBuoy,
      },
      {
        title: "Feedback",
        url: link,
        icon: Send,
      },
    ],
  }

  const isMob = useIsMobile()
  
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <Logo   role={user?.bussinesName!} />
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
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}