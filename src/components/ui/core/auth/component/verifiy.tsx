
interface type {
  mode?: "signin" | "signup" 

}

export default function Verifiy({ mode = "signin"} : type) {
    return(
        <div className="flex flex-1 items-center justify-center ">
        <div className="mx-auto flex w-full flex-col justify-center space-y-6 max-w-[21rem] lg:max-w-[22rem] ">
          <div className="flex justify-center flex-col space-y-3 text-center">
         
          <svg className="size-10 m-auto  mb-3 text-primary" width="24" height="24" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d='M16.76 2.25a2.75 2.75 0 0 1 2.462 1.526 1 1 0 0 1 .051.135l2.163 7.846a8.8 8.8 0 0 1 .314 2.325V19A2.75 2.75 0 0 1 19 21.75H5A2.75 2.75 0 0 1 2.25 19v-4.918c0-.785.106-1.567.314-2.325l2.163-7.846a1 1 0 0 1 .051-.135A2.75 2.75 0 0 1 7.24 2.25zm.31 11.5a1.25 1.25 0 0 0-1.04.557l-.812 1.218a2.75 2.75 0 0 1-2.288 1.225h-1.86a2.75 2.75 0 0 1-2.288-1.225l-.812-1.218a1.25 1.25 0 0 0-1.04-.557H3.758q-.008.165-.008.332V19A1.25 1.25 0 0 0 5 20.25h14A1.25 1.25 0 0 0 20.25 19v-4.918q0-.165-.008-.332zm-6.57-8a.75.75 0 0 0 0 1.5h3a.75.75 0 0 0 0-1.5zm-1.5 3a.75.75 0 0 0 0 1.5h6a.75.75 0 0 0 0-1.5z'/></svg>
            
            <h1 className="text-2xl font-semibold tracking-tight">
              Verify your email
            </h1>
            <p className="text-sm lg:text-base text-muted-foreground">
            We&apos;ve sent you a magic link to {mode == 'signup' ? 'sign up' : 'sign in'  } to your account.
            </p>
          </div>
        
        </div>
      </div>
    )
}