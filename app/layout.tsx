import type React from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Providers from "@/components/shared/Provider";
import { Toaster } from "@/components/ui/sonner";
import "../styles/globals.css";

export const metadata: Metadata = {
  title: "bangkhuang.cuts",
  description: "Bạn hết “bâng khuâng” chưa?",
};

// Font thương hiệu dùng chung với landing page
const petale = localFont({
  src: "../assets/fonts/petale-semibold.otf",
  weight: "600",
  variable: "--font-petale",
  display: "swap",
});

export const viewport: Viewport = { themeColor: "#FDF1E3" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={petale.variable}>
      <body className="h-dvh overflow-hidden font-sans">
        <Providers>{children}</Providers>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
