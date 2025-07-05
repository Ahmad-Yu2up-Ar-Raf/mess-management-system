"use client"
import React from 'react'

import { Button } from '@/components/ui/fragments/button';
import { Download } from 'lucide-react';
import { CalendarDateRangePicker } from './components/DateRangePicker';
import { Tabs,  TabsList, TabsTrigger } from '@/components/ui/fragments/tabs'
import { useDashboardFilters } from '@/hooks/use-dashboard-filters';

interface type {
  children: React.ReactNode
}

function Wrapper({ children}: type) {
  const [currentContent, setCurrentContent] = React.useState<string>("Overview")
  const { hasActiveFilters, clearFilters } = useDashboardFilters()


  // Handler untuk export dengan filter yang aktif

  return (
    <div className='flex-1 space-y-4'>
      <header className='flex w-full flex-col md:flex-row md:items-center md:justify-between gap-4'>
        <div className="flex items-center gap-4">
          <h2 className='text-3xl font-bold tracking-tight'>{currentContent}</h2>
       
        </div>
        <div className='flex flex-wrap items-center gap-2'>
             {hasActiveFilters && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={clearFilters}
              className="text-muted-foreground "
            >
              Clear Filters
            </Button>
          )}
          <CalendarDateRangePicker />

         <Button className=''>
            <Download className="h-4 w-4" />
            <span className="">Export</span>
          </Button>
           
        </div>
      </header>

      <Tabs onValueChange={(value) => setCurrentContent(value)} defaultValue={currentContent} className='space-y-4'>
        <TabsList className=''>
          <TabsTrigger value='Overview'>Overview</TabsTrigger>
          <TabsTrigger value='Analytics'>
            Analytics
          </TabsTrigger>
 
        </TabsList>

      {children}


      </Tabs>
    </div>
  )
}

export default Wrapper