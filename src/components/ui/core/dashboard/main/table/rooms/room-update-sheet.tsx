"use client";

import type { Mess } from "@/db/schema";
import type { RoomsColumType } from "@/types";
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
  task: RoomsColumType | null;
  availableMess: Mess[]

    totalCount: number;

}

export function UpdateTaskSheet({ task, availableMess, totalCount, ...props }: UpdateTaskSheetProps) {
  const [isPending, startTransition] = React.useTransition();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<UpdateRoomsSchema>({
    mode: "onSubmit",
    resolver: zodResolver(updateRoomsSchema) as Resolver<UpdateRoomsSchema>,
    defaultValues: {
      name: task?.name || "",
      type: task?.type || "mixture",
      mess: task?.meesId || 0,
      capacityEmployee: task?.capacity || 1,
      deskripcion: task?.deskripcion || "",
      status: task?.status,
    },
  });

  React.useEffect(() => {
    if (task) {
      form.reset({
        name: task.name || "",
        type: task.type || "mixture",
        mess: task.meesId || 0,
        capacityEmployee: task.capacity || 1,
        deskripcion: task.deskripcion || "",
        status: task.status,
      });
    }
  }, [task, form]);

  const currentMess = task?.mess;
  const messOptions =
    currentMess && !availableMess.some((m) => m.id === currentMess.id)
      ? [...availableMess, currentMess]
      : availableMess;

  React.useEffect(() => {
    if (isPending && isSubmitting) {
      toast.loading("Updating room data...", {
        id: "room-updated"
      });
    } else if (!isPending && isSubmitting) {
      // This means transition completed successfully
      toast.success("Room updated successfully", {
        id: "room-updated"
      });
      
      setIsSubmitting(false);
      props.onOpenChange?.(false);
    }
  }, [isPending, isSubmitting, props]);

  function onSubmit(input: UpdateRoomsSchema) {
    if (!task) {
      toast.error("Task data not found");
      return;
    }

    setIsSubmitting(true);
    startTransition(async () => {
      try {
        const { error } = await updateRoom({
          id: task.id,
          ...input,
        });

        if (error) {
          toast.error(error, { id: "room-updated" });
          setIsSubmitting(false);
          return;
        }

        // Reset form only on success
        form.reset(input);
        // Success toast and modal close will be handled by useEffect
        
      } catch (error) {
        toast.error("Failed to update room", { id: "room-updated" });
        setIsSubmitting(false);
      }
    });
  }

  const isDesktop = useMediaQuery("(min-width: 640px)");

  if (isDesktop) {
    return (
      <Sheet {...props} modal={true}>
        <SheetContent className="flex flex-col gap-6 overflow-y-scroll">
          <SheetHeader className="text-left sm:px-7 space-y-1 bg-background sticky top-0 z-50 p-4 border-b">
            <SheetTitle className="text-lg">
              Update
              <Button type="button" variant={"outline"} className="ml-2 px-2.5 text-base">
                {task?.name}
              </Button>
            </SheetTitle>
            <SheetDescription className="sr-only">
              Fill in the details below to update the task
            </SheetDescription>
          </SheetHeader>
          <TaskForm
          totalAvailableMess={totalCount}
            form={form}
            onSubmit={onSubmit}
            isPending={isPending}
            availableMess={messOptions}
           isOpenaa={props.open}
          >
            <SheetFooter className="gap-3 px-3 py-4 w-full flex-row justify-end flex border-t sm:space-x-0">
              <SheetClose disabled={isPending} asChild onClick={() => form.reset()}>
                <Button disabled={isPending} type="button" className="w-fit" size={"sm"} variant="outline">
                  {isPending && <Loader className="animate-spin" />}
                  Cancel
                </Button>
              </SheetClose>
              <Button disabled={isPending} className="w-fit dark:bg-primary dark:text-primary-foreground bg-primary text-primary-foreground" size={"sm"}>
                {isPending && <Loader className="animate-spin" />}
                Update
              </Button>
            </SheetFooter>
          </TaskForm>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Drawer {...props} modal={true}>
      <DrawerContent className="flex flex-col">
        <DrawerHeader className="text-left sm:px-7 space-y-1 bg-background z-50 p-4 border-b">
          <DrawerTitle className="text-xl">
            Update
            <Button type="button" variant={"outline"} className="ml-2 px-2.5 text-base">
              {task?.name}
            </Button>
          </DrawerTitle>
          <DrawerDescription className="text-sm">
            Fill in the details below to update the task
          </DrawerDescription>
        </DrawerHeader>
        <TaskForm
         totalAvailableMess={totalCount}
          form={form}
          onSubmit={onSubmit}
          isPending={isPending}
          availableMess={messOptions}
        isOpenaa={props.open}
        >
          <DrawerFooter  className="gap-3 px-3 py-4 w-full flex-row justify-end flex border-t sm:space-x-0">
            <DrawerClose disabled={isPending} asChild onClick={() => form.reset()}>
              <Button disabled={isPending} type="button" className="w-fit" size={"sm"} variant="outline">
                {isPending && <Loader className="animate-spin" />}
                Cancel
              </Button>
            </DrawerClose>
            <Button disabled={isPending} className="w-fit dark:bg-primary dark:text-primary-foreground bg-primary text-primary-foreground" size={"sm"}>
              {isPending && <Loader className="animate-spin" />}
              Update
            </Button>
          </DrawerFooter>
        </TaskForm>
      </DrawerContent>
    </Drawer>
  );
}