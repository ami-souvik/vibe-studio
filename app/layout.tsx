import type { Metadata, Viewport } from "next";
import "./fonts.css";
import "./globals.css";
import { Toaster } from "sonner";
import AuthContext from "@/context/AuthContext";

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
  themeColor: "#0a0a0a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthContext>
          <Toaster position="top-center" richColors theme="light" />
          {children}
        </AuthContext>
      </body>
    </html>
  );
}
