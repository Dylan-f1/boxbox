// Les formes de jante. Le dessin des monoplaces sert à la fois au volant 3D et au dessin de secours.
// Coordonnées du dessin SVG : 100 unités = 1 en 3D, y vers le bas, centre du volant en (0, 0).

export type Forme = "monoplace" | "boucle" | "papillon";
export type Jante = "ronde" | Forme;

// Un tracé : un point de départ [x, y], puis des segments.
// 2 nombres : droite. 4 : courbe quadratique. 6 : courbe de Bézier.
export type Trace = number[][];

type Monoplace = {
  nom: string;
  // Moitié droite du châssis, du milieu du haut au milieu du bas.
  chassis: Trace;
  // Ouverture où passent les doigts, côté droit.
  passeMain: Trace;
  // Points de la poignée droite, de haut en bas.
  poignee: [number, number][];
  // Épaisseur de la poignée : [position de 0 à 1, rayon en unités 3D].
  profil: [number, number][];
  // Repose-pouce droit : x, y, inclinaison.
  pouce: [number, number, number];
  // Taille de la plaque : plus elle est petite, plus les ouvertures sont dégagées.
  echelle: number;
  // Couronne de couleur autour de la molette centrale.
  couronne?: "arcenciel" | "jaune";
  // Gros boutons posés sur la jante : x, y, teinte, texte.
  reperes?: [number, number, "vert" | "rouge", string][];
};

export const MONOPLACES: Record<Forme, Monoplace> = {
  // Poignées ouvertes vers le bas.
  monoplace: {
    nom: "Ouverte",
    chassis: [
      [0, -150], [105, -150], [125, -134], [230, -134], [260, -134, 264, -95], [264, 40],
      [264, 120, 250, 174, 212, 174], [185, 174, 175, 145, 155, 120], [145, 110, 125, 110], [0, 110],
    ],
    passeMain: [
      [202, -95], [240, -60, 242, 40, 225, 88], [208, 118, 170, 95, 184, 50], [198, 5, 165, -55, 202, -95],
    ],
    poignee: [[220, -130], [260, -96], [270, -20], [260, 62], [244, 134], [212, 166]],
    profil: [[0, 0.19], [0.14, 0.27], [0.38, 0.35], [0.62, 0.27], [0.84, 0.33], [1, 0.25]],
    pouce: [232, -80, 0.5],
    echelle: 1,
  },
  // Deux poignées en boucle, refermées par une traverse basse arrondie.
  boucle: {
    nom: "Boucle",
    chassis: [
      [0, -158], [95, -158], [110, -158, 118, -142], [170, -140], [248, -140, 296, -98, 302, -24],
      [312, 56, 286, 132, 222, 174], [190, 195, 150, 198, 108, 188], [70, 178, 0, 176],
    ],
    passeMain: [
      [184, -86], [230, -70, 248, -12, 240, 42], [230, 104, 184, 140, 128, 142],
      [102, 140, 106, 118, 128, 108], [152, 94, 160, 60, 154, 18], [148, -34, 152, -92, 184, -86],
    ],
    poignee: [[150, -128], [224, -118], [268, -64], [278, 6], [264, 76], [224, 136], [164, 166], [66, 160]],
    profil: [[0, 0.12], [0.14, 0.24], [0.42, 0.34], [0.65, 0.32], [0.85, 0.22], [1, 0.12]],
    pouce: [230, -86, 0.75],
    echelle: 0.82,
    couronne: "arcenciel",
  },
  // Large, épaules hautes, poignées pincées au milieu et ventre bas.
  papillon: {
    nom: "Papillon",
    chassis: [
      [0, -178], [118, -178], [132, -178, 138, -160], [146, -148], [232, -148],
      [280, -148, 306, -120, 300, -84], [294, -56, 276, -44, 276, -14], [276, 26, 300, 62, 302, 108],
      [304, 156, 278, 182, 238, 180], [208, 178, 196, 156, 166, 148], [136, 142, 124, 170, 90, 172], [0, 172],
    ],
    passeMain: [
      [198, -72], [222, -66, 232, -36, 230, 4], [228, 54, 250, 92, 232, 114],
      [214, 130, 188, 118, 184, 92], [178, 56, 188, 22, 188, -14], [188, -48, 178, -78, 198, -72],
    ],
    poignee: [[236, -104], [262, -70], [254, -16], [257, 40], [272, 100], [262, 146], [224, 156], [180, 136]],
    profil: [[0, 0.16], [0.14, 0.25], [0.38, 0.26], [0.55, 0.27], [0.75, 0.34], [0.9, 0.27], [1, 0.14]],
    pouce: [250, -62, 0.35],
    echelle: 0.89,
    couronne: "jaune",
    reperes: [[-228, -114, "vert", "N"], [228, -114, "rouge", "P"]],
  },
};

export const FORMES = (Object.keys(MONOPLACES) as Forme[]).map((id) => ({ id, nom: MONOPLACES[id].nom }));

// Sur la jante ronde, la plaque est réduite pour tenir dans le cercle.
export const echelleFace = (jante: Jante) => (jante === "ronde" ? 0.86 : MONOPLACES[jante].echelle);

// Complète la moitié droite par son reflet, parcouru en sens inverse.
export function symetrique(demi: Trace): Trace {
  const reflet: Trace = [];
  for (let i = demi.length - 1; i > 0; i--) {
    const [x, y] = demi[i - 1].slice(-2);
    const controles = demi[i].slice(0, -2);
    const segment: number[] = [];
    for (let j = controles.length - 2; j >= 0; j -= 2) segment.push(-controles[j], controles[j + 1]);
    reflet.push([...segment, -x, y]);
  }
  return [...demi, ...reflet];
}
