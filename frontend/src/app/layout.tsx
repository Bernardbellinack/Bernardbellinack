import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "./providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: { default: "LearnHub — Learn anything, anywhere", template: "%s | LearnHub" },
  description: "A world-class online learning platform with thousands of courses, interactive exercises, and video lessons.",
  keywords: ["online learning", "courses", "education", "e-learning"],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "LearnHub",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-gray-50 text-gray-900 antialiased min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
