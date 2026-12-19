import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pâtisserie Lanjaron — Depuis 1968 — Maârif, Casablanca",
  description:
    "Pâtisserie Lanjaron, une histoire de famille au cœur du Maârif depuis 1968. Pâtisserie fine, chocolaterie, glacerie et traiteur — commandez en un clic sur WhatsApp.",
  openGraph: {
    title: "Pâtisserie Lanjaron — Depuis 1968",
    description:
      "Pâtisserie fine, chocolaterie, glacerie et traiteur au cœur du Maârif, Casablanca. Commandez sur WhatsApp.",
    type: "website",
    locale: "fr_FR",
  },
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
      </body>
    </html>
  );
}
