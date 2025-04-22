
import Image from "next/image";
import { UserAuthForm } from "@/components/ui/core/auth/component/user-auth-form";
import { DoorOpen } from "lucide-react"
import He from "./component/auth";
import Verifiy from "./component/verifiy";
interface AuthViewProps extends React.HTMLAttributes<HTMLDivElement> {
className?: string;

isSignup?: boolean;
}


export default function AuthView({ 
    className,  isSignup = false, ...props
 }: AuthViewProps) 

 { 
    return(
        <div className="grid min-h-svh lg:grid-cols-2 " {...props}>
   <div className="flex bg-background flex-col gap-4 p-6 md:p-10">

      <div className="flex justify-center gap-2 md:justify-start">
          <div  className="flex   cursor-none items-center gap-2 font-medium">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <DoorOpen className="size-4" />
            </div>
            <span className="  ">Acme Inc.</span>
          </div>
        </div>
      {/* <Verifiy/>   */}
<He isSignup={isSignup}>
  <UserAuthForm/>
</He>
        </div>
        <div className="relative dark:border-l hidden bg-muted lg:block">
       <Image
       
          src="https://images.unsplash.com/photo-1732472126838-8b8bff829d4b?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          alt="Auth-Image"
          priority
         
          width={500}
          height={900}
          quality={100}
          className="absolute inset-0 h-full w-full object-cover "
        />
       
        </div>

      </div>
    )
}