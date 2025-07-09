
import type { Metadata, Viewport  } from "next";
 
import "@/styles/globals.css";
import "@/styles/theme.css";
import Providers from '../components/provider';
import { cookies } from 'next/headers';
import { cn } from "@/lib/utils";
import { fontVariables } from "@/lib/fonts";
import { siteConfig } from "@/config";



const META_THEME_COLORS = {
  light: '#ffffff',
  dark: '#09090b'
};

export const viewport: Viewport = {
  themeColor: META_THEME_COLORS.light
};



export const metadata: Metadata = siteConfig;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
    const cookieStore = await cookies();
  const activeThemeValue = cookieStore.get('active_theme')?.value;
  const isScaled = activeThemeValue?.endsWith('-scaled');
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
      <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                if (localStorage.theme === 'dark' || ((!('theme' in localStorage) || localStorage.theme === 'system') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.querySelector('meta[name="theme-color"]').setAttribute('content', '${META_THEME_COLORS.dark}')
                }
              } catch (_) {}
            `
          }}
        />
      </head>
      <body
             className={cn(
        'bg-background  font-sans antialiased',
        activeThemeValue ? `theme-${activeThemeValue}` : '',
        isScaled ? 'theme-scaled' : '',
        fontVariables
      )}
      
      >
 

<Providers  activeThemeValue={activeThemeValue as string}>
  <main className="   overflow-x-hidden">

  {children}
  </main>

  </Providers>
           
      
      </body>
    </html>
  );
}
