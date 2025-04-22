'use client';

import { ThemeProvider } from '@/components/ui/core/Theme/theme-provider';
import { ProgressProvider } from '@bprogress/next/app';
import { Toaster } from 'sonner';


const Providers = ({ children }: { children: React.ReactNode }) => {
   

    
    return (
 <>
        <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        enableColorScheme
    
        
      >
        <ProgressProvider 
            height="3px"
            color={'var(--foreground)'}
            options={{ 
                showSpinner: false,
                minimum: 0.3,
                easing: 'ease',
                speed: 200,
            }}
            shallowRouting
        >
            { children }
        </ProgressProvider>
   </ThemeProvider>
   <Toaster />
 </>
    );
};

export default Providers;