import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { SERVICE_YEAR } from "@/themes";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: `Watchnight ${SERVICE_YEAR}`, // the year theme is unveiled at midnight, so it is not in the tab title
  description: "Church Watchnight Program Visuals",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${outfit.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
