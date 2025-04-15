'use client'
import { SidebarTrigger } from "@/components/ui/fragments/sidebar"
import React from 'react'

import { usePathname } from 'next/navigation'
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
     BreadcrumbPage,
    BreadcrumbSeparator,
  } from "@/components/ui/fragments/breadcrumb"
  import { Separator } from "@/components/ui/fragments/separator"
import { useIsMobile } from "@/hooks/use-mobile"


  type TBreadCrumbProps = {



    capitalizeLinks?: boolean
}
import { CommandDialogDemo } from "./component/command-search"

export default function DashboardLayoutHeader({ capitalizeLinks = true}: TBreadCrumbProps){
  const isMobile  = useIsMobile()
  const paths = usePathname()
  const pathNames = paths.split('/').filter( path => path )
  return (
<header className="flex h-16 sticky top-0 z-40 w-full items-center gap-2 border-border/40 border-b 
bg-background/50 backdrop-blur-md 
px-4 justify-between">
          <div className="flex   bg-none   md:w-max items-center gap-2 mr-4 ">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            {!isMobile && (

            <Breadcrumb>
              <BreadcrumbList>
       
              
            {
                pathNames.map( (link, index) => {
                    let href = `/${pathNames.slice(0, index + 1).join('/')}`
              let isLast = pathNames.length === index + 1
                    let itemLink = capitalizeLinks ? link[0].toUpperCase() + link.slice(1, link.length) : link
                    return (
                        <React.Fragment key={index}>
                          <BreadcrumbItem>
       {isLast ?   (
        <BreadcrumbPage>{itemLink}</BreadcrumbPage>
      ) :  
        (
        <BreadcrumbLink href={href} text={itemLink}/>
                 
                  
                ) }
                   
                  
   
                
               
                </BreadcrumbItem>
                            {!isLast &&        <BreadcrumbSeparator className="block" />}
                        </React.Fragment>
                    )
                })
            }
               
              </BreadcrumbList>
            </Breadcrumb>
            )}
          </div>
          <div className="flex w-full md:w-[25vw] items-center gap-2">
            <CommandDialogDemo />
      
          </div>
       
        </header>
  )
}

