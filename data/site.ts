// Tout ce qui nomme le produit est ici : changer le nom ou l'adresse se fait en un seul endroit.
// L'adresse du site, lue au moment du build : NEXT_PUBLIC_SITE_URL si elle est définie, sinon
// l'adresse de production que Vercel fournit (sans « https:// »).
const adresseVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE = {
  nom: "Boxbox",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (adresseVercel ? `https://${adresseVercel}` : "http://localhost:3000"),
  // Le nom vient en premier : c'est lui qu'on lit dans l'onglet.
  titre: "Boxbox : volant sim racing à monter et réparer soi-même",
  description:
    "Un volant de simulation à monter soi-même : une pièce casse, vous la changez. Jante interchangeable, kit à partir de 149 €, livraison offerte.",
} as const;

// Bleu électrique : la couleur vive de la page (aussi dans app/globals.css).
export const ACCENT = "#1f5bff";

// La seule action de la page : même texte et même prix partout.
export const ACTION = {
  texte: "Commander mon volant",
  prix: "149 €",
} as const;

export const REASSURANCES = [
  "Livraison offerte",
  "30 jours pour changer d'avis",
  "Pièces vendues à l'unité",
] as const;
