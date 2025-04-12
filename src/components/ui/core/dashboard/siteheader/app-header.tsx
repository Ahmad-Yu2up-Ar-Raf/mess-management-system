'use client'
import { SidebarTrigger } from "@/components/ui/fragments/sidebar"
import React from 'react'
import { ModeToggle } from "../../layout/mode-toggle"
import { usePathname } from 'next/navigation'
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    
    BreadcrumbSeparator,
  } from "@/components/ui/fragments/breadcrumb"
  import { Separator } from "@/components/ui/fragments/separator"



  type TBreadCrumbProps = {



    capitalizeLinks?: boolean
}


export default function DashboardLayoutHeader({ capitalizeLinks = true}: TBreadCrumbProps){
  const paths = usePathname()
  const pathNames = paths.split('/').filter( path => path )
  return (
<header className="flex h-16 shrink-0 items-center gap-2 border-b px-4  md:justify-between  transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 ">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <Breadcrumb>
              <BreadcrumbList>
       
                {pathNames.length > 0 }
            {
                pathNames.map( (link, index) => {
                    let href = `/${pathNames.slice(0, index + 1).join('/')}`
                 
                    let itemLink = capitalizeLinks ? link[0].toUpperCase() + link.slice(1, link.length) : link
                    return (
                        <React.Fragment key={index}>
                    
                <BreadcrumbItem >
                <BreadcrumbLink href={href}>
                    {itemLink}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                            {pathNames.length !== index + 1 &&        <BreadcrumbSeparator className="block" />}
                        </React.Fragment>
                    )
                })
            }
               
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <ModeToggle/>
        </header>
  )
}

