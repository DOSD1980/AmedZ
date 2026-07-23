import type { Metadata } from "next";
import "./globals.css";
import { TopNav } from "@/components/top-nav";

export const metadata: Metadata = {
  title: "AmedZ",
  description: "AI-assisted patient care & medication delivery platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-page text-ink">
        <TopNav />
        <div className="flex-1">{children}</div>
      </body>
    </html>
  );
}
