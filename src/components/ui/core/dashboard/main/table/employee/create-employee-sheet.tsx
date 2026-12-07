"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader, Plus } from "lucide-react";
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

import { createEmploye } from "@/lib/action/employee-actions";
import type { CreateEmployeSchema,} from "@/lib/validations/employee-validations";
import { createEmployeSchema,  } from "@/lib/validations/employee-validations";
import { TaskForm  as EmployeeForm} from "./employee-form";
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


interface type    extends React.ComponentPropsWithRef<typeof Sheet> {
  trigger? : boolean
   availableRooms: availableRooms[] 

totalRooms : number
}

export function CreateTaskSheet({ trigger = false, totalRooms, availableRooms,  ...props }: type) {
  const [isPending, startTransition] = React.useTransition();
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isOpen = props.open ? open : internalOpen;
  const setIsOpen = props.onOpenChange || setInternalOpen;




 React.useEffect(() => {
    if (isPending && isSubmitting) {
      toast.loading("Create employee data...", {
        id: "employee-created"
      });
    } else if (!isPending && isSubmitting) {
      // This means transition completed successfully
      toast.success("employee created successfully", {
        id: "employee-created"
      });
      
      setIsSubmitting(false);
  setIsOpen(false)
     form.reset();
    }
  }, [isPending, isSubmitting, props]);

       const isDesktop = useMediaQuery("(min-width: 640px)");








  const form =   useForm< CreateEmployeSchema>({
    
     mode: "onSubmit",
  defaultValues: {
    name: "",
    email: "",
    nik: 0,
  },

    resolver: zodResolver(createEmployeSchema) as Resolver<CreateEmployeSchema>,
  }) 




  


  function onSubmit(input: CreateEmployeSchema) {
        setIsSubmitting(true);
    startTransition(async () => {
       try {  

         const { error } = await createEmploye(input);
   
             if (error) {
                    toast.error(error, { id: "employee-created" });
                    setIsSubmitting(false);
                    return;
                  }
          
      

      
       } catch (error) {
                     toast.error("Failed to create employee", { id: "employee-created" });
                     setIsSubmitting(false);
                   }
    });
  }




      
        if (isDesktop) {
  return (
    <Sheet open={isOpen as boolean} onOpenChange={setIsOpen} modal={true} >
    
      <SheetContent className="flex flex-col gap-6 overflow-y-scroll ">
        <SheetHeader className="text-left z-50  sm:px-7 space-y-1 bg-background  sticky top-0   p-4 border-b  ">
          <SheetTitle className=" text-lg">Add New <Button type="button"   variant={"outline"} className=" ml-2  px-2.5 text-base capitalize">Employee</Button> </SheetTitle>
          <SheetDescription className=" sr-only">
            Fill in the details below to create a new task
          </SheetDescription>
        </SheetHeader>
        <EmployeeForm  totalRooms={totalRooms} availableRooms={availableRooms!} isPending={isPending} form={form}  onSubmit={onSubmit}  isOpenaa={isOpen as boolean}>
          <SheetFooter className="gap-3 px-3 py-4 w-full flex-row justify-end  flex  border-t sm:space-x-0">
            

            <SheetClose disabled={isPending} asChild onClick={() => form.reset()}>
              <Button  disabled={isPending} type="button" className="  w-fit" size={"sm"} variant="outline">
                    {isPending && <Loader className="animate-spin" />}
                Cancel
              </Button>
            </SheetClose>
            <Button disabled={isPending} className="w-fit dark:bg-primary  dark:text-primary-foreground  bg-primary text-primary-foreground " size={"sm"}>
              {isPending && <Loader className="animate-spin" />}
              Add
            </Button>
            
          </SheetFooter>
        </EmployeeForm>
      </SheetContent>
    </Sheet>
  );
}


return(
     <Drawer open={isOpen as boolean} onOpenChange={setIsOpen} modal={true} >
         
      <DrawerContent className="flex flex-col  ">
        <DrawerHeader className="text-left sm:px-7 space-y-1 bg-background z-50     p-4 border-b  ">
        <DrawerTitle className=" text-xl">Add New <Button type="button"   variant={"outline"} className=" ml-2  px-2.5 text-base">Employee</Button> </DrawerTitle>

        
              <DrawerDescription className=" text-sm">
                             Fill in the details below to create a new task
                       </DrawerDescription>
          
        </DrawerHeader>


         <EmployeeForm totalRooms={totalRooms}   isOpenaa={isOpen as boolean}  availableRooms={availableRooms!} isPending={isPending} form={form}  onSubmit={onSubmit}>

        <DrawerFooter className="gap-3 px-3 py-4 w-full flex-row justify-end  flex  border-t sm:space-x-0">
             <DrawerClose disabled={isPending} asChild onClick={() => form.reset()}>
                            <Button  disabled={isPending} type="button" className="  w-fit" size={"sm"} variant="outline">
                                  {isPending && <Loader className="animate-spin" />}
                              Cancel
                            </Button>
                          </DrawerClose>
                          <Button disabled={isPending} className="w-fit dark:bg-primary  dark:text-primary-foreground  bg-primary text-primary-foreground " size={"sm"}>
                            {isPending && <Loader className="animate-spin" />}
                            Add
                          </Button>
        </DrawerFooter>
          </EmployeeForm>

      </DrawerContent>
    </Drawer>
)
}
