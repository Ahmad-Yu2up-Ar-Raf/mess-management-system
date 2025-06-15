

import * as React from "react"
import {
  

  Search,
  Building2,
  BriefcaseBusiness,
  Settings2,
  LucideIcon,
  
} from "lucide-react"
import { Input } from "@/components/ui/fragments/input"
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
import { useIsMobile } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/fragments/button"

export function CommandDialogDemo() {
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }

    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])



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
      title: "Settings",
      url: "#",
      icon: Settings2,
     
    },
  ],

},
{
  title: "employee",
  items: [
    {
      title: "Ahmad Yusuf",
      url: "#",
      icon: Building2,
    },
    {
      title: "Udin",
      url: "#",
      icon: BriefcaseBusiness,
     
    },
  
    {
      title: "Asep",
      url: "#",
      icon: Settings2,
     
    },
  ],

}
]





 







  return (
    <>
  
   
           <Button className=" cursor-pointer "  variant={"ghost"} size={"icon"} onClick={() => setOpen(true)}  >
<Search className=" " />
           </Button>
           
     
            
        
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

            

              <CommandItem className="" onClick={() => setOpen(false)} key={index} asChild>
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
