import Detail from "@/components/ui/core/dashboard/main/detail/mess/mess-detail-wrapper";
import { getMessDetail } from "@/queries/mess/detail-mess-queris";
import { getUser } from "@/queries/user";
import { redirect } from "next/navigation";




export default async function DashboardLayout({
    children,
    params,
  }: Readonly<{
    params: Promise<{ id:   number  }>
    children: React.ReactNode;
  }>) {



        const { id } = await params
  const user = await getUser();

   const promises = Promise.all([
 
      getMessDetail({ user: user!, id: id }),

      ])
         const hasData = await   getMessDetail({ user: user!, id: id });



 if (!hasData.data) {
    return redirect("/dashboard/mess");
  }
    return(
  <Detail promises={promises}>
  {children}
  </Detail>
    )
}