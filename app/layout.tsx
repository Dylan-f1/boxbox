import type { Metadata } from "next";
import { Archivo, Gloock } from "next/font/google";
import { SITE } from "@/data/site";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });
const gloock = Gloock({ subsets: ["latin"], weight: "400", variable: "--font-gloock" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: SITE.titre,
  description: SITE.description,
  alternates: { canonical: "/" },
  openGraph: {
    title: SITE.titre,
    description: SITE.description,
    url: "/",
    siteName: SITE.nom,
    locale: "fr_FR",
    type: "website",
    images: [
      { url: "/partage.png", width: 1200, height: 630, alt: `Le volant ${SITE.nom} à monter soi-même` },
    ],
  },
  twitter: { card: "summary_large_image", images: ["/partage.png"] },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${archivo.variable} ${gloock.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
