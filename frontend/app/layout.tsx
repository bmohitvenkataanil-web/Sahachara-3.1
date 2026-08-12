import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/providers/theme-provider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Sahachaara — Your AI Travel Companion",
    template: "%s | Sahachaara",
  },
  description:
    "Sahachaara is an AI-powered travel companion that supports you before, during, and after every journey.",
  keywords: ["travel", "AI companion", "trip planner", "navigation", "Sahachaara"],
  authors: [{ name: "Sahachaara" }],
  openGraph: {
    title: "Sahachaara — Your AI Travel Companion",
    description:
      "An AI-powered travel companion that supports you before, during, and after every journey.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sahachaara — Your AI Travel Companion",
    description:
      "An AI-powered travel companion that supports you before, during, and after every journey.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

import { AICompanionProvider } from "@/lib/context/ai-companion-context";
import { AuthProvider } from "@/lib/context/auth-context";
import { SahaAICompanionDrawer, SahaFloatingTrigger } from "@/components/assistant";

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col antialiased bg-[var(--color-background)] text-[var(--color-text-primary)]">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <AuthProvider>
            <AICompanionProvider>
              {children}
              <SahaAICompanionDrawer />
              <SahaFloatingTrigger />
              <Toaster
                position="top-right"
                toastOptions={{
                  style: {
                    background: "var(--color-surface)",
                    color: "var(--color-text-primary)",
                    border: "1px solid var(--color-border)",
                    borderRadius: "var(--radius-md)",
                    fontFamily: "Inter, sans-serif",
                  },
                }}
              />
            </AICompanionProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

