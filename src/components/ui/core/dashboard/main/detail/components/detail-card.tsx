

"use client"
import * as React from "react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/fragments/badge"
import { Calendar, MapPin, Clock, CheckCircle,  DoorOpen, UsersRound, Venus, Mars, VenusAndMars, Building2, XCircle, CircleX, UserCheck2, UserRoundX } from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/fragments/card"
import { Mess, Rooms } from "@/db/schema"
import { useIsMobile } from "@/hooks/use-mobile"



interface Roomtype {
   id: number;
    name: string;
    type: "male" | "female" | "mixture";
    capacity: number | null;
    deskripcion: string | null;
    createdAt: string;
    status: "active" | "not-active";
    statusCapacity: "full" | "available";
    MessName: string | null;
}



interface DetailCardProps {
  title?: string
  className?: string
  description?: string
  variant?: "default" | "outline" | "ghost" | "gradient"
  messData?: Mess
  roomData?: Roomtype | null  
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
    case 'inactive':
      return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
    case 'maintenance':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
    case 'available':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
    case 'full':
      return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
    case 'limited':
      return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
  }
}

const getTypeColor = (type: string) => {
  switch (type) {
    case 'mixture':
      return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400'
    case 'male':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
    case 'female':
      return 'bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-400'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
  }
}

const InfoItem = ({ 
  icon: Icon, 
  label, 
  value, 
  className 
}: { 
  icon: React.ElementType
  label: string
  value: React.ReactNode
  className?: string
}) => (
  <div className={cn("flex items-start gap-3 py-3 border-b border-border/50 last:border-b-0", className)}>
    <Icon className="h-4 sr-only w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
    <div className="flex justify-between w-full min-w-0">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <div className="text-sm text-foreground mt-1">{value}</div>
    </div>
  </div>
)

function DetailCard({ 
  title = "General Information",
  className,
  description = "Showing detailed mess information and current status",
  variant = "gradient",
  messData ,
  roomData
}: DetailCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }


const isMobile = useIsMobile()

  if(messData)
  return (
   <Card className={cn("flex flex-col w-full gap-2 ",    className)}>
       <CardHeader className=" space-y-0 border-b [.border-b]:pb-5   ">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className=" gap-2">
            
              {`${title} #${messData.id}`}
            </CardTitle>
            <CardDescription className="mt-2">{description}</CardDescription>
          </div>
      
        </div>
      </CardHeader>
      
      <CardContent className="space-y-1 content-center">
        <InfoItem
          icon={Building2}
          label="Mess Name"
          value={<span className="font-medium">{messData.name}</span>}
        />
        {messData.location && (

        <InfoItem
          icon={MapPin}
          label="Location"
          value={messData.location || "Location not specified"}
        />
        )}
        
        <InfoItem
          icon={DoorOpen}
          label="Room Capacity"
          value={
            <div className="flex items-center gap-2">
              <span className="font-medium">{messData.capacityRoom} rooms</span>
            </div>
          }
        />
   


  <>
   <InfoItem
          icon={DoorOpen}
          label="Status Capacity"
          value={
           <Badge  className={cn("py-1 [&>svg]:size-3.5", getStatusColor(messData.status))} >
              {messData.status === 'active' && <CheckCircle className=" mr-1" />}
              {messData.status !== 'active' && <CircleX className="mr-1" />}
              {messData.status}
            </Badge>
          }
        />
   
   <InfoItem
          icon={DoorOpen}
          label="Status"
          value={
          <Badge  className={cn("py-1 [&>svg]:size-3.5", getStatusColor(messData.statusCapacity))} >
              {messData.statusCapacity === 'available' ? <UserCheck2 className=" mr-1" /> : <UserRoundX className="mr-1" />}
          
              {messData.statusCapacity}
            </Badge>
          }
        />
   
  </>




        {messData.capacityEmploye ? (

        <InfoItem
          icon={UsersRound}
          label="Employee Capacity"
          value={   <div className="flex items-center gap-2">
              <span className="font-medium">{messData.capacityEmploye} Employe</span>
            </div> }
        />
        ) : null}
        
        <InfoItem
          icon={messData.type == "female" ? Venus  : messData.type == "male" ? Mars : VenusAndMars }
          label="Mess Type"
          value={
            <Badge className={getTypeColor(messData.type)}>
              {messData.type}
            </Badge>
          }
        />
        
        <InfoItem
          icon={Calendar}
          label="Created At"
          value={formatDate(messData.createdAt)}
        />
        
 
    
        
        {messData.deskripcion && (
          <InfoItem
            icon={Clock}
            label="Description"
            value={<p className="text-sm leading-relaxed">{messData.deskripcion}</p>}
          />
        )}
      </CardContent>
            <CardFooter className=" pt-4 border-t sr-only">
          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
            <div className="flex items-center">
              <div className={cn("w-2 h-2 rounded-full mr-2", 
                messData.status === 'active' ? 'bg-green-500' :  'bg-red-500' 
              )} />
              Status: {messData.status}
            </div>
            <div className="flex items-center">
              <div className={cn("w-2 h-2 rounded-full mr-2",
                messData.statusCapacity === 'available' ? 'bg-blue-500' :
                messData.statusCapacity === 'full' ? 'bg-red-500' : 'bg-orange-500'
              )} />
              Capacity: {messData.statusCapacity}
            </div>
          </div>
        </CardFooter>
    </Card>
  )


if(roomData)
  return(
 <Card className={cn("flex flex-col w-full gap-2 ",    className)}>
       <CardHeader className=" space-y-0 border-b [.border-b]:pb-5   ">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className=" gap-2">
            
              {`${title} #${roomData.id}`}
            </CardTitle>
            <CardDescription className="mt-2">{description}</CardDescription>
          </div>
             {!isMobile && ( 

          <div className="flex gap-2">
            <Badge  className={cn("py-1 [&>svg]:size-3.5", getStatusColor(roomData.status))} >
              {roomData.status === 'active' && <CheckCircle className=" mr-1" />}
              {roomData.status !== 'active' && <CircleX className="mr-1" />}
              {roomData.status}
            </Badge>
            <Badge  className={cn("py-1 [&>svg]:size-3.5", getStatusColor(roomData.statusCapacity))} >
              {roomData.statusCapacity === 'available' ? <UserCheck2 className=" mr-1" /> : <UserRoundX className="mr-1" />}
          
              {roomData.statusCapacity}
            </Badge>
          </div>
             )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-1">
        <InfoItem
          icon={DoorOpen}
          label="Room Name"
          value={<span className="font-medium">{roomData.name}</span>}
        />


        <InfoItem
          icon={Building2}
          label="Location Mess"
          value={roomData.MessName || "Location not specified"}
        />
       
        
   {isMobile && ( 
  <>
   <InfoItem
          icon={DoorOpen}
          label="Status Capacity"
          value={
      <Badge  className={cn("py-1 [&>svg]:size-3.5", getStatusColor(roomData.statusCapacity))} >
              {roomData.statusCapacity === 'available' ? <UserCheck2 className=" mr-1" /> : <UserRoundX className="mr-1" />}
          
              {roomData.statusCapacity}
            </Badge>
          }
        />
   
   <InfoItem
          icon={DoorOpen}
          label="Status"
          value={
      <Badge  className={cn("py-1 [&>svg]:size-3.5", getStatusColor(roomData.status))} >
              {roomData.status === 'active' && <CheckCircle className=" mr-1" />}
              {roomData.status !== 'active' && <CircleX className="mr-1" />}
              {roomData.status}
            </Badge>
          }
        />
   
  </>



)}

       <InfoItem
         icon={UsersRound}
         label="Employee Capacity"
         value={   <div className="flex items-center gap-2">
             <span className="font-medium">{roomData.capacity} Employe</span>
           </div> }
       />
     
   

   

        <InfoItem
          icon={roomData.type == "female" ? Venus  : roomData.type == "male" ? Mars : VenusAndMars }
          label="Room Type"
          value={
            <Badge className={getTypeColor(roomData.type)}>
              {roomData.type}
            </Badge>
          }
        />
        
        <InfoItem
          icon={Calendar}
          label="Created At"
          value={formatDate(roomData.createdAt)}
        />
        
 
    
        
        {roomData.deskripcion && (
          <InfoItem
            icon={Clock}
            label="Description"
            value={<p className="text-sm leading-relaxed">{roomData.deskripcion}</p>}
          />
        )}
      </CardContent>
            <CardFooter className=" pt-4 border-t sr-only">
          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
            <div className="flex items-center">
              <div className={cn("w-2 h-2 rounded-full mr-2", 
                roomData.status === 'active' ? 'bg-green-500' :  'bg-red-500' 
              )} />
              Status: {roomData.status}
            </div>
            <div className="flex items-center">
              <div className={cn("w-2 h-2 rounded-full mr-2",
                roomData.statusCapacity === 'available' ? 'bg-blue-500' :
                roomData.statusCapacity === 'full' ? 'bg-red-500' : 'bg-orange-500'
              )} />
              Capacity: {roomData.statusCapacity}
            </div>
          </div>
        </CardFooter>
    </Card>
)
}

export default DetailCard
