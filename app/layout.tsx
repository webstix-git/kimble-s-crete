import type { Metadata, Viewport } from "next";
import { areaServed, pageMeta, site } from "@/lib/site";
import ScrollToTop from "@/components/ScrollToTop";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: pageMeta.home.title,
    template: `%s | ${site.name}`,
  },
  description: pageMeta.home.description,
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  formatDetection: {
    telephone: true,
    email: true,
    address: true,
  },
  openGraph: {
    title: pageMeta.home.title,
    description: pageMeta.home.description,
    url: site.url,
    siteName: site.name,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: site.ogImage,
        alt: `${site.name} concrete work in Rockford, IL`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: pageMeta.home.title,
    description: pageMeta.home.description,
    images: [site.ogImage],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0E0D0B",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: site.url,
      name: site.name,
      description: pageMeta.home.description,
      publisher: { "@id": `${site.url}/#business` },
      inLanguage: "en-US",
    },
    {
      "@type": "GeneralContractor",
      "@id": `${site.url}/#business`,
      name: site.name,
      description: pageMeta.home.description,
      url: site.url,
      image: `${site.url}${site.ogImage}`,
      telephone: "+1-815-601-3663",
      email: site.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: `${site.street} ${site.suite}`,
        addressLocality: "Rockford",
        addressRegion: "IL",
        postalCode: "61107",
        addressCountry: "US",
      },
      hasMap: site.mapsUrl,
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: [
            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
          ],
          opens: site.hours.opens,
          closes: site.hours.closes,
        },
      ],
      areaServed,
      knowsAbout: [
        "Concrete driveways",
        "Concrete patios",
        "Stamped concrete",
        "Decorative concrete",
        "Sidewalks and steps",
        "Foundations and footings",
        "Concrete slabs",
        "Curbs and edging",
        "Concrete repair",
      ],
      sameAs: [site.facebook, site.yelp],
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-KDRWM2L3"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
            `,
          }}
        />
        <script
          defer
          data-site="d4fb55262ee442c1"
          data-endpoint="https://ywwxvriolxwuqcwjaluh.supabase.co/functions/v1/track-event"
          src="https://midwestfamilyportal.com/track.js"
        />
        <link
          rel="preload"
          href="/fonts/archivo-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/archivo-narrow-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body suppressHydrationWarning>
        <ScrollToTop />
        {children}
      </body>
    </html>
  );
}
