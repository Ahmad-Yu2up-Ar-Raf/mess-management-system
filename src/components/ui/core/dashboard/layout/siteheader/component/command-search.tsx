import * as React from "react"
import {
  LucideIcon,
  ArrowUpRight,
  Sun,
  Moon,
  Building2,
  BriefcaseBusiness,
  DoorOpen,
  Loader2,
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
import { useSearch } from "@/hooks/useSearch"

interface CommandDialogProps {
  open: boolean
  theme: string | undefined
  modeToggle: () => void
  setOpen: (open: boolean) => void

}

interface Item {
  title: string
  url?: string
  icon?: LucideIcon
  onClick?: () => void
}

interface SearchSection {
  title?: string
  items?: Item[]
}

export function CommandDialogDemo({ 
  open = false,
  modeToggle,
  theme,
  setOpen,

}: CommandDialogProps) {
  

  const iconTheme = theme === 'dark' ? Sun : Moon

  // Static sections
  const quickActions: SearchSection = {
    title: "Quick Actions",
    items: [
      {
        title: "Toggle Theme",
        icon: iconTheme,
        onClick: modeToggle
      },
    ],
  }

  const staticNavigation: SearchSection = {
    title: "Navigation",
    items: [
      {
        title: "Go to dashboard",
        url: "/dashboard/",
      },
      {
        title: "Go to mess",
        url: "/dashboard/mess",
      },
      {
        title: "Go to employee",
        url: "/dashboard/employe",
      },
      {
        title: "Go to room",
        url: "/dashboard/rooms",
      },
    ],
  }

  const allSections : SearchSection[] = [
    quickActions,
    staticNavigation
  ]


    const handleClose = React.useCallback(() => {
    setOpen(false)
  }, [setOpen])

  return (
    <CommandDialog showCloseButton={false} open={open} onOpenChange={setOpen}>
      <CommandInput 
        placeholder="Type a command or search..." 

        className="pr-8"
      />

      <CommandList>
  
          <>
            <CommandEmpty>
           
              
                No results found.
            
            </CommandEmpty>
            
            { allSections.map((section, i: number) => {
              const isLast = allSections.length === i + 1
              
              if (!section.items || section.items.length === 0) return null
              
              return (
                <React.Fragment key={`section-${i}`}>
                  <CommandGroup heading={section.title}>
                    {section.items?.map((item, index: number) => (
                      <CommandItem key={`${section.title}-${index}`} asChild>
                        {item.url ? (
                          <Link 
                            href={item.url} 
                            onClick={handleClose}
                          >
                            {item.icon ? (
                              <item.icon 
                                size={16} 
                                strokeWidth={2} 
                                className="opacity-60" 
                                aria-hidden="true" 
                              />
                            ) : (
                              <ArrowUpRight 
                                size={16} 
                                strokeWidth={2} 
                                className="opacity-60" 
                                aria-hidden="true" 
                              />
                            )}
                            <span>{item.title}</span>
                          </Link>
                        ) : (
                          <button   
                            className="w-full" 
                            onClick={() => {
                              if (item.onClick) item.onClick()
                              handleClose()
                            }}
                          >
                            {item.icon ? (
                              <item.icon 
                                size={16} 
                                strokeWidth={2} 
                                className="opacity-60" 
                                aria-hidden="true" 
                              />
                            ) : (
                              <ArrowUpRight 
                                size={16} 
                                strokeWidth={2} 
                                className="opacity-60" 
                                aria-hidden="true" 
                              />
                            )}
                            <span>{item.title}</span>
                          </button>
                        )}
                      </CommandItem>
                    ))}
                  </CommandGroup>

                  {!isLast && <CommandSeparator className="mb-2"/>}
                </React.Fragment>
              )
            })}
          </>
       
      </CommandList>
    </CommandDialog>
  )
}