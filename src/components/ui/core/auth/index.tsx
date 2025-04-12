import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/fragments/button";
import { UserAuthForm } from "@/components/ui/core/auth/component/user-auth-form";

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
        <div className="container relative  m-auto h-screen flex-col items-center justify-center grid lg:max-w-none lg:grid-cols-2 lg:px-0">
        <Link
          href={isSignup ? "/auth/sign-in" : "/auth/sign-up"}
          className={cn(
            buttonVariants({ variant: "ghost" }),
            "absolute  top-4 right-4 md:right-8  md:top-8   z-50" ,   isSignup ? 'lg:text-white  dark:lg:text-white' : 'text-black dark:text-white',
          ) }
        >
        { isSignup ?  'Login' : 'Signup' }
        </Link>
        <div className={cn("relative hidden h-full flex-col bg-muted p-10 text-white dark:border-r lg:flex",
   isSignup ? 'lg:order-2' : 'lg:order-0',

        )}>
          <div className="absolute inset-0 bg-zinc-800" />
       
        </div>
        <div className="p-8">
          <div className="mx-auto flex w-full flex-col justify-center space-y-6 max-w-sm ">
            <div className="flex flex-col space-y-2 text-center">
              <h1 className="text-2xl font-semibold tracking-tight">
              { isSignup ?  'Create an account' : 'Welcome' }   
              </h1>
              <p className="text-sm text-muted-foreground">
                     { isSignup ?  ' Enter your email below to create your account' : ' Enter your email below to signin your account' }   
              </p>
            </div>
            <UserAuthForm />
            <p className="px-8 text-center text-sm text-muted-foreground">
              By clicking continue, you agree to our{" "}
              <Link
                href="/terms"
                className="underline underline-offset-4 hover:text-primary"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="underline underline-offset-4 hover:text-primary"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    )
}