import AuthView from "@/components/ui/core/auth";
import { redirect } from "next/navigation";

import { getUser } from "@/queries/user";
export default async function Page() {
  const user = await getUser();
  if (user) {
    return redirect("/dashboard");
  }

  return <AuthView mode="signin"/>
  
}
