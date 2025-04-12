'use client';
import { useTheme } from "next-themes";
import { ProgressProvider } from '@bprogress/next/app';


const Providers = ({ children }: { children: React.ReactNode }) => {
   

    // Only render children after first mount
    return (
        <ProgressProvider 
            height="5px"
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
    );
};

export default Providers;