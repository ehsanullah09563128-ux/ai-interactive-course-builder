import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "QualCraft AI — Interactive UK Qualification Course Builder",
  description:
    "Transform tutor-written UK qualification lecture notes into modern interactive learning experiences for tutor review.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en-GB"
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased transition-colors duration-200 dark:bg-[#0b1120] dark:text-slate-100">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
