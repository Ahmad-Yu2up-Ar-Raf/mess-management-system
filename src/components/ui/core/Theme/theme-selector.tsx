'use client';
import { useIsMobile } from '@/hooks/use-mobile';
import { useThemeConfig } from '../../../provider/active-theme';
import { Label } from '@/components/ui/fragments/label';
import { cn } from '@/lib/utils';   
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue
} from '@/components/ui/fragments/select';
import { MoreVertical } from 'lucide-react';
import React from 'react';

const DEFAULT_THEMES = [
  {
    name: 'Default',
    value: 'default'
  },
  {
    name: 'Blue',
    value: 'blue'
  },
  {
    name: 'Green',
    value: 'green'
  },
  {
    name: 'Amber',
    value: 'amber'
  },
  {
    name: 'Spotify',
    value: 'spotify'
  },
     {
    name: 'Ghibli Studio',
    value: 'ghibli'
  },
     {
    name: 'Caffeine',
    value: 'caffeine'
  }
];

const SCALED_THEMES = [
  {
    name: 'Default',
    value: 'default-scaled'
  },
  {
    name: 'Blue',
    value: 'blue-scaled'
  }
];

const MONO_THEMES = [
  {
    name: 'Mono',
    value: 'mono-scaled'
  },
 
];


interface type {
  children : React.ReactNode
}

export function ThemeSelector({ children }  :  type) {
  const { activeTheme, setActiveTheme } = useThemeConfig();
    const isMobile = useIsMobile();
  return (
    <>
      <Label htmlFor='theme-selector' className='sr-only'>
        Theme
      </Label>
      <Select value={activeTheme} onValueChange={setActiveTheme} >
        
        <SelectTrigger
          icon={false} 
          defaultClass={false}
          id='theme-selector'
          className='justify-star  bg-none border-none  w-full'
        >

          {children}
    
        </SelectTrigger> 
        <SelectContent
          className="w-[--radix-select-trigger-width]  min-w-56 rounded-lg"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
        >
          <SelectGroup>
            <SelectLabel>Default</SelectLabel>
            {DEFAULT_THEMES.map((theme) => (
              <SelectItem key={theme.name} value={theme.value}>
                {theme.name}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Scaled</SelectLabel>
            {SCALED_THEMES.map((theme) => (
              <SelectItem key={theme.name} value={theme.value}>
                {theme.name}
              </SelectItem>
            ))}
          </SelectGroup>
          <SelectGroup>
            <SelectLabel>Monospaced</SelectLabel>
            {MONO_THEMES.map((theme) => (
              <SelectItem key={theme.name} value={theme.value}>
                {theme.name}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </>
  );
}