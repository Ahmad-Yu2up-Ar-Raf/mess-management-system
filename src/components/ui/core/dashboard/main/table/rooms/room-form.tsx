"use client";

import { Mess, Rooms, rooms } from "@/db/schema";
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
import { Building2, Check, LoaderIcon, Search } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/fragments/command";
import { useSearch } from "@/hooks/useSearch";
import { useLoadMore } from "@/hooks/useLoadMore";
import { Skeleton } from "@/components/ui/fragments/skeleton";

interface TaskFormProps<T extends FieldValues>
  extends Omit<React.ComponentPropsWithRef<"form">, "onSubmit"> {
  children: React.ReactNode;
  form: UseFormReturn<T>;
  onSubmit: (data: T) => void;
  isPending: boolean;
  isOpenaa?:  boolean | ((url?: string | URL, target?: string, features?: string) => WindowProxy | null);
  availableMess: Mess[];
  totalAvailableMess: number;
}

export function TaskForm<T extends FieldValues>({
  form,
  onSubmit,
  children,
  isOpenaa = false,
  availableMess,
  totalAvailableMess,
  isPending,
}: TaskFormProps<T>) {

  // Hooks for search and load more
  const { searchValue, handleInputChange, hasSearch, clearSearch, isLoading: isSearchLoading } = useSearch()
  const { loadMore, canLoadMore, isLoading: isLoadMoreLoading, currentPerPage , resetPerPage} = useLoadMore({
    initialPerPage: 3,
    incrementBy: 3,
    paramName: 'perPageAvailable'
  })

  // Local state for input display
  const [inputValue, setInputValue] = React.useState("")
  const [isOpen, setIsOpen] = React.useState(false)

  // Sync input value dengan search state
  React.useEffect(() => {
    setInputValue(searchValue)
  }, [searchValue])
   

  // Handle input change with form state update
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

  // Handle input change with immediate UI update
  const handleInputChangeLocal = React.useCallback((value: string) => {
    setInputValue(value) // Immediate UI update
    handleInputChange({ target: { value } } as React.ChangeEvent<HTMLInputElement>)
  }, [handleInputChange])

  // Handle load more
  const handleLoadMore = React.useCallback(async () => {
    if (!canLoadMore(availableMess.length, totalAvailableMess)) return
    await loadMore()
  }, [loadMore, canLoadMore, availableMess.length, totalAvailableMess])

  // Loading states
  const isAnyLoading = isSearchLoading || isLoadMoreLoading || isPending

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
                <FormItem>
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
              disabled={isPending}
              control={form.control}
            
              name={"mess" as FieldPath<T>}
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel className={cn(isPending && "text-muted-foreground")}>Mess</FormLabel>
                  <Popover open={isOpen} onOpenChange={setIsOpen}>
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
                            )?.name || "Mess not found"
                          ) : (
                            "Select mess"
                          )}
                          {isAnyLoading && (
                            <LoaderIcon className="ml-2 h-4 w-4 animate-spin" />
                          )}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command shouldFilter={false}>
                       
                          <CommandInput 
                          isLoading={isSearchLoading}
                            value={inputValue}
                            onValueChange={handleInputChangeLocal}
                            placeholder="Search mess..."
                            className="flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                          />
                                             <CommandList  className="max-h-72 overflow-y-auto"
  style={{ 
    WebkitOverflowScrolling: 'touch',
    overscrollBehavior: 'contain'
  }}>
                          <CommandEmpty>
                            {isSearchLoading ? "Searching..." : "No mess found"}
                          </CommandEmpty>
                      
                          {!isSearchLoading && (

     <>
                            <CommandGroup>
                              {availableMess.map((room) => (
                                <CommandItem
                                  value={room.name || `Mess ${room.id}`}
                                  key={room.id}
                                  onSelect={() => {
                                    form.setValue("mess" as FieldPath<T>, room.id as any);
                                    setIsOpen(false);
                                  }}
                                  className="flex justify-between items-center"
                                >
                                  <div className="flex gap-3 items-center">
                                    <Building2 className="size-4 text-accent-foreground" />
                                    {room.name || `Mess ${room.id}`}
                                  </div>
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      room.id === field.value
                                        ? "opacity-100"
                                        : "opacity-0"
                                    )}
                                  />
                                </CommandItem>
                              ))}
                            </CommandGroup>
                      
                          
                          {/* Load More Button */}
                          {availableMess.length < totalAvailableMess && !hasSearch && (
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
                        )}
                        </CommandList>
                    
                      </Command>
                    </PopoverContent>
                  </Popover>
                  <FormDescription>
                    {availableMess.length > 0 
                      ? "In which mess is this room located?" 
                      : "No mess available at the moment."}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
            
              disabled={isPending}
              control={form.control}
              name={"capacityEmployee" as FieldPath<T>}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={cn(isPending && "text-muted-foreground")}>Capacity Employee</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Capacity Room"
                      type="number"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>Capacity Employee of the rooms.</FormDescription>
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
            
                name={"deskripcion" as FieldPath<T>}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={cn(isPending && "text-muted-foreground")}>Deskripcion</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Mess deskripcion"
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription className="sr-only">You can add your mess location</FormDescription>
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
                    <FormDescription className="sr-only">The default value will be active</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                disabled={isPending}
                control={form.control}
            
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
                    <FormDescription className="sr-only">The default value will be mixture</FormDescription>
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