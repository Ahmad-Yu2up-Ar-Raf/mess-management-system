


import { getUser } from "@/queries/user";
import type { SearchParams } from "@/types";
import React from "react";

import { redirect } from "next/navigation";
import { getDetailEmploye } from "@/queries/employee/detail-employe-queris";
import Detail from "@/components/ui/core/dashboard/main/detail/employe/employee-detail-wrapper";
interface PageProps {
 params: Promise<{ id:   number  }>;
  searchParams: Promise<SearchParams>;
}

export default async function Page( props  : PageProps) {
  const user = await getUser();

    const { id } = await props.params

     const promises = Promise.all([

     getDetailEmploye(  user!,id ),


     ])
     
     ;










   const hasData = await    getDetailEmploye(  user!,id );



 if (!hasData.data) {
    return redirect("/dashboard/employe");
  }
  return (

   <Detail promises={promises}>
   </Detail>
 
  )
}