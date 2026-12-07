import Link from "next/link"
import { cn } from "@/lib/utils"

interface type {
  mode?: "signin" | "signup" 
    children : React.ReactNode
    loading?: boolean
}

export default function He({ 
  mode = "signin",
  loading ,
    children
} : type) {
    return(
        <div className="flex flex-1 items-center justify-center ">
        <div className="mx-auto flex w-full  flex-col justify-center space-y-6 max-w-[21rem] lg:max-w-[22rem] ">
          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">
            { mode == 'signup' ? 'Signup' : 'Welcome' }   
            </h1>
            <p className="text-sm text-muted-foreground">
                   { mode == 'signup' ? ' Enter your email below to create your account' : ' Enter your email below to sign in to your account' }   
            </p>
          </div>
         {children}
          <div className="px-8 text-center text-sm text-muted-foreground">
          { mode !== 'signup' && "Don't" } have an account?
      <Link   
  aria-disabled={!loading} 
  tabIndex={!loading ? -1 : undefined}  href={ mode == 'signup' ? "/sign-in" : "/sign-up"} className={cn("   underline text-foreground underline-offset-4" , 
    !loading ? 'pointer-events-none cursor-none text-foreground/50' : ''
  )}>
      { mode == 'signup' ? ' Login' : ' Signup' }
      </Link>
          </div>
        </div>
      </div>
    )
}