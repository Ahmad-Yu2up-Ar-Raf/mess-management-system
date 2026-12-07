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
import { Building2, Check, LoaderIcon, Search, Wifi } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/fragments/command";
import { useSearch } from "@/hooks/useSearch";
import { useLoadMore } from "@/hooks/useLoadMore";

interface TaskFormProps<T extends FieldValues>
  extends Omit<React.ComponentPropsWithRef<"form">, "onSubmit"> {
  children: React.ReactNode;
  form: UseFormReturn<T>;
  onSubmit: (data: T) => void;
  isPending: boolean;
  isOpenaa?: boolean | ((url?: string | URL, target?: string, features?: string) => WindowProxy | null);
  availableMess: Array<Pick<Mess, "id" | "name">>;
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

  // Enhanced search with accurate loading states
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
  const [dataVersion, setDataVersion] = React.useState(0)

  // Track when availableMess data actually changes
  React.useEffect(() => {
    setDataVersion(prev => prev + 1)
  }, [availableMess.length, JSON.stringify(availableMess.map(m => m.id))])

  // Reset when form closes
  React.useEffect(() => {
    if (!isOpenaa) {
      if (hasSearch) {
        clearSearch()
      }
      if (currentPerPage > 3) {
        resetPerPage()
      }
    }
  }, [isOpenaa, hasSearch, clearSearch, currentPerPage, resetPerPage])

  // Handle input change - use the search hook directly
  const handleInputChangeLocal = React.useCallback((value: string) => {
    handleInputChange({ target: { value } } as React.ChangeEvent<HTMLInputElement>)
  }, [handleInputChange])

  // Handle load more with better loading tracking
  const handleLoadMore = React.useCallback(async () => {
    if (!canLoadMore(availableMess.length, totalAvailableMess)) return
    await loadMore()
  }, [loadMore, canLoadMore, availableMess.length, totalAvailableMess])

  // More accurate loading state detection
  const getMessLoadingMessage = React.useCallback(() => {
    if (isTyping && !isSearchSynced) return "Searching..."
    if (isSearchPending) return "Processing search..."
    if (isLoadMoreLoading) return "Loading more..."
    if (isSearchLoading && !isSearchSynced) return "Updating results..."
    return null
  }, [isTyping, isSearchSynced, isSearchPending, isLoadMoreLoading, isSearchLoading])

  const messLoadingMessage = getMessLoadingMessage()

  // Determine if any mess-related loading is happening - more accurate
  const isMessDataLoading = isSearchLoading || isLoadMoreLoading || !isSearchSynced

  // Show results count for better UX
  const getResultsInfo = React.useCallback(() => {
    if (isMessDataLoading) return ""
    if (hasSearch && availableMess.length === 0) return " (No results)"
    if (hasSearch) return ` (${availableMess.length} found)`
    return ` (${availableMess.length} available)`
  }, [isMessDataLoading, hasSearch, availableMess.length])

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
            
            {/* Enhanced Mess Field with Loading Indicators */}
            <FormField
              disabled={isPending}
              control={form.control}
              name={"mess" as FieldPath<T>}
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel className={cn(isPending && "text-muted-foreground")}>
                    Mess
                    {/* More accurate loading indicator */}
                    {isMessDataLoading && (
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
                  
                  <Popover open={isOpen} onOpenChange={setIsOpen}>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          disabled={isPending}
                          className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground",
                            isMessDataLoading && "opacity-70"
                          )}
                        >
                          {field.value ? (
                            availableMess.find(
                              (mess) => mess.id === field.value
                            )?.name || "Mess not found"
                          ) : isMessDataLoading ? (
                            <span className="flex items-center gap-2">
                              <LoaderIcon className="h-4 w-4 animate-spin" />
                              {messLoadingMessage || "Loading mess..."}
                            </span>
                          ) : (
                            "Select mess"
                          )}
                          
                          {!isMessDataLoading && (
                            <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          )}
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    
                    <PopoverContent className="w-full p-0">
                      <Command shouldFilter={false}>
                        <div className="relative">
                          <CommandInput 
                          isLoading={isTyping || !isSearchSynced }
                            value={currentInputValue}
                            onValueChange={handleInputChangeLocal}
                            placeholder="Search mess..."
                            className="flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                          />
                          {/* More accurate search loading indicator */}
                          {/* {(isTyping || !isSearchSynced) && (
                            <div className="absolute right-2 top-1/2 -translate-y-1/2">
                              <LoaderIcon className="h-4 w-4 animate-spin text-muted-foreground" />
                            </div>
                          )} */}
                        </div>
                        
                        <CommandList className="max-h-72 overflow-y-auto">
                          <CommandEmpty>
                            {isMessDataLoading ? (
                              <div className="flex items-center justify-center gap-2 py-4">
                                <LoaderIcon className="h-4 w-4 animate-spin" />
                                <span>
                                  {isTyping ? "Searching..." : 
                                   !isSearchSynced ? "Updating results..." : 
                                   "Loading..."}
                                </span>
                              </div>
                            ) : hasSearch ? (
                              <div className="py-4 text-center">
                                <p className="text-sm text-muted-foreground">
                                  No mess found for "{searchValue}"
                                </p>
                              </div>
                            ) : (
                              "No mess found"
                            )}
                          </CommandEmpty>
                      
                          {!isMessDataLoading && (
                            <>
                              <CommandGroup>
                                {availableMess.map((mess) => (
                                  <CommandItem
                                    value={mess.name || `Mess ${mess.id}`}
                                    key={mess.id}
                                    onSelect={() => {
                                      form.setValue("mess" as FieldPath<T>, mess.id as any);
                                      setIsOpen(false);
                                    }}
                                    className="flex justify-between items-center"
                                  >
                                    <div className="flex gap-3 items-center">
                                      <Building2 className="size-4 text-accent-foreground" />
                                      <div className="flex flex-col">
                                        <span>{mess.name || `Mess ${mess.id}`}</span>
                                        {/* Show highlight if this matches search */}
                                        {hasSearch && mess.name?.toLowerCase().includes(searchValue.toLowerCase()) && (
                                          <span className="text-xs text-muted-foreground">
                                            Matches search
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <Check
                                      className={cn(
                                        "mr-2 h-4 w-4",
                                        mess.id === field.value
                                          ? "opacity-100"
                                          : "opacity-0"
                                      )}
                                    />
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                          
                              {/* Load More with better loading state */}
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
                                          Loading more mess...
                                        </div>
                                      ) : (
                                        <div className="text-center">
                                          <p>Load More</p>
                                          <p className="text-xs sr-only text-muted-foreground">
                                            Showing {availableMess.length} of {totalAvailableMess}
                                          </p>
                                        </div>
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
                    {availableMess.length > 0 ? (
                      <>
                        In which mess is this room located?
                        {isMessDataLoading && (
                          <span className="text-blue-600 dark:text-blue-400"> (Updating...)</span>
                        )}
                        {hasSearch && !isMessDataLoading && (
                          <span className="text-green-600 dark:text-green-400">
                            {` Found ${availableMess.length} result${availableMess.length !== 1 ? 's' : ''} for "${searchValue}"`}
                          </span>
                        )}
                      </>
                    ) : isMessDataLoading ? (
                      <span className="text-blue-600 dark:text-blue-400">Loading available mess...</span>
                    ) : hasSearch ? (
                      <span className="text-amber-600 dark:text-amber-400">
                        No mess found for "{searchValue}". Try a different search term.
                      </span>
                    ) : (
                      "No mess available at the moment."
                    )}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Rest of your form fields remain the same */}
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
          
          {/* Optional fields section - same as before */}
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
                    <FormLabel className={cn(isPending && "text-muted-foreground")}>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Room description"
                        className="resize-none"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription className="sr-only">You can add room description</FormDescription>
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
                          <SelectValue placeholder="Select a room type" />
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