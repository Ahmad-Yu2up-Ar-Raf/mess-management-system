import Detail from "@/components/ui/core/dashboard/main/detail/rooms/rooms-detail-wrapper";

import { getroomDetailName } from "@/queries/rooms/detail-rooms-queris";
import { getUser } from "@/queries/user";
import { redirect } from "next/navigation";




export default async function DashboardLayout({
    children,
    params,
  }: Readonly<{
    params: Promise<{ id: string }>
    children: React.ReactNode;
  }>) {
     const id = Number((await params).id)
  const user = await getUser();

    const hasData = await   
    getroomDetailName({ user: user!, id: id });



 if (!hasData.data) {
    return redirect("/dashboard/rooms");
  }

   
    const promises = Promise.all([

    getroomDetailName({ user: user!, id: id }),

   
     ])
     
     ;
     
    return(
  <Detail id={id} promises={promises}>
  {children}
  </Detail>
    )
}