import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus_Jakarta_Sans, Lora } from "next/font/google";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { siteConfig } from "@/config/site.config";
import { buildSchoolJsonLd } from "@/lib/seo";
import "./globals.css";

export const revalidate = 60;

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.shortName} - Website Resmi SD Negeri Wonocolo 4`,
    template: `%s - ${siteConfig.shortName}`,
  },
  description: siteConfig.description,
  keywords: [
    "SD Negeri Wonocolo 4",
    "SDN Wonocolo 4",
    "Sekolah Dasar Negeri Wonocolo",
    "SD Negeri Taman Sidoarjo",
    "Sekolah Dasar Sidoarjo",
    "PPDB SD Negeri Wonocolo 4",
  ],
  metadataBase: new URL(siteConfig.url),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `${siteConfig.shortName} - Website Resmi SD Negeri Wonocolo 4`,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/Logo-Sekolah.ico",
        alt: `Logo ${siteConfig.shortName}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.shortName} - Website Resmi SD Negeri Wonocolo 4`,
    description: siteConfig.description,
    images: ["/Logo-Sekolah.ico"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/Logo-Sekolah.ico",
    shortcut: "/Logo-Sekolah.ico",
    apple: "/Logo-Sekolah.ico",
  },
};

const schoolJsonLd = buildSchoolJsonLd();

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${lora.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schoolJsonLd) }}
        />
        <Suspense
          fallback={
            <div className="h-16 border-b border-navy-900/10 bg-white" />
          }
        >
          <Navbar />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
