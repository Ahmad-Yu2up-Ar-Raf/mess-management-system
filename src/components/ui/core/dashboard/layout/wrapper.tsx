import { AppSidebar } from "@/components/ui/core/dashboard/layout/sidebar"
import DashboardLayoutHeader from "@/components/ui/core/dashboard/layout/siteheader";
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/fragments/sidebar"
import ScrollToTop from "@/components/ui/core/dashboard/layout/ScrollToTop";
import { Profiles } from "@/db/schema";
import { SearchParams } from "@/types";

interface AppSidebarProps{
  user: Profiles
  children: React.ReactNode;
  searchParams?: Promise<SearchParams>;
}


function Wrapper({ user, children }: AppSidebarProps) {
  return (
  <SidebarProvider>
      <AppSidebar user={user} />
      <SidebarInset className="flex w-full flex-col flex-1 overflow-hidden">
        <DashboardLayoutHeader />
        <section className="flex-1 w-full bg-background overflow-y-auto">
          <main className="space-y-4 w-full py-6 md:px-5 px-3.5">
            {children}
          </main>
        </section>
      </SidebarInset>
      <ScrollToTop />
    </SidebarProvider>
  )
}

export default Wrapper
