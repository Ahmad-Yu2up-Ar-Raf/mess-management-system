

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
  
           {!useIsMobile() ? (

                <div className="relative w-full cursor-pointer" onClick={() => setOpen(true)}>
                  <Search className="absolute left-2 lg:left-3.5 top-2.5 size-4   text-muted-foreground" />
                  <Input  placeholder="Global Search..." className="lg:pl-10 pl-8 w-full h-[2.3em] lg:border-foreground/10 md:h-[2.5em]  placeholder:text-sm" />
                </div>
           ) : (    
           <Button  variant={"ghost"} size={"icon"}  >
<Search className="" />
           </Button>
           
           ) 
           }
            
        
                <CommandDialog open={open} onOpenChange={setOpen} >
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        {searchData.map((section, i: number) => {
            const isLast = searchData.length === i + 1
          return(

         
  <React.Fragment key={i}>

  
  

<CommandGroup  onClick={() => setOpen(false)} heading={section.title}>
{section.items?.map((item, index: number) => (

            

              <CommandItem onClick={() => setOpen(false)} key={index} asChild>
                <Link href={item.url ?  item.url : '#'}>
           <item.icon className=" size-1"/>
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
