import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Outfit } from "next/font/google";
import "./fonts.css";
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
  appleWebApp: {
    capable: true,
    title: "Atelier",
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: "#1A1D2B",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} dark`} suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased bg-black text-[#F0F2FA]`}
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
