import { AppSidebar } from "@/components/ui/core/dashboard/layout/sidebar"
import DashboardLayoutHeader from "@/components/ui/core/dashboard/layout/siteheader";
import { redirect } from "next/navigation";
import { getUser } from "@/queries/user";

import {
  SidebarInset,
  SidebarProvider,
  
} from "@/components/ui/fragments/sidebar"
import ScrollToTop from "@/components/ui/core/dashboard/layout/ScrollToTop";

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
      
            <AppSidebar  user={user}/>
            <SidebarInset className="flex w-full flex-col flex-1 overflow-hidden">
              <DashboardLayoutHeader />
              <section className="flex-1 w-full bg-background overflow-y-auto">
                <main className=" space-y-4    w-full  py-6 md:px-5  px-3.5">
                  {children}
                  {/* {user.user_metadata?.display_name} */}
                </main>
              </section>
            </SidebarInset>
          <ScrollToTop/>
        </SidebarProvider>
    )
}