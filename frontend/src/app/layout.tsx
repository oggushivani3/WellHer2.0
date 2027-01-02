import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AuthSessionProvider } from "@/components/common/AuthSessionProvider";
import { Navbar } from "@/components/common/Navbar";
import { Footer } from "@/components/common/Footer";
import { WellHerAssistantWidget } from "@/components/common/WellHerAssistantWidget";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "WellHer — Personalised Women's Health & Wellness",
    template: "%s | WellHer",
  },
  description:
    "A calm, personalised women's wellness platform uniting NutriTech nutrition care, FemTech health insights, and Mental Wellbeing support.",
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
      className={`${jakarta.variable} ${fraunces.variable} min-h-full antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-cream text-ink">
        <AuthSessionProvider>
          <Navbar />
          <main className="flex-1 flex flex-col">{children}</main>
          <Footer />
          <WellHerAssistantWidget />
        </AuthSessionProvider>
      </body>
    </html>
  );
}
