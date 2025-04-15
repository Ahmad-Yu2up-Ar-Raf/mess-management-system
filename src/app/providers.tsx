'use client';

import { ProgressProvider } from '@bprogress/next/app';


const Providers = ({ children }: { children: React.ReactNode }) => {
   

    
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