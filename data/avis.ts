// Avis fictifs, écrits pour le projet de cours. La page le signale à côté d'eux.
export type Avis = { prenom: string; contexte: string; texte: string };

export const avis: Avis[] = [
  {
    prenom: "Maud",
    contexte: "court en ligne le vendredi soir",
    texte:
      "J'ai cassé une palette à deux jours d'une course. Douze euros, dix minutes de tournevis, et j'étais sur la grille.",
  },
  {
    prenom: "Ilyes",
    contexte: "débute en simulation",
    texte:
      "J'ai commencé avec la jante ronde. Trois mois après, j'ai vissé la monoplace sur le même moyeu.",
  },
  {
    prenom: "Camille",
    contexte: "bricole le week-end",
    texte:
      "La notice se lit en un café. J'ai tout monté en une soirée, sans sortir le fer à souder.",
  },
];
