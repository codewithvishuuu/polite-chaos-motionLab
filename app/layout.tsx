import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SiteProvider } from "@/components/site/SiteProvider";
import "./globals.css";

const bigShoulders = localFont({
  src: "../public/fonts/big-shoulders-display/BigShouldersDisplay.ttf",
  variable: "--font-big-shoulders",
  weight: "100 900",
  display: "swap",
  fallback: ["Arial Narrow", "sans-serif"],
});

const neueMontreal = localFont({
  src: [
    { path: "../public/fonts/neue-montral/PPNeueMontreal-Light.otf", weight: "300", style: "normal" },
    { path: "../public/fonts/neue-montral/PPNeueMontreal-Regular.otf", weight: "400", style: "normal" },
    { path: "../public/fonts/neue-montral/PPNeueMontreal-Medium.otf", weight: "500", style: "normal" },
    { path: "../public/fonts/neue-montral/PPNeueMontreal-Bold.otf", weight: "700", style: "normal" },
  ],
  variable: "--font-neue",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

const geistMono = localFont({
  src: "../public/fonts/geist-mono/geist-mono-variable.ttf",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
  fallback: ["Courier New", "monospace"],
});

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

const siteDescription =
  "Polite Chaos is a creative studio shaping digital worlds through motion, color, and story. We build visuals, stories, and systems for people who like their creativity a little unpredictable.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "POLITE CHAOS - Motion & Design Studio",
    template: "%s - Polite Chaos",
  },
  description: siteDescription,
  applicationName: "Polite Chaos",
  openGraph: {
    type: "website",
    siteName: "Polite Chaos",
    title: "POLITE CHAOS - Motion & Design Studio",
    description: siteDescription,
    url: "/",
    images: [
      {
        url: "/featured-work/work-1.jpg",
        width: 2400,
        height: 1350,
        alt: "POLITE CHAOS featured work — Citychild",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "POLITE CHAOS - Motion & Design Studio",
    description: siteDescription,
    images: ["/featured-work/work-1.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#EAEAE2",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${bigShoulders.variable} ${neueMontreal.variable} ${geistMono.variable}`}>
      <body className="bg-bone font-sans text-ink antialiased">
        <SiteProvider>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:rounded-md focus:bg-ink focus:px-4 focus:py-3 focus:text-bone"
          >
            Skip to content
          </a>
          {children}
        </SiteProvider>
      </body>
    </html>
  );
}
