import WelcomeView from "@/components/ui/core/auth/welcome";

import { getUser } from "@/queries/user";
import { redirect } from "next/navigation";

export default async function Page() {
  
  const user = await getUser();
   
  if (!user) {
    redirect("/sign-in?redirect=/getting_started");
  }

  return <WelcomeView/>
  
}
