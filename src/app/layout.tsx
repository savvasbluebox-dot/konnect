import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import PhoneModeProvider from "@/components/PhoneModeProvider";
import PhoneBottomNav from "@/components/PhoneBottomNav";
import ToasterWrapper from "@/components/ToasterWrapper";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Konnect",
  description: "Connect and share with the community",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <PhoneModeProvider>
            {children}
            <PhoneBottomNav />
          </PhoneModeProvider>
          <ToasterWrapper />
        </ThemeProvider>
      </body>
    </html>
  );
}
