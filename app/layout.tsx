import type { Metadata } from "next";
import { Barlow_Condensed, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import SmoothScroll from "@/components/SmoothScroll";
import MatchClock from "@/components/MatchClock";
import GrainOverlay from "@/components/ui/GrainOverlay";
import Cursor from "@/components/ui/Cursor";

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Matchday | Software Engineer · ML · Football · F1",
  description:
    "Personal portfolio of a software engineer working in ML. Football obsessive. F1 data nerd. This is the matchday.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${barlowCondensed.variable} ${dmSans.variable} ${jetbrainsMono.variable} antialiased`}
      >
        <SmoothScroll />
        <Navbar />
        <MatchClock />
        {children}
        <GrainOverlay />
        <Cursor />
      </body>
    </html>
  );
}
