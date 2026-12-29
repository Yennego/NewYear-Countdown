import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { THEME, SERVICE_YEAR } from "@/themes";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: `Watchnight ${SERVICE_YEAR} — ${THEME.name}`,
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
