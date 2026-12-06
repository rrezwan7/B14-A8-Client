import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteTheme } from "@/components/site-theme";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "StudioSpace | Creative studios for rent",
  description: "Discover creative studios, reserve time, and host your own workspace.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en" suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SiteTheme>
          <Suspense fallback={<div className="h-16 border-b" />}>
            <SiteHeader />
          </Suspense>
          {children}
          <SiteFooter />
        </SiteTheme>
      </body>
    </html>
  );
}
