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
import { CalendarIcon, Check, ChevronsUpDown, DoorOpen, Loader2, LoaderIcon, Search } from "lucide-react";
import { Calendar } from "@/components/ui/fragments/calendar";
import { format } from "date-fns";
import { PhoneInput } from "@/components/ui/fragments/phone-input";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/fragments/command";

import { availableRooms } from "@/types";
import { useSearch } from "@/hooks/useSearch";
import { useLoadMore } from "@/hooks/useLoadMore";



interface TaskFormProps<T extends FieldValues>
  extends Omit<React.ComponentPropsWithRef<"form">, "onSubmit"> {
  children: React.ReactNode;
  form: UseFormReturn<T>;
  onSubmit: (data: T) => void;
  isPending: boolean;
  isOpenaa?: boolean;
   availableRooms: availableRooms[]
  totalRooms: number
}

export function TaskForm<T extends FieldValues>({
  form,
  onSubmit,
  children,
isOpenaa,
  isPending,
  availableRooms,
totalRooms
}: TaskFormProps<T>) {


// Hooks for search and load more
  const { 
     searchValue, 
     currentInputValue,
     handleInputChange, 
     hasSearch, 
     clearSearch, 
     isLoading: isSearchLoading,
     isTyping,
     isPending: isSearchPending,
     isSearchSynced,
     syncInput
   } = useSearch()
 
   const { 
     loadMore, 
     canLoadMore, 
     isLoading: isLoadMoreLoading, 
     currentPerPage, 
     resetPerPage 
   } = useLoadMore({
     initialPerPage: 3,
     incrementBy: 3,
     paramName: 'perPageAvailable'
   })
  const [isOpen, setIsOpen] = React.useState(false)
  // Local state for input display
  const [inputValue, setInputValue] = React.useState("")



React.useEffect(() => {
   
    if (!isOpenaa ) {
    if(hasSearch){
      clearSearch()
    }
    if (currentPerPage > 3) {

resetPerPage() 
    }
  }
  },[isOpenaa])

  // Sync input value dengan search state
  React.useEffect(() => {
    setInputValue(searchValue)
  }, [searchValue])

  // Handle input change with immediate UI update
  const handleInputChangeLocal = React.useCallback((value: string) => {
    handleInputChange({ target: { value } } as React.ChangeEvent<HTMLInputElement>)
  }, [handleInputChange])

  // Handle load more
  const handleLoadMore = React.useCallback(async () => {
    if (!canLoadMore(availableRooms.length, totalRooms)) return
    await loadMore()
  }, [loadMore, canLoadMore, availableRooms.length, totalRooms])

  // Loading states
 const isAnyLoading = isSearchLoading || isLoadMoreLoading || !isSearchSynced


  const getMessLoadingMessage = React.useCallback(() => {
    if (isTyping && !isSearchSynced) return "Searching..."
    if (isSearchPending) return "Processing search..."
    if (isLoadMoreLoading) return "Loading more..."
    if (isSearchLoading && !isSearchSynced) return "Updating results..."
    return null
  }, [isTyping, isSearchSynced, isSearchPending, isLoadMoreLoading, isSearchLoading])
  const messLoadingMessage = getMessLoadingMessage()
 const totalRoomsAllMes = React.useMemo(() => {
  
   return availableRooms.reduce((total, mess) => total + mess.room.length, 0)
  },
  [availableRooms]
  );
 const getResultsInfo = React.useCallback(() => {
    if (isAnyLoading) return ""
    if (hasSearch && availableRooms.length === 0) return " (No results)"
    if (hasSearch) return ` (${availableRooms.length} found)`
    return ` (${availableRooms.length} available)`
  }, [isAnyLoading, hasSearch, availableRooms.length])

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex overflow-y-scroll pt-6 md:pt-0 md:overflow-y-visible flex-col gap-4 px-0"
      >
        <main className="space-y-6 mb-6">
          <section className="space-y-10 border-b pb-8 pt-2 px-4 sm:px-7">
            <FormField
              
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
    
      name={"room" as FieldPath<T>}
      render={({ field }) => (
                  <FormItem className="flex flex-col items-start">
                        <FormLabel className={cn(isPending && "text-muted-foreground")}>
                                    Rooms
                                      {/* More accurate loading indicator */}
                                      {isAnyLoading && (
                                        <span className="ml-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
                                          <LoaderIcon className="h-3 w-3 animate-spin" />
                                          {messLoadingMessage}
                                        </span>
                                      )}
                                      {/* Show results count when not loading */}
                                      <span className="text-xs sr-only text-muted-foreground">
                                        {getResultsInfo()}
                                      </span>
                                    </FormLabel>
                        <FormControl className=" w-full">
                    <Popover open={isOpen} onOpenChange={setIsOpen}>
                      <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            disabled={isPending }
                            className={cn(
                              "w-full justify-between",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            { field.value ? (
                              (() => {
                                const found = availableRooms
                                  .flatMap((room) => room.room)
                                  .find((item) => item.id === field.value);
                                return found?.name || "Room not found";
                              })()
                            ) : (
                              "Select room"
                            )}
                              {isAnyLoading && (
                            <LoaderIcon className="ml-2 sr-only h-4 w-4 animate-spin" />
                          )}


                                 {!isAnyLoading && (
                                                      <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                    )}
                          </Button>
                      
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0">
                 <Command shouldFilter={false}>
                                   <div className="relative">
                                     <CommandInput 
                                     isLoading={isTyping || !isSearchSynced }
                                       value={currentInputValue}
                                       onValueChange={handleInputChangeLocal}
                                       placeholder="Search rooms..."
                                       className="flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                                     />
                                     {/* More accurate search loading indicator */}
                                     {/* {(isTyping || !isSearchSynced) && (
                                       <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                         <LoaderIcon className="h-4 w-4 animate-spin text-muted-foreground" />
                                       </div>
                                     )} */}
                                   </div>
                <CommandList 
  className="max-h-72 overflow-y-auto"
  style={{ 
    WebkitOverflowScrolling: 'touch',
    overscrollBehavior: 'contain'
  }}
>
                          

                          
                            <CommandEmpty>
                         {isSearchLoading ? "Searching..." : "No rooms found"}
                            </CommandEmpty>
                            {!isSearchLoading && (
<>
    {availableRooms.map((room, i) => {
                                    const isLast = availableRooms.length === i + 1
                              return(
                                  <React.Fragment key={i}>

                            <CommandGroup heading={room.mess} >
                              {room.room.map((item, i) => (

                                <CommandItem
                                  value={item.name || `Room ${item.id}`}
                                  key={item.id}
                                  onSelect={() => {
                                    form.setValue("room" as FieldPath<T>,  item.id as any);
                                      setIsOpen(false);
                                
                                  }}
                                  className=" flex justify-between items-center"
                                >
                                <div className=" flex  gap-3 items-center">
   <DoorOpen className=" size-4 text-accent-foreground" />
                                  {item.name || `Room ${item.id}`}
                                </div>
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      item.id === field.value
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                </CommandItem>
                              ))}
                            </CommandGroup>
                            {!isLast && <CommandSeparator/>}
                                  </React.Fragment>
                              )})}
               {totalRoomsAllMes <  totalRooms && !hasSearch && (
                                        <>
                                          <CommandSeparator />
                                          <CommandGroup>
                                            <CommandItem
                                              onSelect={handleLoadMore}
                                              className="justify-center text-center"
                                              disabled={isLoadMoreLoading}
                                            >
                                              {isLoadMoreLoading ? (
                                                <div className="flex items-center gap-2">
                                                  <LoaderIcon className="h-4 w-4 animate-spin" />
                                                  Loading more...
                                                </div>
                                              ) : (
                                                `Load More `
                                              )}
                                            </CommandItem>
                                          </CommandGroup>
                                        </>
                                      )}
</>
                            )
                            
                            
                            
                            }
                          
                 
                          </CommandList>
                   
                        </Command>
                      </PopoverContent>
                    </Popover>
                      </FormControl>
                    <FormDescription>
                      {availableRooms.length > 0 
                          ? "Select an available room for the employee." 
                          : "No rooms available at the moment."}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
                 
  
              
      
            


      <FormField
            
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



           
                      <FormField 
                disabled={isPending}
                control={form.control}
                 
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


              
              <FormField
             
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

          

              <FormField
                disabled={isPending}
                control={form.control}
        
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
      className="rounded-md border shadow-sm"
      captionLayout="dropdown"
    />

                      </PopoverContent>
                    </Popover>
                    <FormDescription className=" sr-only">Your employee's date of birth</FormDescription>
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