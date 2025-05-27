'use client'
import { SidebarTrigger } from "@/components/ui/fragments/sidebar"

import React from "react";


import { usePathname} from 'next/navigation'
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
     BreadcrumbPage,
    BreadcrumbSeparator,
  } from "@/components/ui/fragments/breadcrumb"
  import { Separator } from "@/components/ui/fragments/separator"



  type TBreadCrumbProps = {



    capitalizeLinks?: boolean
}
import { CommandDialogDemo } from "./component/command-search"

export default function DashboardLayoutHeader({ capitalizeLinks = true}: TBreadCrumbProps){

  const paths = usePathname()
  const pathNames = paths.split('/').filter(path => path)

 


  return (
    

<header 
 
className="flex h-16 sticky md:relative top-0 z-40 w-full items-center gap-2 border-b lg:border-b-foreground/10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60
px-4 justify-between">
          <div className="flex   bg-none   md:w-max items-center gap-2  ">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
           

            <Breadcrumb className="hidden  md:inline-flex">
              <BreadcrumbList>
       
              
            {
                pathNames.map( (link, index) => {
                    const href = `/${pathNames.slice(0, index + 1).join('/')}`
              const isLast = pathNames.length === index + 1
                   const itemLink = capitalizeLinks ? link[0].toUpperCase() + link.slice(1, link.length) : link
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
 
          </div>
          <div className="flex justify-end cursor-pointer  w-full md:w-[20vw] items-center gap-2">
            <CommandDialogDemo />
      
          </div>
       
        </header>

  )
}

