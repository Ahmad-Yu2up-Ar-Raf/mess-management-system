import { AppSidebar } from "@/components/ui/core/dashboard/sidebar/app-sidebar"
import DashboardLayoutHeader from "@/components/ui/core/dashboard/siteheader/app-header";
import {
  SidebarInset,
  SidebarProvider,
  
} from "@/components/ui/fragments/sidebar"

export default function DashboardLayout({
    children,
  }: Readonly<{
    children: React.ReactNode;
  }>) {
    return(
        <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <DashboardLayoutHeader />
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
 {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
    )
}