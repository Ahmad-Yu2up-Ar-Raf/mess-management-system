import type { Metadata } from "next";

export const links = {
  sourceCode: "https://github.com/Ahmad-Yu2up-Ar-Raf",
  ownerName: "Ahmad Yusuf Ar-Rafi",
  ownerEmail: "yusufzolldyck@gmail.com",
  appUrl: "https://dormflow.vercel.app", 
  supportEmail: "ahmad.yusuf.pesat@gmail.com",
} as const;

export const appConfig = {
  name: "DormFlow",
  tagline: "Streamline Your Workforce Housing Management",
  description: "Comprehensive workforce housing management system for HR teams to efficiently manage dormitories, rooms, and employee accommodations with real-time tracking and analytics.",
  version: "1.0.0",
} as const;

export const siteConfig: Metadata = {
  title: {
    default: `${appConfig.name} - ${appConfig.tagline}`,
    template: `%s | ${appConfig.name}`,
  },
  description: appConfig.description,
  keywords: [
    // Core App Features
    "workforce housing management",
    "dormitory management system",
    "employee accommodation",
    "mess management",
    "room allocation system",
    "HR management tools",
    "housing administration",
    "employee housing tracker",
    "dormitory booking system",
    "workforce accommodation",
    
    // HR & Business Keywords
    "human resources",
    "HR software",
    "employee management",
    "workforce solutions",
    "corporate housing",
    "staff accommodation",
    "housing analytics",
    "occupancy management",
    "facility management",
    
    // Tech Stack Keywords
    "next.js application",
    "react web app",
    "typescript",
    "drizzle orm",
    "supabase",
    "modern web application",
    "responsive design",
    "real-time updates",
    "dashboard analytics",
    
    // SEO Keywords
    "mess management software",
    "dormitory management solution",
    "employee housing system",
    "workforce accommodation platform",
    "HR housing management",
  ] as Array<string>,
  
  authors: [
    {
      name: links.ownerName,
      url: links.sourceCode,
    }
  ],
  
  creator: links.ownerName,
  publisher: appConfig.name,
  
  metadataBase: new URL(links.appUrl),
  
  alternates: {
    canonical: "/",
  },
  
  openGraph: {
    type: "website",
    locale: "en_US",
    url: links.appUrl,
    title: `${appConfig.name} - ${appConfig.tagline}`,
    description: appConfig.description,
    siteName: appConfig.name,
    images: [
      {
        url: "/og-image.png", // Buat OG image 1200x630px
        width: 1200,
        height: 630,
        alt: `${appConfig.name} - Workforce Housing Management System`,
      },
    ],
  },
  
  twitter: {
    card: "summary_large_image",
    title: `${appConfig.name} - ${appConfig.tagline}`,
    description: appConfig.description,
    creator: "@yusuf", // Ganti dengan Twitter handle Anda
    images: ["/twitter-image.png"], // Buat Twitter image 1200x600px
  },
  
  robots: {
    index: true,
    follow: true,
    nocache: true,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  
  category: "Business Software",
  
  other: {
    "application-name": appConfig.name,
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-title": appConfig.name,
    "apple-mobile-web-app-status-bar-style": "black-translucent",
    "theme-color": "#2563eb",
    "color-scheme": "light dark",
  },
  
  // Schema.org structured data
  verification: {
    // google: "your-google-verification-code",
    // bing: "your-bing-verification-code",
  },
} as const;

// Additional SEO utilities
export const generatePageMetadata = (params: {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
}): Metadata => {
  const { title, description, path = "", image } = params;
  
  return {
    title: title ? `${title} | ${appConfig.name}` : siteConfig.title,
    description: description || appConfig.description,
    openGraph: {
      title: title ? `${title} | ${appConfig.name}` : `${appConfig.name} - ${appConfig.tagline}`,
      description: description || appConfig.description,
      url: `${links.appUrl}${path}`,
      images: image ? [{ url: image }] : siteConfig.openGraph?.images,
    },
    twitter: {
      title: title ? `${title} | ${appConfig.name}` : `${appConfig.name} - ${appConfig.tagline}`,
      description: description || appConfig.description,
      images: image ? [image] : siteConfig.twitter?.images,
    },
  };
};