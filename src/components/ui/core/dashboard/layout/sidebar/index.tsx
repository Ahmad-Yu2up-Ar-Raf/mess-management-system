"use client"

import * as React from "react"
import {

  Building2,
  BriefcaseBusiness,
  Send,
  Frame,
  PieChart,
 
  LifeBuoy,
  Settings2,
  DoorOpen,
  LayoutDashboardIcon,

} from "lucide-react"

import { NavMain } from "@/components/ui/core/dashboard/layout/sidebar/components/nav-main"
import { NavProjects } from "@/components/ui/core/dashboard/layout/sidebar/components/nav-projects"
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



interface type  extends React.ComponentProps<typeof Sidebar> {
 user : User
}

export function AppSidebar({  user,  ...props }: type) {



  const data = {
    user: {
      name: user?.user_metadata?.name,
      email:` ${user.email}`,
      avatar: user?.user_metadata?.avatar_url,
    },
  
    navMain: [
            {
        title: "Dashboard",
        url: "/dashboard",
        icon: LayoutDashboardIcon,
        isActive: false,
        // items: [
   
        //   // {
        //   //   title: "Starred",
        //   //   url: "#",
        //   // },
        //   // {
        //   //   title: "Settings",
        //   //   url: "#",
        //   // },
        // ],
      },
      {
        title: "Mess",
        url: "/dashboard/mess",
        icon: Building2,
        isActive: false,
        // items: [
   
        //   // {
        //   //   title: "Starred",
        //   //   url: "#",
        //   // },
        //   // {
        //   //   title: "Settings",
        //   //   url: "#",
        //   // },
        // ],
      },

      {
        title: "Employee",
        url: "/dashboard/employe",
        icon: BriefcaseBusiness,
        // items: [
        //   {
        //     title: "Placement",
        //     url: "/dashboard/employe/placement",
        //   },
        //   {
        //     title: "Explorer",
        //     url: "#",
        //   },
        //   {
        //     title: "Quantum",
        //     url: "#",
        //   },
        // ],
      },
    
      {  
        title: "Room",
        url: "/dashboard/room",
        icon: DoorOpen,
        // items: [
        //   {
        //     title: "General",
        //     url: "#",
        //   },
        //   {
        //     title: "Team",
        //     url: "#",
        //   },
        //   {
        //     title: "Billing",
        //     url: "#",
        //   },
        //   {
        //     title: "Limits",
        //     url: "#",
        //   },
        // ],
      },
    ],
    projects: [
      {
        name: "Inventory",
        url: "/dashboard/inventory",
        icon: Frame,
      },
      // {
      //   name: "Sales & Marketing",
      //   url: "#",
      //   icon: PieChart,
      // },
  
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
        <Logo  />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavProjects projects={data.projects} />
        <NavSecondary isMobile={isMob} items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
