import { LucideIcon } from "lucide-react"
import React from "react"

interface type {
  mode?: "signin" | "signup" 
  title?: string
  desckripcion?: string 
  Icon: LucideIcon
  children?: React.ReactNode
}

export default function Verifiy({ mode , title, desckripcion, Icon, children} : type) {
    return(
        <div className="flex flex-1 items-center justify-center ">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 max-w-[21rem] lg:max-w-[22rem] ">
          <div className="flex justify-center flex-col space-y-3 text-center">
         
          <Icon className="size-10 m-auto  mb-3 text-primary" />
            
            <h1 className="text-2xl font-semibold tracking-tight">
              {title}
            </h1>
            <p className="text-sm lg:text-base text-muted-foreground">
              {desckripcion && mode  ? `We&apos;ve sent you a magic link to ${mode == 'signup' ? 'sign up' : 'sign in'  } to your account.` : desckripcion }   
            </p>
          </div>
          {children}
        </div>
      </div>
    )
}