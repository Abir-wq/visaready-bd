import type { Metadata } from "next";
import { Anek_Bangla, Hind_Siliguri } from "next/font/google";
import "./globals.css";

// Headings: Anek Bangla (variable width, so the title can be set wider).
const display = Anek_Bangla({
  variable: "--font-display",
  subsets: ["latin", "bengali"],
  axes: ["wdth"],
});

// Body text: Hind Siliguri, made for Bangla and Latin text together.
const body = Hind_Siliguri({
  variable: "--font-body",
  subsets: ["latin", "bengali"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "VisaReady BD: Japan visa checklist",
  description:
    "Japan visa document checklist for Bangladeshi applicants, based on the official embassy requirements.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
