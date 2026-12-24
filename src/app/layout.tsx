import type { Metadata } from "next";
import { Inter, Noto_Sans_Devanagari, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { getSiteUrl } from "@/lib/utils";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const devanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-devanagari",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Neighbourhood Pharmacy — Live Medicine Stock & Pharmacist Care",
    template: "%s | Neighbourhood Pharmacy",
  },
  description:
    "Check indicative medicine availability, transparent MRP pricing, drug licence verification, and registered pharmacist details at your local Indian retail pharmacy.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Neighbourhood Pharmacy",
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jakarta.variable} ${devanagari.variable}`}
    >
      <body className="antialiased bg-[#F8FAF9] text-[#1F2937]">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
