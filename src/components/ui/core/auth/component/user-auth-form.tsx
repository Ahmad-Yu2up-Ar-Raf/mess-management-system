


import { cn } from "@/lib/utils"
import { Icons } from "@/components/provider/icons"
import { Button } from "@/components/ui/fragments/button"
import { Input } from "@/components/ui/fragments/input"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/fragments/form'
import type {  FieldPath, FieldValues, UseFormReturn } from "react-hook-form";
import { Loader, LoaderIcon } from "lucide-react"

interface UserAuthFormProps<T extends FieldValues> {
  mode?: "signin" | "signup" 

  isPending?: boolean
  className?: string
  handleGoogleSignIn? : () => Promise<void>
  form: UseFormReturn<T>;
  onSubmit: (data: T) => void;
}

export function UserAuthForm<T extends FieldValues>({ mode = "signin",  isPending = false, handleGoogleSignIn, form, onSubmit, className,  ...props }: UserAuthFormProps<T>) {
 
  return (
    <div className={cn("grid gap-6", className)} {...props}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid gap-2.5 ">
                <FormField
              control={form.control}
           name={"email" as FieldPath<T>}
                               disabled={ isPending}
                  render={({ field }) => (
                    <FormItem className="grid gap-3">
                      <FormMessage />
                  <FormLabel htmlFor="email" className="sr-only">Email</FormLabel>
                      <FormControl>
                        <Input
                          id="email"
                      className="placeholder:text-sm py-4"
                          placeholder="johndoe@mail.com"
                          type="email"
         
                          autoComplete="email"
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
       
            <Button          disabled={ isPending} type="submit" className="w-full cursor-pointer">
              {(isPending) && (
              <LoaderIcon className="mr-2 h-4 w-4 animate-spin" />
            )}
              Sign {mode === 'signin' ? 'In' : 'Up'} with Email
       </Button>
              </div>
            </form>
      </Form>
      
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
      
      <Button onClick={handleGoogleSignIn} variant="ghost" type="button" className="border border-input/80" disabled={ isPending}>
      {isPending ? (
          <Loader className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Icons.google className="mr-2 h-4 w-4" />
        )}{" "}
        Google
      </Button>
    </div>
  )
}