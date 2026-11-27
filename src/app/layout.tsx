import type { Metadata, Viewport } from "next";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rijalul Fajr - Fajr Community Platform",
  description: "Uniting Muslim communities in Fajr prayer congregation across Addis Ababa, Ethiopia",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Rijalul Fajr",
  },
};

export const viewport: Viewport = {
  themeColor: "#126B50",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="icon" href="/icon-192.png" />
      </head>
      <body className="min-h-full flex flex-col bg-[#F7F5EF] text-[#202C35]">
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
