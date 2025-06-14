"use client";

import type {   Mess, Rooms } from "@/db/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader } from "lucide-react";
import * as React from "react";
import { useForm } from "react-hook-form";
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



import { TaskForm } from "./room-form";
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

import { updateRoomsSchema, type UpdateRoomsSchema } from "@/lib/validations/rooms-validations";
import { updateRoom } from "@/lib/action/rooms-actions";
interface UpdateTaskSheetProps
  extends React.ComponentPropsWithRef<typeof Sheet> {
  task: Rooms | null;
  availableMess: Mess[]
}

export function UpdateTaskSheet({ task, availableMess, ...props }: UpdateTaskSheetProps) {
  const [isPending, startTransition] = React.useTransition();

  const form = useForm<UpdateRoomsSchema>({
    mode: "onSubmit",
    resolver: zodResolver(updateRoomsSchema),
    defaultValues: {
      name: task?.name!,
      capacityEmployee: task?.capacity!,
      status: task?.status!,
      type: task?.type!,
      capacity_status: task?.statusCapacity,
      deskripcion: task?.deskripcion!,
    mess: task?.meesId
    },
  });


React.useEffect(() => {
    if (task) {
      form.reset({
   name: task?.name!,
      capacityEmployee: task?.capacity!,
      status: task?.status!,
      type: task?.type!,
      capacity_status: task?.statusCapacity,
      deskripcion: task?.deskripcion!,
          mess: task?.meesId
      });
    }
  }, [task, form]);


  function onSubmit(input: UpdateRoomsSchema) {
    startTransition(async () => {
      if (!task) return;

      const { error } = await updateRoom({
        id: task.id,
        ...input,
      });

      if (error) {
        toast.error(error);
        return;
      }

      form.reset(input);
      props.onOpenChange?.(false);
      toast.success("Room updated");
    });
  }



      const isDesktop = useMediaQuery("(min-width: 640px)");

      if (isDesktop) {
        
        return (
          <Sheet {...props}   modal={true}>
            <SheetContent  className="flex flex-col gap-6 overflow-y-scroll">
               <SheetHeader className="text-left sm:px-7 space-y-1 bg-background  sticky top-0   z-50  p-4 border-b  ">
                       <SheetTitle className=" text-lg">Update<Button type="button"   variant={"outline"} className=" ml-2  px-2.5 text-base">{task?.name}</Button> </SheetTitle>
                       <SheetDescription className=" sr-only">
                         Fill in the details below to update the task
                       </SheetDescription>
                     </SheetHeader>
              <TaskForm<UpdateRoomsSchema>   form={form} onSubmit={onSubmit} isPending={isPending} availableMess={availableMess} currentEmployee={task as any}>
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
          <Drawer {...props}   modal={true}>

      <DrawerContent className="flex flex-col  ">
        <DrawerHeader className="text-left sm:px-7 space-y-1 bg-background  z-50    p-4 border-b  ">
        <DrawerTitle className=" text-xl">Update<Button type="button"   variant={"outline"} className=" ml-2  px-2.5 text-base">{task?.name}</Button> </DrawerTitle>

        
              <DrawerDescription className=" text-sm">
                         Fill in the details below to update the task
                       </DrawerDescription>
          
        </DrawerHeader>
          <TaskForm<UpdateRoomsSchema>  form={form} onSubmit={onSubmit} isPending={isPending} availableMess={availableMess} currentEmployee={task as any} >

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