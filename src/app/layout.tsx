import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "@videojs/react/video/skin.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter"
});

export const metadata: Metadata = {
  title: "creator.lk — Sinhala Caption Studio",
  description: "Create accurate Sinhala and Sinhala-English captions for your media."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.className} ${inter.variable}`}>{children}</body>
    </html>
  );
}
