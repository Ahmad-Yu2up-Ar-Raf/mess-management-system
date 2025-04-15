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

import { PasswordInput } from '@/components/ui/fragments/password-input'




import { usePathname } from "next/navigation"
interface UserAuthFormProps extends React.HTMLAttributes<HTMLDivElement> {}


const formSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters long' })
    .regex(/[a-zA-Z0-9]/, { message: 'Password must be alphanumeric' }),
})



export function UserAuthForm({ className,  ...props }: UserAuthFormProps) {
  const [isLoading, setIsLoading] = React.useState<boolean>(false)
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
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
    <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid gap-4.5">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="grid gap-3">
                      <FormLabel htmlFor="email">Email</FormLabel>
                      <FormControl>
                        <Input
                          id="email"
                          placeholder="johndoe@mail.com"
                          type="email"
                          disabled={isLoading}
                          autoComplete="email"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem className="grid gap-2">
                      <div className="flex justify-between items-center">
                        <FormLabel htmlFor="password">Password</FormLabel>
                     
                      </div>
                      <FormControl>
                        <PasswordInput
                          id="password"
                          loading={isLoading}
                          placeholder="******"
                          autoComplete="current-password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
   <Button disabled={isLoading}  type="submit" className="w-full cursor-pointer" >
   {isLoading && (
              <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
            )}
      Sign {pathname != '/auth/sign-in' ? 'Up' : 'In'} with Email
       </Button>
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
      <Button variant="outline" type="button" disabled={isLoading} >
      {isLoading ? (
          <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Icons.google className="mr-2 h-4 w-4" />
        )}{" "}
        Google
      </Button>
              </div>
            </form>
          </Form>
    
    </div>
  )
}