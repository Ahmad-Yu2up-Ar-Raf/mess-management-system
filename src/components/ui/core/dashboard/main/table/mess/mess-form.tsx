"use client";

import { employes, mess } from "@/db/schema";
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

import { cn } from "@/lib/utils";
import { UpdateMessSchema } from "@/lib/validations/mess-validations";



interface TaskFormProps<T extends FieldValues>
  extends Omit<React.ComponentPropsWithRef<"form">, "onSubmit"> {
  children: React.ReactNode;
  form: UseFormReturn<T>;
  onSubmit: (data: T) => void;
  isPending: boolean;
   currentEmployee?: UpdateMessSchema;
}

export function TaskForm<T extends FieldValues>({
  form,
  onSubmit,
  children,
  currentEmployee,
  isPending,
}: TaskFormProps<T>) {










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
               defaultValue={currentEmployee?.capacityRoom as any }
              disabled={isPending}
              control={form.control}
              name={"capacityRoom" as FieldPath<T>}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={cn(isPending && "text-muted-foreground")}>Capacity Room </FormLabel>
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
          </section>
          
          <section className="space-y-10 px-4 sm:px-6">
            <header>
              <h1 className="text-lg font-semibold">Optional Fields</h1>
              <p className="text-sm text-muted-foreground">These are columns that do not need any value</p>
            </header>
            
            <section className="space-y-10">
        

              <FormField
                disabled={isPending}
                control={form.control}
                   defaultValue={currentEmployee?.location || undefined as any }
                name={"location" as FieldPath<T>}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className={cn(isPending && "text-muted-foreground")}>Location</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Mess located"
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
                          {mess.type.enumValues.map((item) => (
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
                  defaultValue={currentEmployee?.capacity_status || undefined as any}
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
                          {mess.statusCapacity.enumValues.map((item) => (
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