import { AppSidebar } from "@/components/ui/core/dashboard/layout/sidebar"
import DashboardLayoutHeader from "@/components/ui/core/dashboard/layout/siteheader";
import { redirect } from "next/navigation";
import { getUser } from "@/queries/user";

import {
  SidebarInset,
  SidebarProvider,
  
} from "@/components/ui/fragments/sidebar"

export default async function DashboardLayout({
    children,
  }: Readonly<{
    children: React.ReactNode;
  }>) {
     const user = await getUser();

  // Redirect to sign-in if not authenticated
  if (!user) {
    redirect("/sign-in?redirect=/dashboard");
  }
    return(
        <SidebarProvider>
          <section className="flex w-full h-screen overflow-hidden">
            <AppSidebar />
            <SidebarInset className="flex w-full flex-col flex-1 overflow-hidden">
              <DashboardLayoutHeader />
              <section className="flex-1 w-full overflow-y-auto">
                <main className=" space-y-6  w-full  py-6 lg:px-6 px-3.5">
                  {children}
                  {user.user_metadata?.display_name}
                </main>
              </section>
            </SidebarInset>
          </section>
        </SidebarProvider>
    )
}