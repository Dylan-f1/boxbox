export type Offre = {
  id: "kit" | "complet" | "monte";
  nom: string;
  prix: number;
  resume: string;
  contenu: string[];
  vedette?: boolean;
};

export const offres: Offre[] = [
  {
    id: "kit",
    nom: "Kit",
    prix: 149,
    resume: "L'essentiel pour monter votre premier volant.",
    contenu: [
      "Moyeu, plaque et visserie",
      "1 jante au choix : ronde ou monoplace (3 formes)",
      "2 palettes et 8 boutons",
      "Clé Allen et notice",
      "Garantie 2 ans",
    ],
  },
  {
    id: "complet",
    nom: "Kit complet",
    prix: 229,
    resume: "Deux jantes, et de quoi réparer sans attendre.",
    contenu: [
      "Tout le contenu du Kit",
      "La deuxième jante",
      "1 palette de rechange",
      "2 molettes de rechange",
      "Garantie 2 ans",
    ],
    vedette: true,
  },
  {
    id: "monte",
    nom: "Monté",
    prix: 349,
    resume: "Le Kit complet, assemblé et testé pour vous.",
    contenu: [
      "Tout le contenu du Kit complet",
      "Assemblage et contrôle de chaque bouton",
      "Prêt à brancher",
      "Garantie 3 ans",
    ],
  },
];
