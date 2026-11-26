export type Piece = {
  id: "moyeu" | "jante" | "palettes" | "plaque" | "boutons";
  nom: string;
  prix: string;
  detail: string;
  // Avancement du défilement (de 0 à 1) auquel la pièce commence à se fixer.
  debut: number;
};

// Dans l'ordre du montage.
export const pieces: Piece[] = [
  { id: "moyeu", nom: "Le moyeu", prix: "39 €", detail: "La pièce que vous gardez, quoi qu'il arrive.", debut: -0.1 },
  { id: "jante", nom: "La jante", prix: "49 €", detail: "Ronde, ou monoplace en trois formes.", debut: 0.1 },
  { id: "palettes", nom: "Les palettes", prix: "12 € pièce", detail: "La même à gauche et à droite.", debut: 0.28 },
  { id: "plaque", nom: "La plaque", prix: "29 €", detail: "Elle porte l'écran et les molettes.", debut: 0.46 },
  { id: "boutons", nom: "Les boutons", prix: "3 € pièce", detail: "Ils s'enfichent, sans soudure.", debut: 0.64 },
];

// Avancement à partir duquel le volant est entièrement monté.
export const MONTE = 0.84;
