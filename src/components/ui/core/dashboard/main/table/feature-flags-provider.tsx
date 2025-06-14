"use client";

import { useQueryState } from "nuqs";
import * as React from "react";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/fragments/toggle-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/fragments/tooltip";
import { type FlagConfig, flagConfig } from "@/config/flag";
import { CreateTaskSheet as CreateEmployeeSheet } from "./employee/create-employee-sheet";
import { CreateTaskSheet as CreateMessSheet } from "./mess/create-mess-sheet";
import { CreateTaskSheet as CreateRoom } from "./rooms/create-room-sheet";
import { usePathname } from "next/navigation";
import { EmptyState } from "@/components/ui/fragments/empty-state";
import { BriefcaseBusiness, Building, DoorOpen } from "lucide-react";

import { Mess, Rooms } from "@/db/schema";
import { number } from "zod";

type FilterFlag = FlagConfig["featureFlags"][number]["value"];

interface FeatureFlagsContextValue {
  filterFlag: FilterFlag;
  enableAdvancedFilter: boolean;
  
}

const FeatureFlagsContext =
  React.createContext<FeatureFlagsContextValue | null>(null);

export function useFeatureFlags() {
  const context = React.useContext(FeatureFlagsContext);
  if (!context) {
    throw new Error(
      "useFeatureFlags must be used within a FeatureFlagsProvider",
    );
  }
  return context;
}

interface FeatureFlagsProviderProps {
  children: React.ReactNode;
   
data?: boolean;
   availableRooms?: Rooms[]

   availableMess?:  Mess[]
}

export function FeatureFlagsProvider({ children, availableRooms, data, availableMess}: FeatureFlagsProviderProps) {
  const [filterFlag, setFilterFlag] = useQueryState<FilterFlag | null>(
    "filterFlag",
    {
      parse: (value) => {
        if (!value) return null;
        const validValues = flagConfig.featureFlags.map((flag) => flag.value);
        return validValues.includes(value as FilterFlag)
          ? (value as FilterFlag)
          : null;
      },
      serialize: (value) => value ?? "",
      defaultValue: null,
      clearOnDefault: true,
      shallow: false,
      eq: (a, b) => (!a && !b) || a === b,
    },
  );

  const onFilterFlagChange = React.useCallback(
    (value: FilterFlag) => {
      setFilterFlag(value);
    },
    [setFilterFlag],
  );

  const contextValue = React.useMemo<FeatureFlagsContextValue>(
    () => ({
      filterFlag,
      enableAdvancedFilter:
        filterFlag === "advancedFilters" || filterFlag === "commandFilters",
    }),
    [filterFlag],
  );



  
 const paths = usePathname()
       
    const pathNames = paths.split('/').filter( path => path )
    const pathCurent = pathNames[pathNames.length - 1]
  const [open, setOpen] = React.useState(false)


 const isEmploye = pathCurent == "employe" 
 const isMess = pathCurent == "mess" 







  
if (!data) {
  return(
<>
<EmptyState
  icons={[Building, DoorOpen, BriefcaseBusiness]}
   title={`No ${pathCurent} data yet`}
          description={`Start by adding your first ${pathCurent}`}
            action={{
              label: `Add ${pathCurent}`,
              onClick: () => setOpen(!open)
            }}
       
/>
     {isEmploye ? (

      <CreateEmployeeSheet availableRooms={availableRooms!} trigger={true} open={open} onOpenChange={setOpen}/>
    ): isMess ? (
      <CreateMessSheet trigger={true} open={open} onOpenChange={setOpen}/>
    ) : ( 
<CreateRoom availableMess={availableMess!} trigger={true} open={open} onOpenChange={setOpen}/>
    )}
</>
  )
}

  return (
    <>
  

    <FeatureFlagsContext.Provider value={contextValue}>
      <div className="w-full flex justify-between overflow-x-auto p-1">
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={filterFlag}
          onValueChange={onFilterFlagChange}
          className="w-fit gap-0"
        >
          {flagConfig.featureFlags.map((flag) => (
            <Tooltip key={flag.value} delayDuration={700}>
              <ToggleGroupItem
                value={flag.value}
                className="whitespace-nowrap px-3 text-xs data-[state=on]:bg-accent/70 data-[state=on]:hover:bg-accent/90"
                asChild
              >
                <TooltipTrigger>
                  <flag.icon className="size-3.5 shrink-0" />
                  {flag.label}
                </TooltipTrigger>
              </ToggleGroupItem>
              <TooltipContent
                align="start"
                side="bottom"
                sideOffset={6}
                className="flex flex-col gap-1.5 border bg-background py-2 font-semibold text-foreground [&>span]:hidden"
              >
                <div>{flag.tooltipTitle}</div>
                <p className="text-balance text-muted-foreground text-xs">
                  {flag.tooltipDescription}
                </p>
              </TooltipContent>
            </Tooltip>
          ))}
        </ToggleGroup>
        {isEmploye ? (

          <CreateEmployeeSheet  availableRooms={availableRooms!}/>
        ): isMess ? (
          <CreateMessSheet/>
        ) : ( 
  <CreateRoom availableMess={availableMess!} />
        )}
      </div>
      {children}
    </FeatureFlagsContext.Provider>
          
    </>
  );
}
