export type Question = { question: string; reponse: string };

export const questions: Question[] = [
  {
    question: "Sur quelle base le volant se fixe-t-il ?",
    reponse:
      "Sur les bases qui acceptent un volant vissé sur platine. Avant de commander, comparez l'écartement de vos vis avec le plan fourni. Une base fermée, qui n'accepte que son propre volant, ne convient pas.",
  },
  {
    question: "Faut-il savoir souder ?",
    reponse:
      "Non. Les boutons, les palettes et l'écran se branchent par des connecteurs, puis tout se visse.",
  },
  {
    question: "Quels outils faut-il ?",
    reponse: "Un tournevis cruciforme et la clé Allen fournie dans chaque kit.",
  },
  {
    question: "Et si je ne suis pas satisfait ?",
    reponse:
      "Vous avez 30 jours pour le renvoyer, même déjà monté. Le remboursement est complet.",
  },
  {
    question: "Quand serai-je livré ?",
    reponse: "Sous 5 jours ouvrés en France métropolitaine, livraison offerte.",
  },
  {
    question: "À qui ce volant ne convient-il pas ?",
    reponse:
      "Si vous ne voulez jamais toucher à un tournevis, la réparation pièce par pièce ne vous servira pas.",
  },
];
