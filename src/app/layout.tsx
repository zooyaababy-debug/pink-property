import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

import { SITE } from "@/lib/constants";
import { organisationSchema, websiteSchema } from "@/lib/seo";
import { JsonLd } from "@/components/shared/json-ld";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { AuthProvider } from "@/components/providers/auth-provider";
import { SavedProvider } from "@/components/providers/saved-provider";
import { ListingQuotaProvider } from "@/components/providers/listing-quota-provider";
import { SiteChrome } from "@/components/layout/site-chrome";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { CompareTray } from "@/components/property/compare-tray";
import { ServiceWorkerRegistrar } from "@/components/providers/service-worker";
import { Toaster } from "@/components/ui/sonner";

const sans = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const heading = Plus_Jakarta_Sans({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — Buy, Rent & Invest in Verified Property`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "real estate India",
    "buy property",
    "rent flat",
    "commercial property",
    "new projects",
    "RERA approved",
    "property marketplace",
  ],
  authors: [{ name: SITE.name, url: SITE.url }],
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: SITE.shortName,
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: true },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: SITE.name,
    url: SITE.url,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#12141f" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <body className={`${sans.variable} ${heading.variable} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            <SavedProvider>
              <ListingQuotaProvider>
                <a
                  href="#main"
                  className="bg-brand focus:ring-brand/40 sr-only rounded-lg px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:ring-4"
                >
                  Skip to content
                </a>

                <SiteChrome header={<SiteHeader />} footer={<SiteFooter />}>
                  {children}
                </SiteChrome>

                <CompareTray />
                <ServiceWorkerRegistrar />
                <Toaster position="bottom-right" richColors closeButton />
              </ListingQuotaProvider>
            </SavedProvider>
          </AuthProvider>
        </ThemeProvider>

        <JsonLd data={[organisationSchema(), websiteSchema()]} />
      </body>
    </html>
  );
}
