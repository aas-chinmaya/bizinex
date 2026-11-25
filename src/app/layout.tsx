
import "./globals.css";

import type { Metadata, Viewport } from "next";
import { Saira, Geist } from "next/font/google";

import ToastProvider from "@/providers/ToastProvider";
import ReduxProvider from "@/providers/ReduxProvider";
import PwaProvider from "@/providers/PwaProvider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Biznex";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
});

const saira = Saira({
  subsets: ["latin"],
  variable: "--font-saira",
});


export const metadata: Metadata = {
  title: `${APP_NAME} ERP`,
  description:
    "Business management software for retail, grocery, pharmacy and more.",

  applicationName: `${APP_NAME} ERP`,

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },

  ...(process.env.NODE_ENV === "production" && {
    manifest: "/manifest.webmanifest",
  }),

  icons: {
    apple: "/icons/apple-touch-icon.png",
  },

  appleWebApp: {
    capable: true,
    title: APP_NAME,
    statusBarStyle: "default",
  },
};


export const viewport: Viewport = {
  themeColor: "#3A86FF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className={`${saira.variable} antialiased`}>
        <ReduxProvider>
          <TooltipProvider>
            <ToastProvider>
              <PwaProvider>
                {children}
              </PwaProvider>
            </ToastProvider>
          </TooltipProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
