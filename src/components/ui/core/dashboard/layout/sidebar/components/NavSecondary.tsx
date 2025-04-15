import * as React from "react"
import { type LucideIcon } from "lucide-react"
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
      <SidebarGroupContent>
        <SidebarMenu>
   
  
  <SidebarMenuItem >
              <SidebarMenuButton className=" cursor-pointer"  asChild size="sm">
                <button   
            onClick={handleThemeToggle}>
                <ModeToggle />
                <span>Theme</span>
                </button>
              </SidebarMenuButton>

           
              
               
          </SidebarMenuItem>
            
    
    
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild size="sm">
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
