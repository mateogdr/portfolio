import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/MotionProvider";
import { personalInfo } from "@/lib/data";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

export const metadata: Metadata = {
  // Absolute base for OG image and icon URLs.
  metadataBase: new URL(SITE_URL),
  title: `${personalInfo.name} — ${personalInfo.title}`,
  description: personalInfo.subtitle,
  keywords: [
    personalInfo.name,
    "data systems engineering",
    "data engineering",
    "data science",
    "machine learning",
    "AI tools",
    "Python",
    "SQL",
    "ETSIT-UPM",
    "Madrid",
  ],
  authors: [{ name: personalInfo.name }],
  alternates: { canonical: "/" },
  openGraph: {
    title: personalInfo.name,
    description: personalInfo.subtitle,
    type: "website",
    url: "/",
    siteName: SITE_NAME,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: personalInfo.name,
    description: personalInfo.subtitle,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#f3f4fb",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={geist.variable}>
      <body className="bg-ground font-sans text-ink antialiased">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
