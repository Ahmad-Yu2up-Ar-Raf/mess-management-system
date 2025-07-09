
"use client";


import * as React from "react"
import Image from "next/image";
import { useSearchParams} from "next/navigation";
import { Activity, BedSingle, DoorOpen, LucideScanFace } from "lucide-react"
import He from "./component/auth";
import Verifiy from "./component/verifiy";
import { signInWithMagicLink, signInWithGoogle } from "@/lib/action/auth-actions";
import { ActionState } from "@/lib/auth/middleware";
import { UserAuthForm } from "./component/user-auth-form";
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useTransition } from "react"
import { toast } from "sonner"




// Form schema
const formSchema = z.object({
  email: z.string().email("Please enter a valid email address")
})



interface AuthViewProps extends React.HTMLAttributes<HTMLDivElement> {
className?: string;

mode?: "signin" | "signup" 
}


export default function AuthView({ 
    className,  mode = "signin", ...props
 }: AuthViewProps) 

 { 


  const [loading, setLoading] = React.useState<boolean>(false)
  const [isPending, startTransition] = useTransition()
  const [formState, setFormState] = React.useState<ActionState>({ 
    error: "", 
    success: "" 
  })

  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  const priceId = searchParams.get("priceId");
 
  const error = searchParams.get("error");

  // Show error message from URL if present
  React.useEffect(() => {
    if (error) {
      toast.error("Authentication Error", {
        description: error,
      });
    }
  }, [error]);

  // Initialize react-hook-form
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
    },
  })

  // Effect to handle toast messages
  React.useEffect(() => {
    if (formState.success) {
      toast.success("Magic link sent", {
        description: formState.success,
      });
      form.reset();
    } else if (formState.error) {
      toast.error("Error", {
        description: formState.error,
      });
    } else if (formState.url) {
      // For OAuth flow, redirect to the provider URL
      window.location.href = formState.url;
    }
  }, [formState, form]);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    startTransition(async () => {
      try {
        const formData = new FormData();
        if (priceId) formData.append('priceId', priceId);
        if (redirect) formData.append('redirect', redirect);
        
        const result = await signInWithGoogle(formState, formData);
        setFormState(result as ActionState);


        if (result.error ) {
      
                       toast.error(result.error, { id: "Auth" });
                     
                       return;
                
             
        }

        
      } catch (error) {
        console.error("Google sign in error:", error);
        setFormState({ error: "Failed to sign in with Google. Please try again." });
      } finally {
        setLoading(false);
      }
    });
  };

  // Handle form submission
  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    setLoading(true);
    startTransition(async () => {
      const formData = new FormData();
      formData.append('email', data.email);
      if (priceId) formData.append('priceId', priceId);
      if (redirect) formData.append('redirect', redirect);
      
      try {
        const result = await signInWithMagicLink(formState, formData);
        setFormState(result as ActionState);


          if (result.error ) {
      
                       toast.error(result.error, { id: "Auth" });
                     
                       return;
                
             
        }

      } catch (error) {
        console.error("Magic link error:", error);
        setFormState({ error: "Failed to send magic link. Please try again." });
      } finally {
        setLoading(false);
      }
    });
  }


 

    return(
        <div className="grid min-h-dvh lg:grid-cols-2 " {...props}>
   <div className="flex bg-background flex-col gap-4 p-6 md:p-10">

      <div className="flex justify-center gap-2 md:justify-start">
          <div  className="flex   cursor-none items-center gap-2 font-medium">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <DoorOpen className="size-4" />
            </div>
            <span className="  ">{process.env.NODE_ENV}</span>
          </div>
        </div>
        {formState.success ?
        
         <Verifiy mode={mode}/>    : (


<He  mode={mode} loading={!loading} >
  <UserAuthForm onSubmit={onSubmit} isPending={isPending}   handleGoogleSignIn={handleGoogleSignIn} form={form} mode={mode}  />
</He>

        ) }
     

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