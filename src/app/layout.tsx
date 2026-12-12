import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KathaFlow — Sinhala Caption Studio",
  description: "Create accurate Sinhala and Sinhala-English captions for your media."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
