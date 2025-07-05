import Detail from "@/components/ui/core/dashboard/main/detail/rooms/rooms-detail-wrapper";

import { getroomDetail } from "@/queries/rooms/detail-rooms-queris";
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

    getroomDetail({ user: user!, id: id }),

   
     ])
     
     ;
         const hasData = await   
    getroomDetail({ user: user!, id: id });



 if (!hasData.data) {
    return redirect("/dashboard/rooms");
  }
    return(
  <Detail promises={promises}>
  {children}
  </Detail>
    )
}