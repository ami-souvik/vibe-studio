import type { Metadata } from "next";
import { Geist, Geist_Mono, Outfit, Newsreader } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import AuthContext from "@/context/AuthContext";
import { ThemeProvider } from "@/components/theme-provider";
import { AccentProvider } from "@/components/accent-provider";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-sans" });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-serif", style: "italic" });
const newsreaderNormal = Newsreader({ subsets: ["latin"], variable: "--font-serif-normal" });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Atelier",
  description: "Atelier - Interior Design Mangement Studio",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} ${newsreader.variable} ${newsreaderNormal.variable}`}
      suppressHydrationWarning
    >
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased bg-[#FBFBFB] text-[#1A1A1A]`}
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AccentProvider>
            <AuthContext>
              <Toaster position="top-center" richColors />
              {children}
            </AuthContext>
          </AccentProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
