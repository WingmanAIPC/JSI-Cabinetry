import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "WONK"],
});

export const metadata: Metadata = {
  title: {
    default: "JSI Cabinetry",
    template: "%s — JSI Cabinetry",
  },
  description:
    "Better kitchens start here. All-wood cabinetry with a high-end impression, at a fraction of custom cost. Visualize your kitchen, then find a JSI dealer.",
  icons: { icon: "/favicon.png" },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const pathname = (await headers()).get("x-pathname") || "";
  // Signed-in areas bring their own chrome.
  const chromeless = pathname.startsWith("/admin") || pathname.startsWith("/rep");

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-ivory">
        {chromeless ? null : (
          <Suspense fallback={null}>
            <SiteHeader />
          </Suspense>
        )}
        <main className="flex-1">{children}</main>
        {chromeless ? null : <SiteFooter />}
        <Toaster position="top-center" theme="light" />
      </body>
    </html>
  );
}
