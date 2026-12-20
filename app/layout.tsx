import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const SITE_URL = "https://patisserie-lanjaron.vercel.app";
const GOOGLE_MAPS_URL = "https://maps.google.com/?cid=6206471926360403712";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Pâtisserie Lanjaron — Depuis 1968 — Maârif, Casablanca",
  description:
    "Pâtisserie Lanjaron, une histoire de famille au cœur du Maârif depuis 1968. Pâtisserie fine, chocolaterie, glacerie et traiteur — commandez en un clic sur WhatsApp.",
  openGraph: {
    title: "Pâtisserie Lanjaron — Depuis 1968",
    description:
      "Pâtisserie fine, chocolaterie, glacerie et traiteur au cœur du Maârif, Casablanca. Commandez sur WhatsApp.",
    type: "website",
    locale: "fr_FR",
    images: [{ url: "/images/hero.webp", width: 1344, height: 768 }],
  },
};

/* Données structurées locale (LocalBusiness) — SEO & Google Maps */
const localBusiness = {
  "@context": "https://schema.org",
  "@type": "Bakery",
  name: "Pâtisserie Lanjaron",
  description:
    "Pâtisserie fine, boulangerie, chocolaterie, glacerie et traiteur au cœur du Maârif, Casablanca — depuis 1968.",
  url: SITE_URL,
  telephone: "+212522250490",
  hasMap: GOOGLE_MAPS_URL,
  address: {
    "@type": "PostalAddress",
    streetAddress: "16, place du Puy de Dôme",
    addressLocality: "Casablanca",
    addressRegion: "Maârif",
    addressCountry: "MA",
  },
  geo: { "@type": "GeoCoordinates", latitude: 33.584713, longitude: -7.636078 },
  openingHours: "Mo-Su 07:00-21:00",
  sameAs: [
    "https://www.instagram.com/patisserie_lanjaron",
    GOOGLE_MAPS_URL,
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness) }}
        />
      </body>
    </html>
  );
}
