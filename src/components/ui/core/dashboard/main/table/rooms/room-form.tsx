"use client";

import {  Mess, Rooms, rooms } from "@/db/schema";
import * as React from "react";
import type { FieldPath, FieldValues, UseFormReturn } from "react-hook-form";

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/fragments/form";
import { Input } from "@/components/ui/fragments/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/fragments/select";
import { Textarea } from "@/components/ui/fragments/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/fragments/popover";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/fragments/button";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/fragments/command";
import { Skeleton } from "@/components/ui/fragments/skeleton";




interface TaskFormProps<T extends FieldValues>
  extends Omit<React.ComponentPropsWithRef<"form">, "onSubmit"> {
  children: React.ReactNode;
  form: UseFormReturn<T>;
  onSubmit: (data: T) => void;
  isPending: boolean;
   currentEmployee?: Rooms;
      availableMess: Mess[]

}

export function TaskForm<T extends FieldValues>({
  form,
  onSubmit,
  children,
  currentEmployee,
  availableMess,

  isPending,
}: TaskFormProps<T>) {










  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex overflow-y-scroll pt-6 md:pt-0 md:overflow-y-visible flex-col gap-4 px-0"
      >
        <main className="space-y-6 mb-6">
          <section className="space-y-10 border-b pb-8 pt-2 px-4 sm:px-7">
            <FormField
                  defaultValue={currentEmployee?.name as any }
              disabled={isPending}
              control={form.control}
              name={"name" as FieldPath<T>}
              render={({ field }) => (
                
                <FormItem
              
                >
                  <FormLabel className={cn(isPending && "text-muted-foreground")}>Name</FormLabel>
                  <FormControl>
                    <Input 
                   
                      placeholder="Room name"
                      type="text"
              {...field}
                    />
                  </FormControl>
                  <FormDescription>Your room name full name.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
               defaultValue={currentEmployee?.capacity as any }
              disabled={isPending}
              control={form.control}
              name={"capacityEmployee" as FieldPath<T>}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={cn(isPending && "text-muted-foreground")}>Capacity Employee </FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Capacity Room "
                      type="number"
                      {...field}
                      
                    />
                  </FormControl>
                  <FormDescription >Capacity Room of the mess.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />


   



      <React.Suspense
                fallback={ 
                    <div className="space-y-2 w-full">
        <Skeleton className="h-3 w-[110px]" />
        <Skeleton className="h-7 w-full" />
        <Skeleton className="h-3 w-[120px]" />
      </div>
                }
             >

               <FormField
                     disabled={isPending }
                     control={form.control}
                    defaultValue={currentEmployee?.meesId && currentEmployee.meesId as any }
                     name={"mess" as FieldPath<T>} // atau "bedId" sesuai dengan field di database
                     render={({ field }) => (
                       <FormItem className="flex flex-col">
                         <FormLabel className={cn(isPending && "text-muted-foreground")}>Mess</FormLabel>
                         <Popover>
                           <PopoverTrigger asChild>
                             <FormControl>
                               <Button
                                 variant="outline"
                                 role="combobox"
                                 disabled={isPending}
                                 className={cn(
                                   "w-full justify-between",
                                   !field.value && "text-muted-foreground"
                                 )}
                               >
                                 {field.value ? (
                                   availableMess.find(
                                     (mess) => mess.id === field.value
                                   )?.name || "Room not found"
                                 ) : (
                                   "Select room"
                                 )}
                         
                               </Button>
                             </FormControl>
                           </PopoverTrigger>
                           <PopoverContent className="w-full p-0">
                             <Command>
                               <CommandInput placeholder="Search room..." />
                               <CommandList>
                                 <CommandEmpty>
                                No room found
                                 </CommandEmpty>
                                 <CommandGroup>
                                   {availableMess.map((room) => (
                                     <CommandItem
                                       value={room.name || `Room ${room.id}`}
                                       key={room.id}
                                       onSelect={() => {
                                         form.setValue("mess" as FieldPath<T>,  room.id as any);
                                       }}
                                     >
                                       <Check
                                         className={cn(
                                           "mr-2 h-4 w-4",
                                           room.id === field.value
                                             ? "opacity-100"
                                             : "opacity-0"
                                         )}
                                       />
                                       {room.name || `Room ${room.id}`}
                                     </CommandItem>
                                   ))}
                                 </CommandGroup>
                               </CommandList>
                             </Command>
                           </PopoverContent>
                         </Popover>
                         <FormDescription >
                           {availableMess.length > 0 
                               ? "Select an available room for the employee." 
                               : "No rooms available at the moment."}
                         </FormDescription>
                         <FormMessage />
                       </FormItem>
                     )}
                   />
             </React.Suspense>
   
     

          </section>
          
          <section className="space-y-10 px-4 sm:px-7">
            <header>
              <h1 className="text-lg font-semibold">Optional Fields</h1>
              <p className="text-sm text-muted-foreground">These are columns that do not need any value</p>
            </header>
            
            <section className="space-y-10">
        
 
      

              <FormField
                disabled={isPending}
                control={form.control}
                   defaultValue={currentEmployee?.deskripcion || undefined as any }
                name={"deskripcion" as FieldPath<T>}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={cn(isPending && "text-muted-foreground")}>Deskripcion </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Mess deskripcion"
                        className="resize-none"
               
                        {...field}
                      />
                    </FormControl>
                    <FormDescription className=" sr-only">You can add your mess location</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

     

       

              <FormField
                disabled={isPending}
                control={form.control}
                name={"status" as FieldPath<T>}
                  defaultValue={currentEmployee?.status || undefined as any}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={cn(isPending && "text-muted-foreground")}>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger disabled={isPending} className="capitalize">
                          <SelectValue placeholder="Select a Status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectGroup>
                          {rooms.status.enumValues.map((item) => (
                            <SelectItem
                              key={item}
                              value={item}
                              className="capitalize"
                            >
                              {item}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FormDescription className=" sr-only">The default value will be active</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                disabled={isPending}
                control={form.control}
                  defaultValue={currentEmployee?.type || undefined as any}
                name={"type" as FieldPath<T>}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={cn(isPending && "text-muted-foreground")}>Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger disabled={isPending} className="capitalize">
                          <SelectValue placeholder="Select a mess type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectGroup>
                          {rooms.type.enumValues.map((item) => (
                            <SelectItem
                              key={item}
                              value={item}
                              className="capitalize"
                            >
                              {item}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FormDescription className=" sr-only">The default value will be mixture</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                disabled={isPending}
                control={form.control}
                  defaultValue={currentEmployee?.statusCapacity as any}
                name={"capacity_status" as FieldPath<T>}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={cn(isPending && "text-muted-foreground")}>Status Capacity</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger disabled={isPending} className="capitalize">
                          <SelectValue placeholder="Select a mess type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectGroup>
                          {rooms.statusCapacity.enumValues.map((item) => (
                            <SelectItem
                              key={item}
                              value={item}
                              className="capitalize"
                            >
                              {item}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    <FormDescription className=" sr-only">The default value will be available</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

      
            </section>
          </section>
        </main>
       
        {children}
      </form>
    </Form>
  );
}