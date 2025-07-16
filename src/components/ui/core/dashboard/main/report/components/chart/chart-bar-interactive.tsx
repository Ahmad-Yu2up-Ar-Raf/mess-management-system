"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/fragments/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/fragments/chart"
import { useIsMobile } from "@/hooks/use-mobile"
import { LucideChartColumn } from "lucide-react"
import { cn } from "@/lib/utils"


export const description = "An interactive bar chart"

interface ChartDataType {
  name: string
  count? : number,
  type?: "Mess" | "Room"

}



// const chartData: ChartDataType[] = [
//   { name: "chrome", count: 275 , type: "Mess" , countsName: "Room" },

//   { name: "firefox", count: 187, type: "Mess"  , countsName: "Room" },
//   { name: "edge", count: 173 , type: "Room" , countsName: "employee" },
//   { name: "other", count: 90 , type: "Mess", countsName: "Room" },

// ]





type AppProps = {
  chartData: ChartDataType[] 
  onlyRooms?: boolean
  defaultActive?: "Mess" | "Room"
}


const chartConfig = {
views: {
    label: "Total Employe",
  },
  Mess: {
    label: "Mess",
     color: "var(--chart-1)",
  },
  Room: {
    label: "Room",
   color: "var(--chart-2)",
  },
} satisfies ChartConfig  

export function ChartBarInteractive( { 
 chartData, onlyRooms = false, defaultActive = "Mess"
} : AppProps) {

  const isMobile = useIsMobile()


  
  const [activeChart, setActiveChart] =
  React.useState<keyof typeof chartConfig>(defaultActive)
  
  // Filter data berdasarkan chart yang aktif
  const filteredData = React.useMemo(() => {

    return chartData.filter((item) => {
      return  item.type === activeChart
    })
  }, [activeChart])



  const total = React.useMemo(() => ({
    // Hitung berapa banyak item yang punya property Mess
    Mess: chartData.filter(item => item.type === "Mess").length,
    Room: chartData.filter(item => item.type === "Room").length,
    // Hitung berapa banyak item yang punya property Room  
  }), [])


const a = total[activeChart as keyof typeof total] < 30 && !isMobile ? 25 : total[activeChart as keyof typeof total] < 20 && isMobile ? 10 : undefined
const curentLabel = chartConfig[activeChart].label
 const Datalabel =  "Employe" 


  return (
    <Card className={cn("py-2   col-span-2 lg:col-span-3    ",

        onlyRooms ? " sm:py-3" : "sm:py-0"
    )}>
      <CardHeader className="flex justify-between  flex-col items-stretch border-b !p-0 sm:flex-row">
        <div className={cn("flex flex-1  w-full flex-col justify-center gap-1 px-6 py-4 ",
                !onlyRooms ? "sm:!py-0" : "sm:py-5"
        )}>
          <CardTitle>{curentLabel}  Chart - Interactive</CardTitle>
          <CardDescription>
           Showing total {Datalabel} {chartConfig[activeChart].label  != "Room" && "residents" }  in each  {curentLabel}  data 
          </CardDescription>
        </div>
    

      {!onlyRooms && (
    <CardAction className="  w-full sm:w-fit flex">


   
          {["Mess", "Room"].map((key) => {
            const chart = key as keyof typeof chartConfig
            return (
              <button
                key={chart}
                data-active={activeChart === chart}
                className="data-[active=true]:bg-muted/50 relative z-30 flex flex-1 flex-col justify-center gap-1 border-t px-6 py-4 text-left even:border-l sm:border-t-0 sm:border-l sm:px-8 sm:py-[23px]"
                onClick={() => setActiveChart(chart)}
              >
                <span className="text-muted-foreground text-xs">
             {chartConfig[chart].label}
                </span>
                <span className="text-lg leading-none font-bold sm:text-3xl">
                   {total[key as keyof typeof total].toLocaleString()}
                </span>
              </button>
            )
          })}
           </CardAction>
        )}
      </CardHeader>
      <CardContent className="px-2 sm:p-6">
        {filteredData.length > 0 ? (

        <ChartContainer
        
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <BarChart
     
            accessibilityLayer
            data={filteredData}
           margin={{
              left: -20,
              right: 0,
            }}
             
          >
            <CartesianGrid vertical={false} />
          <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tick={{ fontSize: 12 }}
                    tickFormatter={(value) => {
                // Potong nama jika terlalu panjang
                return value.length > 5 ? `${value.substring(0, 10)}...` : value
              }}
              />
               <YAxis  
           

               stroke='#888888'       fontSize={12} tickLine={false} axisLine={false} />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  className="w-[150px]"
                    nameKey="views"
                
                />
              }
            />
            <Bar  radius={6}  barSize={a}  dataKey="count"  fill={`var(--color-${activeChart})`} />
          </BarChart>
        </ChartContainer>
        ) : (
           <div className="text-center  aspect-auto content-center min-h-[250px] w-full text-muted-foreground">
            <LucideChartColumn className="  size-6 m-auto mb-3 "/>
            <p className="text-lg font-medium">No {curentLabel} found</p>
            <p className="text-sm">Add {curentLabel} to see the distribution</p>
          </div>
        ) }
      </CardContent>
    </Card>
  )
}
