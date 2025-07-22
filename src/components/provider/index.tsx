'use client';

import { ThemeProvider } from '@/components/provider/theme-provider';
import { ProgressProvider } from '@bprogress/next/app';
import { Toaster } from "@/components/ui/fragments/sonner";
import { NuqsAdapter } from 'nuqs/adapters/next/app'
import { ActiveThemeProvider } from '@/components/provider/active-theme';
import { Suspense } from 'react';
const Providers = ({  activeThemeValue, children }:
     {   activeThemeValue: string;
        children: React.ReactNode; }) => {
   

    
    return (

  <ActiveThemeProvider initialTheme={activeThemeValue}>

        <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        enableColorScheme
    
        
      >
        <ProgressProvider 
            height="1.5px"
color={'var(--accent-foreground)'}

     
            options={{ 
                showSpinner: false,
                minimum: 0.3,
                easing: "ease-out",
                speed: 200,
            }}
            shallowRouting
        >
    <NuqsAdapter>
       <Suspense fallback={null}>
        {children}
      </Suspense>
    </NuqsAdapter>
        </ProgressProvider>
   <Toaster />
   </ThemeProvider>
  </ActiveThemeProvider>

    );
};

export default Providers;