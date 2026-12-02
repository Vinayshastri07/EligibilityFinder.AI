import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Manrope } from "next/font/google";
import "./globals.css";
import Chatbot from "@/components/Chatbot";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "EligibilityFinder.AI — Find government schemes you're eligible for",
    template: "%s · EligibilityFinder.AI",
  },
  description:
    "Discover scholarships, subsidies, financial assistance and benefits that match your profile. One simple assessment, rule-based matching, and links to official websites.",
};

export const viewport: Viewport = {
  themeColor: "#173377",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={manrope.variable}>
      <body className="antialiased">
        {children}
        <Chatbot />
      </body>
    </html>
  );
}
