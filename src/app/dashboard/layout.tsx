
import { redirect } from "next/navigation";
import { getUser } from "@/queries/user";



import { getProfiles } from "@/queries/getUser";
import Wrapper from "@/components/ui/core/dashboard/layout/wrapper";


interface PageProps {

  children: React.ReactNode;
}

export default async function DashboardLayout(props: PageProps) {
  // Await searchParams untuk Next.js 15
  const { children } = props;


  const user = await getUser();

  if (!user) {
    redirect("/sign-in");
  }
const profiles = await getProfiles({ user: user!})
  
  if(profiles.data?.name == null && profiles.data?.bussinesName == null ){
    redirect("/getting_started");

  }
  



  // Debug: Log search parameters

 
  return (
    <Wrapper user={profiles.data!}>

      {children}
    </Wrapper>
  )
}