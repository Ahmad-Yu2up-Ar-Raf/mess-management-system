import * as React from "react"
import { Palette, type LucideIcon } from "lucide-react"
import { ModeToggle } from "../../../../Theme/mode-toggle"
import { useTheme } from "next-themes";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/fragments/sidebar"
import Link from "next/link"
import { ThemeSelector } from "@/components/ui/core/Theme/theme-selector";


export function NavSecondary({
    isMobile,
  items,
  ...props
}: {
    isMobile: boolean
  items: {
    title: string
    url: string
    icon: LucideIcon
  }[]
} & React.ComponentPropsWithoutRef<typeof SidebarGroup>) {
  const [open, setOpen] = React.useState(false)
  const { setTheme, theme } = useTheme();
  const handleThemeToggle = React.useCallback(
    (e?: React.MouseEvent) => {
      const newMode = theme === 'dark' ? 'light' : 'dark';
      const root = document.documentElement;

      if (!document.startViewTransition) {
        setTheme(newMode);
        return;
      }

      // Set coordinates from the click event
      if (e) {
        root.style.setProperty('--x', `${e.clientX}px`);
        root.style.setProperty('--y', `${e.clientY}px`);
      }

      document.startViewTransition(() => {
        setTheme(newMode);
      });
    },
    [ setTheme]
  );

  return (
    <SidebarGroup {...props}>
      <SidebarGroupContent >
        <SidebarMenu  className=" relative">
   
  
          <ThemeSelector 
     
          >
          
              <SidebarMenuButton  tooltip={"Theme"} className=" cursor-pointer w-full"  asChild size="sm">
                <div
                className=" w-full"
>
          <Palette  className="size-4 " />
                <span>Theme</span>
                </div>
              </SidebarMenuButton>

           
              
               

        
          </ThemeSelector>

  <SidebarMenuItem >
              <SidebarMenuButton className=" cursor-pointer"  asChild size="sm" tooltip={"Apperance"}>
                <button   
            onClick={handleThemeToggle}>
                <ModeToggle />
                <span>Apperance</span>
                </button>
              </SidebarMenuButton>

           
              
               
          </SidebarMenuItem>

            
    
    
          {items.map((item) => (
            <SidebarMenuItem key={item.title} >
              <SidebarMenuButton asChild size="sm" tooltip={item.title}>
                <Link href={item.url}>
                  <item.icon />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
          
</SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
