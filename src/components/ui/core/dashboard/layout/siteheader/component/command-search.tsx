

import * as React from "react"
import {
  

  Search,
  Building2,
  BriefcaseBusiness,
  Settings2,
  LucideIcon,
  DoorOpen,
  LayoutDashboardIcon,
  
} from "lucide-react"

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,

} from "@/components/ui/fragments/command"
import Link from "next/link"
interface type {
  open: boolean
   setOpen: (open: boolean) => void
}
export function CommandDialogDemo({ 
  open = false,
  setOpen
}: type) {
  


 



interface item {
  title : string
  url : string
  icon : LucideIcon
}


interface type {
  title? : string
  items? : item[]
}


  
const searchData : type[] = [
{ 
  title: "page",
  items: [
    {
      title: "Dashboard",
      url: "/dashboard/",
      icon: LayoutDashboardIcon,
    },
    {
      title: "Mess",
      url: "/dashboard/mess",
      icon: Building2,
    },
    {
      title: "Employee",
      url: "/dashboard/employe",
      icon: BriefcaseBusiness,
     
    },
  
    {
      title: "Room",
      url: "/dashboard/rooms",
      icon: DoorOpen,
     
    },
  ],

},
// {
//   title: "employee",
//   items: [
//     {
//       title: "Ahmad Yusuf",
//       url: "#",
//       icon: Building2,
//     },
//     {
//       title: "Udin",
//       url: "#",
//       icon: BriefcaseBusiness,
     
//     },
  
//     {
//       title: "Asep",
//       url: "#",
//       icon: Settings2,
     
//     },
//   ],

// }
]





 







  return (
    <>
  
   
       
     
            
        
                <CommandDialog open={open} onOpenChange={setOpen} >
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        {searchData.map((section, i: number) => {
            const isLast = searchData.length === i + 1
          return(

         
  <React.Fragment key={i}>

  
  

<CommandGroup  className=" " onClick={() => setOpen(false)} heading={section.title}>
{section.items?.map((item, index: number) => (

            

              <CommandItem   className=""  onClick={() => setOpen(false)} key={index} asChild>
                <Link href={item.url ?  item.url : '#'}>
           <item.icon className=" text-accent-foreground size-1"/>
              <span>{item.title}</span>
                </Link>
            </CommandItem>
      
          
              ))}
              </CommandGroup>


 

        {!isLast && <CommandSeparator/>}
        </React.Fragment>
)
})}
      
     
      </CommandList>
    </CommandDialog>
    </>
  )
}
