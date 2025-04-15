import { AppSidebar } from "@/components/ui/core/dashboard/layout/sidebar"
import DashboardLayoutHeader from "@/components/ui/core/dashboard/layout/siteheader";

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
          <section className="flex w-full h-screen overflow-hidden">
            <AppSidebar />
            <SidebarInset className="flex w-full flex-col flex-1 overflow-hidden">
              <DashboardLayoutHeader />
              <section className="flex-1 w-full overflow-y-auto">
                <main className="flex  w-full flex-col gap-6 lg:p-5 p-3.5">
                  {children}
                </main>
              </section>
            </SidebarInset>
          </section>
        </SidebarProvider>
    )
}