import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SHOP_CONFIG } from "@/config/shop";
import "./globals.css";

export const metadata: Metadata = {
  title: `${SHOP_CONFIG.name} — ${SHOP_CONFIG.tagline}`,
  description: `Order flex banners, vinyl prints, and signage from ${SHOP_CONFIG.name}.`,
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f8fafc",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
