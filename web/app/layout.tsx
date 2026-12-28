import type { Metadata } from "next";
import { Inter, Inter_Tight, Archivo, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const bodyFont = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const headFont = Archivo({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  axes: ["wdth"],
});

const lmHeadFont = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-lm-head",
  display: "swap",
  weight: ["600", "700", "800"],
});

const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Earmarked · Money that only pays for what you meant",
  description:
    "Lock test USDC for school or care. It's released only when the provider delivers and the recipient approves.",
  icons: {
    icon: "/brand/earmarked-mark.svg",
    shortcut: "/brand/earmarked-mark.svg",
    apple: "/brand/earmarked-mark.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${headFont.variable} ${lmHeadFont.variable} ${monoFont.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
