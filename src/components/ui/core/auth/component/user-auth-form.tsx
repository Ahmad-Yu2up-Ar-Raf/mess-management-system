"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Icons } from "@/components/icons"
import { Button } from "@/components/ui/fragments/button"
import { Input } from "@/components/ui/fragments/input"
import useDateTime from "@/hooks/useDateTime"
import {  z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import {  useForm } from 'react-hook-form'
import { toast } from "sonner"
import { redirect } from 'next/navigation';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/fragments/form'





import { usePathname } from "next/navigation"
interface UserAuthFormProps extends React.HTMLAttributes<HTMLDivElement> {}


const formSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  

})



export function UserAuthForm({ className,  ...props }: UserAuthFormProps) {
  const [isLoading, setIsLoading] = React.useState<boolean>(false)
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
    
    },
  })
  const dateTime = useDateTime();
  async function onSubmit(values: z.infer<typeof formSchema>) {

    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      try {
        // Assuming an async login function

        toast.success("Auth Succes", {
          description: dateTime,
        })

    


      setTimeout(() => {
        redirect('/dashboard')
       },1)

      } catch (error) {
        console.error('Form submission error', error)
        toast.error('Failed to submit the form. Please try again.')
      }
    }, 3000)
   
  }


  
 
  const pathname = usePathname()

 




  return (
    <div className={cn("grid gap-6", className)} {...props}>
    <Form {...form} >
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid gap-2.5 ">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="grid gap-3">
                      <FormMessage />
                      <FormLabel htmlFor="email" className=" sr-only">Email</FormLabel>
                      <FormControl>
                        <Input
                          id="email"
                          className="placeholder:text-sm   py-4"
                          placeholder="johndoe@mail.com"
                          type="email"
                          disabled={isLoading}
                          autoComplete="email"
                          {...field}
                        />
                      </FormControl>
                      
                    </FormItem>
                  )}
                />
       
   <Button disabled={isLoading}  type="submit" className="w-full cursor-pointer" >
   {isLoading && (
              <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
            )}
      Sign {pathname != '/sign-in' ? 'Up' : 'In'} with Email
       </Button>
     
              </div>
            </form>
            <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            Or continue with
          </span>
        </div>
      </div>
      <Button variant="ghost" type="button" className=" border border-input/80 " disabled={isLoading} >
      {isLoading ? (
          <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Icons.google className="mr-2 h-4 w-4" />
        )}{" "}
        Google
      </Button>
          </Form>
    
    </div>
  )
}