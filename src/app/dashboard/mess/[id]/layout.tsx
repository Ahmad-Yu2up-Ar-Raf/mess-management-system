import Detail from "@/components/ui/core/dashboard/main/detail/mess/mess-detail-wrapper";
import {  getMessName } from "@/queries/mess/detail-mess-queris";
import { getUser } from "@/queries/user";
import { redirect } from "next/navigation";




export default async function DashboardLayout({
    children,
    params,
  }: Readonly<{
    params: Promise<{ id: string }>
    children: React.ReactNode;
  }>) {
 const user = await getUser();
   const id = Number((await params).id)
    
  const hasData = await   getMessName({ user: user!, id: id });



 if (!hasData.data) {
    return redirect("/dashboard/mess");
  }

     
 

   const promises = Promise.all([
 
      getMessName({ user: user!, id: id }),

      ])
       
    return(
  <Detail id={id} promises={promises}>
  {children}
  </Detail>
    )
}