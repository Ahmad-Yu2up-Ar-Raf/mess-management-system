import Link from "next/link"


interface type {
    isSignup : boolean
    children : React.ReactNode
}

export default function He({ 
    isSignup,
    children
} : type) {
    return(
        <div className="flex flex-1 items-center justify-center ">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 max-w-[21rem] lg:max-w-[22rem] ">
          <div className="flex flex-col space-y-2 text-center">
            <h1 className="text-2xl font-semibold tracking-tight">
            { isSignup ?  'Signup' : 'Welcome' }   
            </h1>
            <p className="text-sm text-muted-foreground">
                   { isSignup ?  ' Enter your email below to create your account' : ' Enter your email below to signin your account' }   
            </p>
          </div>
         {children}
          <div className="px-8 text-center text-sm text-muted-foreground">
          { !isSignup && "Don't" } have an account?
      <Link  href={isSignup ? "/sign-in" : "/sign-up"} className="underline text-foreground underline-offset-4">
      { isSignup ?  ' Login' : ' Signup' }
      </Link>
          </div>
        </div>
      </div>
    )
}