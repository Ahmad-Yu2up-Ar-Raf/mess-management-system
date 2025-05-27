"use client";

import { employes } from "@/db/schema";
import * as React from "react";
import type { FieldPath, FieldValues, UseFormReturn } from "react-hook-form";
import type { Employes, Rooms } from "@/db/schema";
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
import { Button } from "@/components/ui/fragments/button";
import { cn } from "@/lib/utils";
import { CalendarIcon, Check, ChevronsUpDown, Loader2 } from "lucide-react";
import { Calendar } from "@/components/ui/fragments/calendar";
import { format } from "date-fns";
import { PhoneInput } from "@/components/ui/fragments/phone-input";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/fragments/command";



interface TaskFormProps<T extends FieldValues>
  extends Omit<React.ComponentPropsWithRef<"form">, "onSubmit"> {
  children: React.ReactNode;
  form: UseFormReturn<T>;
  onSubmit: (data: T) => void;
  isPending: boolean;
   currentEmployee?: Employes;
}

export function TaskForm<T extends FieldValues>({
  form,
  onSubmit,
  children,
  currentEmployee,
  isPending,
}: TaskFormProps<T>) {
  const [availableRooms, setAvailableRooms] = React.useState<Rooms[]>([]);
  const [isLoadingRooms, setIsLoadingRooms] = React.useState(false);

  // Fetch data rooms saat component dimount
  React.useEffect(() => {
    const fetchAvailableRooms = async () => {
      setIsLoadingRooms(true);
      try {
        // Fetch rooms dengan filter user dan status active
        const response = await fetch('/api/data?table=rooms&limit=100&status=active&capacity=available');
        
        if (!response.ok) {
          throw new Error('Failed to fetch rooms');
        }
        
        const result = await response.json();
        // console.log('Rooms API Response:', result); // Debug log
        
        // Set rooms data langsung dari response
        setAvailableRooms(result.data || []);
        




      } catch (error) {
        console.error('Error fetching rooms:', error);
        // Anda bisa menambahkan toast notification untuk error handling
      } finally {
        setIsLoadingRooms(false);
      }
    };

    fetchAvailableRooms();
  }, []);






  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex overflow-y-scroll pt-6 md:pt-0 md:overflow-y-visible flex-col gap-4 px-0"
      >
        <main className="space-y-6 mb-6">
          <section className="space-y-10 border-b pb-8 pt-2 px-4 sm:px-6">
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
                   
                      placeholder="Employee name"
                      type="text"
                      
              {...field}
                    />
                  </FormControl>
                  <FormDescription>Your employee's full name.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
               defaultValue={currentEmployee?.nik as any }
              disabled={isPending}
              control={form.control}
              name={"nik" as FieldPath<T>}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={cn(isPending && "text-muted-foreground")}>NIK</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Employee NIK"
                      type="number"
              
            
                            {...field}
                    />
                  </FormControl>
                  <FormDescription >Your employee's NIK.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </section>
          
          <section className="space-y-10 px-4 sm:px-6">
            <header>
              <h1 className="text-lg font-semibold">Optional Fields</h1>
              <p className="text-sm text-muted-foreground">These are columns that do not need any value</p>
            </header>
            
            <section className="space-y-10">
              <FormField
                 defaultValue={currentEmployee?.email || undefined as any  }
                disabled={isPending}
                control={form.control}
                name={"email" as FieldPath<T>}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={cn(isPending && "text-muted-foreground")}>Email</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="email@example.com"
                        type="email"
                       
                      {...field}
                      />
                    </FormControl>
                    <FormDescription className="sr-only">Your employee's email.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                disabled={isPending}
                control={form.control}
                   defaultValue={currentEmployee?.address || undefined as any }
                name={"address" as FieldPath<T>}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={cn(isPending && "text-muted-foreground")}>Address</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Employee address"
                        className="resize-none"
               
                        {...field}
                      />
                    </FormControl>
                    <FormDescription className=" sr-only">You can add your employee's address</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

            {availableRooms.length > 0 &&  
             <FormField
                disabled={isPending || isLoadingRooms}
                control={form.control}
               defaultValue={currentEmployee?.roomId ? currentEmployee.roomId :  availableRooms.length > 0 ? availableRooms[0].id as any : undefined}
                name={"room" as FieldPath<T>} // atau "bedId" sesuai dengan field di database
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className={cn(isPending && "text-muted-foreground")}>Room</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            role="combobox"
                            disabled={isPending || isLoadingRooms}
                            className={cn(
                              "w-full justify-between",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {isLoadingRooms ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Loading rooms...
                              </>
                            ) : field.value ? (
                              availableRooms.find(
                                (room) => room.id === field.value
                              )?.name || "Room not found"
                            ) : (
                              "Select room"
                            )}
                            {!isLoadingRooms && (
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            )}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0">
                        <Command>
                          <CommandInput placeholder="Search room..." />
                          <CommandList>
                            <CommandEmpty>
                              {isLoadingRooms ? "Loading..." : "No room found."}
                            </CommandEmpty>
                            <CommandGroup>
                              {availableRooms.map((room) => (
                                <CommandItem
                                  value={room.name || `Room ${room.id}`}
                                  key={room.id}
                                  onSelect={() => {
                                    form.setValue("room" as FieldPath<T>,  room.id as any);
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
                    <FormDescription className=" sr-only">
                      {isLoadingRooms 
                        ? "Loading available rooms..." 
                        : availableRooms.length > 0 
                          ? "Select an available room for the employee." 
                          : "No rooms available at the moment."}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            }
             

              <FormField
                disabled={isPending}
                control={form.control}
                defaultValue={currentEmployee?.role || undefined as any}
                name={"role" as FieldPath<T>}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={cn(isPending && "text-muted-foreground")}>Role</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger disabled={isPending} className="capitalize">
                          <SelectValue placeholder="Select a role" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectGroup>
                          {employes.role.enumValues.map((item) => (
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
                          {employes.status.enumValues.map((item) => (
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
                  defaultValue={currentEmployee?.gender || undefined as any}
                name={"gender" as FieldPath<T>}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={cn(isPending && "text-muted-foreground")}>Gender</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger disabled={isPending} className="capitalize">
                          <SelectValue placeholder="Select a gender" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectGroup>
                          {employes.gender.enumValues.map((item) => (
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
                    <FormDescription className=" sr-only">The default value will be male</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                disabled={isPending}
                control={form.control}
                     defaultValue={currentEmployee?.birth || undefined as any}
                name={"birth" as FieldPath<T>}
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel className={cn(isPending && "text-muted-foreground")}>Date of birth</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            disabled={isPending}
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormDescription className=" sr-only">Your employee's date of birth</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField 
                disabled={isPending}
                control={form.control}
                     defaultValue={currentEmployee?.phone || undefined as any}
                name={"phone" as FieldPath<T>}
                render={({ field }) => (
                  <FormItem className="flex flex-col items-start">
                    <FormLabel className={cn(isPending && "text-muted-foreground")}>Phone number</FormLabel>
                    <FormControl className="w-full">
                      <PhoneInput
                        placeholder="Phone number"
                        {...field}
                        defaultCountry="ID"
                      />
                    </FormControl>
                    <FormDescription className=" sr-only">Enter your employee's phone number.</FormDescription>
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