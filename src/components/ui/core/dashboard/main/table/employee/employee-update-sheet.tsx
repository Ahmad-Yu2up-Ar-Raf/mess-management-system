"use client";

import type { Employes, Rooms } from "@/db/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader } from "lucide-react";
import * as React from "react";
import { useForm, type Resolver } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/fragments/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/fragments/sheet";

import { updateEmploye } from "@/lib/action/employee-actions";
import { type  UpdateEmployeSchema, updateEmployeSchema } from "@/lib/validations/employee-validations";
import { TaskForm } from "./employee-form";
import { useMediaQuery } from "@/hooks/use-media-query";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,

} from "@/components/ui/fragments/drawer";
import { availableRooms } from "@/types";
interface UpdateTaskSheetProps
  extends React.ComponentPropsWithRef<typeof Sheet> {
  task: Employes | null;
   availableRooms: availableRooms[]
   
    totalRooms: number
}

export function UpdateTaskSheet({ task, availableRooms, totalRooms, ...props }: UpdateTaskSheetProps) {
const [isPending, startTransition] = React.useTransition();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<UpdateEmployeSchema>({
         mode: "onSubmit",
    resolver: zodResolver(updateEmployeSchema) as Resolver<UpdateEmployeSchema>,
    defaultValues: {
        birth: task?.birth ? new Date(task?.birth) : undefined,
      address: task?.address ? task.address :  "",
      email: task?.email ? task.email : "",
      nik: task?.nik!  ,
      phone: task?.phone ? task.phone  : undefined ,
      room: task?.roomId ? task.roomId : undefined,
      name: task?.name ?? task?.name,
      role: task?.role,
      gender: task?.gender,
      status: task?.status,
    
    },
  });

React.useEffect(() => {
    if (task) {
      form.reset({
            birth: task?.birth ? new Date(task?.birth) : undefined,
      address: task?.address ? task.address :  "",
      email: task?.email ? task.email :  "",
      phone: task?.phone ? task.phone  : undefined ,
      room: task?.roomId ? task.roomId : undefined,
    name: task?.name ?? task?.name,
      role: task?.role,
            nik: task?.nik!  ,
      gender: task?.gender,
      status: task?.status,
  
      });
    }
  }, [task, form]);


  React.useEffect(() => {
    
    if (isPending && isSubmitting) {
      toast.loading("Updating employee data...", {
        id: "employee-updated"
      });
    } else if (!isPending && isSubmitting) {
      // This means transition completed successfully
      toast.success("employee updated successfully", {
        id: "employee-updated"
      });
      
      setIsSubmitting(false);
      props.onOpenChange?.(false);
    }
  }, [isPending, isSubmitting, props]);

  function onSubmit(input: UpdateEmployeSchema) {
       if (!task) {
          toast.error("Task data not found");
          return;
        }
    
        setIsSubmitting(true);
    startTransition(async () => {
         try {

      
           const { error } = await updateEmploye({
             id: task.id,
             ...input,
           });
     
           if (error) {
                    toast.error(error, { id: "employee-updated" });
                    setIsSubmitting(false);
                    return;
                  }
     
           form.reset(input);
      
         } catch (error) {
                 toast.error("Failed to update employee", { id: "employee-updated" });
                 setIsSubmitting(false);
               }
    });
  }



      const isDesktop = useMediaQuery("(min-width: 640px)");

      if (isDesktop) {
        
        return (
          <Sheet {...props} modal={true}>
            <SheetContent className="flex flex-col gap-6 overflow-y-scroll">
               <SheetHeader className="text-left sm:px-7 z-50  space-y-1 bg-background  sticky top-0   p-4 border-b  ">
                       <SheetTitle className=" text-lg">Update<Button type="button"   variant={"outline"} className=" ml-2  px-2.5 text-base">{task?.name}</Button> </SheetTitle>
                       <SheetDescription className=" sr-only">
                         Fill in the details below to update the task
                       </SheetDescription>
                     </SheetHeader>
              <TaskForm<UpdateEmployeSchema>   form={form} onSubmit={onSubmit} isOpenaa={props.open}  isPending={isPending}  availableRooms={availableRooms} totalRooms={totalRooms} >
                <SheetFooter className="gap-3 px-3 py-4 w-full flex-row justify-end  flex  border-t sm:space-x-0">
                          
              
                          <SheetClose disabled={isPending} asChild onClick={() => form.reset()}>
                            <Button  disabled={isPending} type="button" className="  w-fit" size={"sm"} variant="outline">
                                  {isPending && <Loader className="animate-spin" />}
                              Cancel
                            </Button>
                          </SheetClose>
                          <Button disabled={isPending} className="w-fit dark:bg-primary  dark:text-primary-foreground  bg-primary text-primary-foreground " size={"sm"}>
                            {isPending && <Loader className="animate-spin" />}
                          Update
                          </Button>
                          
                        </SheetFooter>
              </TaskForm>
            </SheetContent>
          </Sheet>
        );
      }



      return(
          <Drawer   {...props} modal={true}>

      <DrawerContent className="flex flex-col  ">
        <DrawerHeader className="text-left z-50  sm:px-7 space-y-1 bg-background    p-4 border-b  ">
        <DrawerTitle className=" text-xl">Update<Button type="button"   variant={"outline"} className=" ml-2  px-2.5 text-base">{task?.name}</Button> </DrawerTitle>

        
              <DrawerDescription className=" text-sm">
                         Fill in the details below to update the task
                       </DrawerDescription>
          
        </DrawerHeader>
          <TaskForm<UpdateEmployeSchema>   form={form} onSubmit={onSubmit} isOpenaa={props.open} isPending={isPending} availableRooms={availableRooms} totalRooms={totalRooms}  >

        <DrawerFooter className="gap-3 px-3 py-4 w-full flex-row justify-end  flex  border-t sm:space-x-0">
             <DrawerClose disabled={isPending} asChild onClick={() => form.reset()}>
                            <Button  disabled={isPending} type="button" className="  w-fit" size={"sm"} variant="outline">
                                  {isPending && <Loader className="animate-spin" />}
                              Cancel
                            </Button>
                          </DrawerClose>
                          <Button disabled={isPending} className="w-fit dark:bg-primary  dark:text-primary-foreground  bg-primary text-primary-foreground " size={"sm"}>
                            {isPending && <Loader className="animate-spin" />}
                      Update
                          </Button>
        </DrawerFooter>
          </TaskForm>
      </DrawerContent>
    </Drawer>
      )
}