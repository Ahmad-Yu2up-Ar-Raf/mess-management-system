
import Image from "next/image";
import { UserAuthForm } from "@/components/ui/core/auth/component/user-auth-form";
import { DoorOpen } from "lucide-react"
import Link from "next/link";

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
   <div className="flex flex-col gap-4 p-6 md:p-10">

      <div className="flex justify-center gap-2 md:justify-start">
          <Link href="#" className="flex items-center gap-2 font-medium">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <DoorOpen className="size-4" />
            </div>
            Acme Inc.
          </Link>
        </div>
       
        <div className="flex flex-1 items-center justify-center ">
          <div className="mx-auto flex w-full flex-col justify-center space-y-6 max-w-[22rem] ">
            <div className="flex flex-col space-y-2 text-center">
              <h1 className="text-2xl font-semibold tracking-tight">
              { isSignup ?  'Create an account' : 'Welcome' }   
              </h1>
              <p className="text-sm text-muted-foreground">
                     { isSignup ?  ' Enter your email below to create your account' : ' Enter your email below to signin your account' }   
              </p>
            </div>
            <UserAuthForm />
            <div className="px-8 text-center text-sm text-muted-foreground">
            { !isSignup && "Don't" } have an account?
        <Link  href={isSignup ? "/auth/sign-in" : "/auth/sign-up"} className="underline text-foreground underline-offset-4">
        { isSignup ?  ' Login' : ' Signup' }
        </Link>
            </div>
          </div>
        </div>
        </div>
        <div className="relative dark:border-l hidden bg-muted lg:block">
       <Image
       fill
          src="https://images.unsplash.com/photo-1611279749512-f3b354d5e323?q=80&w=1935&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          alt="Image"
          priority
          quality={100}
          className="absolute inset-0 h-full w-full object-cover "
        />
       
        </div>

      </div>
    )
}