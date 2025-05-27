'use client';

import { ThemeProvider } from '@/components/provider/theme-provider';
import { ProgressProvider } from '@bprogress/next/app';
import { Toaster } from 'sonner';
import { NuqsAdapter } from 'nuqs/adapters/next/app'
import { ActiveThemeProvider } from '@/components/provider/active-theme';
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
            height="2px"
            color={'var(--foreground)'}
            options={{ 
                showSpinner: false,
                minimum: 0.3,
                easing: 'ease',
                speed: 200,
            }}
            shallowRouting
        >
    <NuqsAdapter>{children}</NuqsAdapter>
        </ProgressProvider>
   </ThemeProvider>
   <Toaster />
  </ActiveThemeProvider>

    );
};

export default Providers;