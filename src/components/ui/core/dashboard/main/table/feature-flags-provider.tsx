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
import { BriefcaseBusiness, Building, DoorOpen, Plus } from "lucide-react";

import { Button } from "@/components/ui/fragments/button";
import { useIsMobile } from "@/hooks/use-mobile";

import { messAvailable } from "@/queries/rooms/data-table-rooms-queris";
import { RoomsAvailable } from "@/queries/employee/data-table-employee-queries";
import { Mess } from "@/db/schema";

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
  children?: React.ReactNode;
  data?: boolean;
  TableName?: "rooms" | "mess" | "employe";
  availableRooms?: Promise<[Awaited<ReturnType<typeof RoomsAvailable>>]>;
  availableMess?: Promise<[Awaited<ReturnType<typeof messAvailable>>]>;
}

// Memoize sheet components untuk menghindari re-render yang tidak perlu
const SheetComponents = React.memo(({ 
  pathCurent, 
  available, 
  availablemess, 
  open, 
   totalCountMess,
  onOpenChange ,
  totalRooms
}: {
  pathCurent: string;
  available: Array<{ mess: any; room: any }>;
  availablemess: Mess[];
  open: boolean;
  totalRooms: number,
    totalCountMess: number,
  onOpenChange: (open: boolean) => void;
}) => {
  if (pathCurent === "employe") {
    return (
      <CreateEmployeeSheet 
      totalRooms={totalRooms}
        availableRooms={available}
        trigger={true} 
        open={open} 
        onOpenChange={onOpenChange}
      />
    );
  }
  
  if (pathCurent === "mess") {
    return (
      <CreateMessSheet 
        trigger={true} 
        open={open} 
        onOpenChange={onOpenChange}
      />
    );
  }
  
  return (
    <CreateRoom 
      availableMess={availablemess} 
      trigger={true} 
      open={open} 
 totalCount={totalCountMess}
      onOpenChange={onOpenChange}
    />
  );
});

SheetComponents.displayName = 'SheetComponents';

// Komponen toolbar yang di-memoize
const Toolbar = React.memo(({ 
  filterFlag, 
  onFilterFlagChange, 
  onAddClick, 
  isMobile 
}: {
  filterFlag: FilterFlag;
  onFilterFlagChange: (value: FilterFlag) => void;
  onAddClick: () => void;
  isMobile: boolean;
}) => (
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
    <Button onClick={onAddClick} className="bg-primary">
      <Plus />
      {!isMobile && "Add New"}
    </Button>
  </div>
));

Toolbar.displayName = 'Toolbar';

export function FeatureFlagsProvider({ 
  children, 
  TableName, 
  availableRooms, 
  data, 
  availableMess 
}: FeatureFlagsProviderProps) {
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

  const [open, setOpen] = React.useState(false);
  const isMobile = useIsMobile();
  const pathname = usePathname();

  // Use hooks at top level - tidak di dalam useMemo
  const availableroomsa = availableRooms ? React.use(availableRooms)[0] : null;
  const availablemess = availableMess ? React.use(availableMess)[0] : null;
const availablerooms = availableroomsa?.groupedData
  // Memoize calculations (tanpa hooks di dalamnya)
  const { pathCurent, available } = React.useMemo(() => {
    const pathNames = pathname.split('/').filter(path => path);
    const pathCurent = TableName ? TableName : pathNames[pathNames.length - 1];
    
    const available = availablerooms 
      ? availablerooms.map(({ mess, rooms }) => ({ mess, room: rooms })) 
      : [];

    return { pathCurent, available };
  }, [pathname, TableName, availablerooms]);

  const onFilterFlagChange = React.useCallback(
    (value: FilterFlag) => {
      setFilterFlag(value);
    },
    [setFilterFlag],
  );

  const handleAddClick = React.useCallback(() => {
    setOpen(true);
  }, []);

  const handleOpenChange = React.useCallback((newOpen: boolean) => {
    setOpen(newOpen);
  }, []);

  const contextValue = React.useMemo<FeatureFlagsContextValue>(
    () => ({
      filterFlag,
      enableAdvancedFilter:
        filterFlag === "advancedFilters" || filterFlag === "commandFilters",
    }),
    [filterFlag],
  );

  // Empty state
  if (!data) {
    return (
      <>
        <EmptyState
          icons={[Building, DoorOpen, BriefcaseBusiness]}
          title={`No ${pathCurent} data yet`}
          description={`Start by adding your first ${pathCurent}`}
          action={{
            label: `Add ${pathCurent}`,
            onClick: handleAddClick
          }}
        />
        <SheetComponents 
        totalRooms={availableroomsa?.totalCount!}
          pathCurent={pathCurent}
          available={available}
          totalCountMess={availablemess?.totalCount!}
          availablemess={availablemess?.data!}
          open={open}
          onOpenChange={handleOpenChange}
        />
      </>
    );
  }

  // Main content with data
  return (
    <>
      <FeatureFlagsContext.Provider value={contextValue}>
        <Toolbar 
          filterFlag={filterFlag}
          onFilterFlagChange={onFilterFlagChange}
          onAddClick={handleAddClick}
          isMobile={isMobile}
        />
        {children}
      </FeatureFlagsContext.Provider>
      <SheetComponents 
       totalRooms={availableroomsa?.totalCount!}
        totalCountMess={availablemess?.totalCount!}
        pathCurent={pathCurent}
        available={available}
        availablemess={availablemess?.data!}
        open={open}
        onOpenChange={handleOpenChange}
      />
    </>
  );
}



