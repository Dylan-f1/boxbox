import { offres } from "@/data/offres";
import { SITE } from "@/data/site";

const prix = offres.map((offre) => offre.prix);

// Données structurées lues par les moteurs de recherche. Pas de note moyenne : les avis sont fictifs.
const produit = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: SITE.nom,
  description: SITE.description,
  image: `${SITE.url}/partage.png`,
  offers: {
    "@type": "AggregateOffer",
    lowPrice: Math.min(...prix).toFixed(2),
    highPrice: Math.max(...prix).toFixed(2),
    offerCount: offres.length,
    priceCurrency: "EUR",
    availability: "https://schema.org/InStock",
  },
};

export default function DonneesProduit() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(produit).replace(/</g, "\\u003c") }}
    />
  );
}
