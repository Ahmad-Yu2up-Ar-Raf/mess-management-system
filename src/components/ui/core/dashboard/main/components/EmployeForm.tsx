"use client"
import {
  useState
} from "react"
import {
  toast
} from "sonner"
import {
  useForm
} from "react-hook-form"
import {
  zodResolver
} from "@hookform/resolvers/zod"
import * as z from "zod"
import {
  cn
} from "@/lib/utils"
import {
  Button
} from "@/components/ui/fragments/button"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/fragments/form"
import {
  Input
} from "@/components/ui/fragments/input"
import {
  PhoneInput
} from "@/components/ui/fragments/phone-input";
import {
  RadioGroup
} from "@/components/ui/fragments/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/fragments/select"
import {
  Switch
} from "@/components/ui/fragments/switch"

const formSchema = z.object({
  employe: z.string().min(1),
  nik: z.number(),
  email: z.string().optional(),
  number: z.string().optional(),
  gender: z.string(),
  role: z.string(),
  status: z.boolean()
});


 export const form = useForm < z.infer < typeof formSchema >> ({
    resolver: zodResolver(formSchema),

  })

 export function onSubmit(values: z.infer < typeof formSchema > ) {
    try {
      console.log(values);
      toast(
        <pre className="mt-2 w-[340px] rounded-md bg-slate-950 p-4">
          <code className="text-white">{JSON.stringify(values, null, 2)}</code>
        </pre>
      );
    } catch (error) {
      console.error("Form submission error", error);
      toast.error("Failed to submit the form. Please try again.");
    }
  }


export function MyForm() {



  return (
    <>
    
    <FormField
      control={form.control}
      name="employe"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Name</FormLabel>
          <FormControl>
            <Input 
            placeholder="employe"
            
            type="text"
            {...field} />
          </FormControl>
          <FormDescription>This is your public display name.</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
    
    <FormField
      control={form.control}
      name="nik"
      render={({ field }) => (
        <FormItem>
          <FormLabel>NIK</FormLabel>
          <FormControl>
            <Input 
            placeholder="nik"
            
            type="number"
            {...field} />
          </FormControl>
          <FormDescription>Employe NIK number</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
    
    <FormField
      control={form.control}
      name="email"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Email</FormLabel>
          <FormControl>
            <Input 
            placeholder="email"
            
            type="email"
            {...field} />
          </FormControl>
          <FormDescription>Employe email</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
    
      <FormField
        control={form.control}
        name="number"
        render={({ field }) => (
          <FormItem className="flex flex-col items-start">
          <FormLabel>Phone number</FormLabel>
            <FormControl className="w-full">
              <PhoneInput
                placeholder="number"
                {...field}
                defaultCountry="TR"
              />
            </FormControl>
          <FormDescription>Enter employee phone number.</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
        
    
      <FormField
        control={form.control}
        name="gender"
        render={({ field }) => (
          <FormItem className="space-y-3">
            <FormLabel>Gender</FormLabel>
            <FormControl>
              <RadioGroup
                onValueChange={field.onChange}
                className="flex flex-col space-y-1"
              >
                {[
                  ["Male", "male"],
                  ["Female", "female"],
                  ["Other", "other"]
                ].map((option, index) => (
                  <FormItem className="flex items-center space-x-3 space-y-0" key={index}>
                    <FormControl>
                      <RadioGroup value={option[1]} />
                    </FormControl>
                    <FormLabel className="font-normal">
                      {option[0]}
                    </FormLabel>
                  </FormItem>
                ))}
              </RadioGroup>
            </FormControl>
            <FormDescription>Select your gender</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    
    
    <FormField
      control={form.control}
      name="role"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Role</FormLabel>
          <Select onValueChange={field.onChange} defaultValue={field.value}>
            <FormControl>
              <SelectTrigger>
                <SelectValue placeholder="employe role" />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              <SelectItem value="m@example.com">m@example.com</SelectItem>
              <SelectItem value="m@google.com">m@google.com</SelectItem>
              <SelectItem value="m@support.com">m@support.com</SelectItem>
            </SelectContent>
          </Select>
            <FormDescription>employe role</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
    
      <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <FormLabel>Employe Status</FormLabel>
                <FormDescription>your employee active or inactive status ?</FormDescription>
              </div>
              <FormControl>
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  disabled
                  aria-readonly
                />
              </FormControl>
            </FormItem>
          )}
        />
  
    </>
        


        
    
  )
}