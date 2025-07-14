import { AppSidebar } from "@/components/ui/core/dashboard/layout/sidebar"
import DashboardLayoutHeader from "@/components/ui/core/dashboard/layout/siteheader";
import { redirect } from "next/navigation";
import { getUser } from "@/queries/user";

import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/fragments/sidebar"
import ScrollToTop from "@/components/ui/core/dashboard/layout/ScrollToTop";
import { SearchParams } from "@/types";
import { getProfiles } from "@/queries/getUser";


interface PageProps {
  searchParams: Promise<SearchParams>; // Tambahkan Promise<> kembali untuk Next.js 15
  children: React.ReactNode;
}

export default async function DashboardLayout(props: PageProps) {
  // Await searchParams untuk Next.js 15
  const { children } = props;


  const user = await getUser();

const profiles = await getProfiles({ user: user!})
  if (!user) {
    redirect("/sign-in?redirect=/dashboard");
  }
  
  if(profiles.data?.name == null && profiles.data?.bussinesName == null ){
    redirect("/getting_started");

  }
  



  // Debug: Log search parameters

 
  return (
    <SidebarProvider>
      <AppSidebar user={profiles?.data!} />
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