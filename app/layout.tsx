import type { Metadata } from "next";
import { Geist, Geist_Mono, Outfit } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import AuthContext from "@/context/AuthContext";
import { ThemeProvider } from "@/components/theme-provider";

const outfit = Outfit({ subsets: ["latin"], variable: "--font-sans" });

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
  description: "Atelier - Interior Design Management Studio",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} dark`} suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased bg-[#0C0E14] text-[#F0F2FA]`}
      >
        <ThemeProvider attribute="class" forcedTheme="dark" enableSystem={false}>
          <AuthContext>
            <Toaster position="top-center" richColors theme="dark" />
            {children}
          </AuthContext>
        </ThemeProvider>
      </body>
    </html>
  );
}
