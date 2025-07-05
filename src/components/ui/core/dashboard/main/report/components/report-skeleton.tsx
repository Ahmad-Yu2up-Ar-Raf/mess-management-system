import { Skeleton } from '@/components/ui/fragments/skeleton'
import { cn } from '@/lib/utils'
import React from 'react'

type componentProps = {
  className?: string
}

function OverviewSkeleton({className}: componentProps) {
  return (
     <section className={cn("flex flex-1  min-h-dvh flex-col gap-4 ", className)}>
 
     <div className="grid auto-rows-min gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
            <Skeleton className=" h-full w-full aspect-video rounded-xl" />
            <Skeleton className=" h-full w-full aspect-video rounded-xl" />
            <Skeleton className=" h-full w-full aspect-video rounded-xl" />
            <Skeleton className=" h-full w-full aspect-video rounded-xl" />
          </div>
       <Skeleton className="  min-h-[60dvh]  w-full flex-1 rounded-xl   " />
          <div className="grid   auto-rows-min gap-4  grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            <Skeleton className=" max-h-[50dvh] h-full  w-full aspect-square rounded-xl" />
            <Skeleton className="max-h-[50dvh] w-full  h-full aspect-square  rounded-xl" />
            <Skeleton className=" max-h-[50dvh] w-full  h-full aspect-square  rounded-xl" />
        
          </div>
    </section>
  )
}

export default OverviewSkeleton
