import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NEVGO HQ - Brain + Nervous System",
  description: "Command center for AI agents orchestration. Brain (Hermes) + Nervous System (OpenClaw) unified control panel.",
  keywords: ["NEVGO", "AI Agents", "Orchestration", "Command Center", "Hermes", "OpenClaw"],
  authors: [{ name: "NEVGO Team" }],
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "NEVGO HQ - Command Center",
    description: "Brain + Nervous System unified control panel for AI agents",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
