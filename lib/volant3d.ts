// Le volant en 3D, modélisé avec du code. La monoplace reprend l'architecture d'un volant
// de course actuel : un bloc en carbone, deux poignées moulées, un grand écran et des molettes.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { cadran, carbone, ecran, grain, inscription } from "./textures";
import { MONTE, pieces, type Piece } from "@/data/pieces";
import { MONOPLACES, echelleFace, symetrique, type Forme, type Jante, type Trace } from "@/data/jantes";

export type { Jante };

const DUREE = 0.16;
const FACE = 0.28; // profondeur de la face avant de la plaque

type Depart = { x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number };
type Mobile = { groupe: THREE.Group; base: THREE.Vector3; debut: number; depart: Depart };
type Teinte = "bouton" | "graphite" | "blanc" | "jaune" | "rouge" | "vert";

const debutDe = (id: Piece["id"]) => pieces.find((piece) => piece.id === id)!.debut;

function creerMatieres(accent: string) {
  const tissage = carbone(2.4, 2.4);
  const tissageFace = carbone(3, 3);
  const relief = grain(36, 5);
  const verni = { metalness: 0.25, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.16 };
  const plastique = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.32 });
  return {
    carbone: new THREE.MeshPhysicalMaterial({ map: tissage, ...verni }),
    // Face avant : même tissage, plus sombre et plus mat, pour que l'écran et les boutons ressortent.
    face: new THREE.MeshPhysicalMaterial({
      map: tissageFace,
      color: "#8b8f97",
      metalness: 0.2,
      roughness: 0.55,
      clearcoat: 0.6,
      clearcoatRoughness: 0.3,
    }),
    cuir: new THREE.MeshStandardMaterial({ color: "#23252b", roughness: 0.86, bumpMap: relief, bumpScale: 2.5 }),
    alu: new THREE.MeshStandardMaterial({ color: "#c3cad4", metalness: 1, roughness: 0.34 }),
    or: new THREE.MeshStandardMaterial({ color: "#d9a441", metalness: 1, roughness: 0.3 }),
    metalSombre: new THREE.MeshStandardMaterial({ color: "#444b56", metalness: 1, roughness: 0.42 }),
    noir: new THREE.MeshPhysicalMaterial({ color: "#0a0b0e", roughness: 0.25, clearcoat: 1 }),
    // Noir laqué des palettes, qui tranche avec le tissage du châssis.
    laque: new THREE.MeshPhysicalMaterial({
      color: "#0e1013",
      metalness: 0.1,
      roughness: 0.68,
      clearcoat: 0.2,
      clearcoatRoughness: 0.5,
    }),
    graphite: plastique("#2b2f37"),
    blanc: plastique("#d9dde3"),
    jaune: plastique("#f2c200"),
    rouge: plastique("#d51f2b"),
    vert: plastique("#12a54f"),
    anodise: new THREE.MeshStandardMaterial({ color: accent, metalness: 0.75, roughness: 0.28 }),
    bouton: new THREE.MeshStandardMaterial({ color: accent, roughness: 0.32 }),
    couture: new THREE.MeshStandardMaterial({ color: accent, roughness: 0.65 }),
  };
}
type Matieres = ReturnType<typeof creerMatieres>;

function maillage(geometrie: THREE.BufferGeometry, matiere: THREE.Material, x = 0, y = 0, z = 0) {
  const objet = new THREE.Mesh(geometrie, matiere);
  objet.position.set(x, y, z);
  objet.castShadow = true;
  objet.receiveShadow = true;
  return objet;
}

// Surface plate portant une texture (écran, marquages).
function etiquette(texture: THREE.Texture, largeur: number, hauteur: number, x: number, y: number, z: number) {
  const objet = new THREE.Mesh(
    new THREE.PlaneGeometry(largeur, hauteur),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false }),
  );
  objet.position.set(x, y, z);
  return objet;
}

// Cylindre dont l'axe pointe vers le visiteur.
function disque(rayon: number, epaisseur: number, segments = 40) {
  return new THREE.CylinderGeometry(rayon, rayon, epaisseur, segments).rotateX(Math.PI / 2);
}

// Cylindre cranté, pour les molettes (axe vertical avant rotation).
function cranter(rayon: number, hauteur: number) {
  const crans = new THREE.CylinderGeometry(rayon, rayon * 1.05, hauteur, 56, 1);
  const sommets = crans.attributes.position;
  for (let i = 0; i < sommets.count; i++) {
    const x = sommets.getX(i);
    const z = sommets.getZ(i);
    const rang = Math.round((Math.atan2(z, x) / (Math.PI * 2)) * 56);
    if (Math.hypot(x, z) > rayon / 2 && Math.abs(rang % 2) === 1) {
      sommets.setX(i, x * 0.88);
      sommets.setZ(i, z * 0.88);
    }
  }
  const nu = crans.toNonIndexed();
  nu.computeVertexNormals();
  return nu;
}

function pave(l: number, h: number, p: number, arrondi = 0.05) {
  return new RoundedBoxGeometry(l, h, p, 4, arrondi);
}

// Polygone aux coins adoucis, à partir de coordonnées du dessin SVG (100 unités = 1, y inversé).
function polygone(points: number[][], rayon: number) {
  const v = points.map(([x, y]) => new THREE.Vector2(x / 100, -y / 100));
  const forme = new THREE.Shape();
  v.forEach((coin, i) => {
    const avant = v[(i + v.length - 1) % v.length];
    const apres = v[(i + 1) % v.length];
    const entree = coin.clone().add(avant.clone().sub(coin).setLength(rayon));
    const sortie = coin.clone().add(apres.clone().sub(coin).setLength(rayon));
    if (i === 0) forme.moveTo(entree.x, entree.y);
    else forme.lineTo(entree.x, entree.y);
    forme.quadraticCurveTo(coin.x, coin.y, sortie.x, sortie.y);
  });
  forme.closePath();
  return forme;
}

const PLAQUE = [
  [-105, -142], [105, -142], [126, -122], [188, -118], [196, -56], [178, 10], [196, 68],
  [150, 108], [-150, 108], [-196, 68], [-178, 10], [-196, -56], [-188, -118], [-126, -122],
];

const BOUTONS: [number, number, Teinte, string][] = [
  [-160, -86, "bouton", "PIT"],
  [-128, -56, "vert", "N"],
  [-150, -18, "jaune", "RAD"],
  [-150, 58, "graphite", "BB"],
  [160, -86, "rouge", "OT"],
  [128, -56, "blanc", "DRS"],
  [150, -18, "bouton", "OK"],
  [150, 58, "graphite", "MAP"],
];

// Reporte un tracé du dessin sur un chemin 3D ; « cote » = -1 le reflète à gauche.
function tracer<T extends THREE.Path>(chemin: T, [depart, ...segments]: Trace, cote = 1) {
  const x = (v: number) => (cote * v) / 100;
  const y = (v: number) => -v / 100;
  chemin.moveTo(x(depart[0]), y(depart[1]));
  for (const s of segments) {
    if (s.length === 2) chemin.lineTo(x(s[0]), y(s[1]));
    else if (s.length === 4) chemin.quadraticCurveTo(x(s[0]), y(s[1]), x(s[2]), y(s[3]));
    else chemin.bezierCurveTo(x(s[0]), y(s[1]), x(s[2]), y(s[3]), x(s[4]), y(s[5]));
  }
  return chemin;
}

// Tour du châssis monoplace.
const formeMonoplace = (forme: Forme) => tracer(new THREE.Shape(), symetrique(MONOPLACES[forme].chassis));

// Épaisseur d'une poignée à la position u, d'après son profil.
function rayonSelon(profil: [number, number][]) {
  return (u: number) => {
    const i = Math.max(1, profil.findIndex(([v]) => v >= u));
    const [u0, r0] = profil[i - 1];
    const [u1, r1] = profil[i];
    return THREE.MathUtils.lerp(r0, r1, THREE.MathUtils.smoothstep(u, u0, u1));
  };
}

// Tube dont le rayon varie le long de la courbe.
function tubeMoule(courbe: THREE.Curve<THREE.Vector3>, rayon: (u: number) => number) {
  const segments = 100;
  const cotes = 36;
  const geometrie = new THREE.TubeGeometry(courbe, segments, 1, cotes);
  const sommets = geometrie.attributes.position;
  const point = new THREE.Vector3();
  for (let i = 0; i <= segments; i++) {
    const centre = courbe.getPointAt(i / segments);
    const r = rayon(i / segments);
    for (let j = 0; j <= cotes; j++) {
      const k = i * (cotes + 1) + j;
      point.fromBufferAttribute(sommets, k).sub(centre).multiplyScalar(r).add(centre);
      sommets.setXYZ(k, point.x, point.y, point.z);
    }
  }
  return geometrie;
}

function contourRond() {
  return Array.from({ length: 200 }, (_, i) => {
    const a = (i / 200) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * 2.45, Math.sin(a) * 2.45, 0);
  });
}

// Surpiqûres le long d'une poignée.
function coudre(
  courbe: THREE.Curve<THREE.Vector3>,
  rayon: (u: number) => number,
  nombre: number,
  matiere: THREE.Material,
) {
  const points = new THREE.InstancedMesh(pave(0.075, 0.017, 0.014, 0.006), matiere, nombre);
  const modele = new THREE.Object3D();
  const face = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < nombre; i++) {
    const u = (i + 0.5) / nombre;
    const point = courbe.getPointAt(u);
    const tangente = courbe.getTangentAt(u).normalize();
    const dedans = new THREE.Vector3().crossVectors(face, tangente).normalize();
    if (dedans.dot(point) > 0) dedans.negate();
    modele.position
      .copy(point)
      .addScaledVector(face, rayon(u) * 0.93)
      .addScaledVector(dedans, rayon(u) * 0.37);
    modele.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), tangente);
    modele.rotateZ(0.55);
    modele.updateMatrix();
    points.setMatrixAt(i, modele.matrix);
  }
  return points;
}

// Branche usinée : évasée côté plaque, ajourée, vissée à ses deux bouts.
// Elle part du point (x, y) dans la direction donnée par l'angle.
function creerBranche(
  { x, y, angle, longueur, large, etroit }: Record<"x" | "y" | "angle" | "longueur" | "large" | "etroit", number>,
  m: Matieres,
) {
  const forme = new THREE.Shape();
  forme.moveTo(0, -large / 2);
  forme.lineTo(longueur, -etroit / 2);
  forme.lineTo(longueur, etroit / 2);
  forme.lineTo(0, large / 2);
  forme.closePath();
  const jour = new THREE.Path();
  const rayon = Math.max(etroit * 0.2, 0.045);
  jour.absarc(longueur * 0.34, 0, rayon, Math.PI / 2, Math.PI * 1.5, false);
  jour.absarc(longueur * 0.66, 0, rayon, -Math.PI / 2, Math.PI / 2, false);
  forme.holes.push(jour);
  const geometrie = new THREE.ExtrudeGeometry(forme, {
    depth: 0.09,
    bevelThickness: 0.022,
    bevelSize: 0.022,
    bevelSegments: 3,
    curveSegments: 16,
  });
  const groupe = new THREE.Group();
  groupe.position.set(x, y, 0);
  groupe.rotation.z = angle;
  groupe.add(maillage(geometrie, m.metalSombre, 0, 0, -0.09));
  for (const vis of [longueur * 0.12, longueur * 0.86]) {
    groupe.add(maillage(disque(0.045, 0.04, 20), m.alu, vis, 0, 0.03));
    groupe.add(maillage(disque(0.02, 0.02, 6), m.noir, vis, 0, 0.05));
  }
  return groupe;
}

function creerMonoplace(nom: Forme, m: Matieres) {
  const groupe = new THREE.Group();
  const { passeMain, poignee, profil, reperes, pouce: [pouceX, pouceY, inclinaison] } = MONOPLACES[nom];
  const rayonPoignee = rayonSelon(profil);
  for (const [x, y, teinte, texte] of reperes ?? []) {
    const repere = creerBouton(teinte, texte, m);
    repere.position.set(x / 100, -y / 100, 0.04);
    repere.scale.setScalar(1.35);
    groupe.add(repere);
  }

  // Châssis en carbone, ouvert au centre (la plaque s'y fixe) et sur les côtés (les mains).
  const forme = formeMonoplace(nom);
  for (const cote of [-1, 1]) forme.holes.push(tracer(new THREE.Path(), passeMain, cote));
  forme.holes.push(polygone([[-98, -90], [98, -90], [98, 72], [-98, 72]], 0.2));
  const chassis = new THREE.ExtrudeGeometry(forme, {
    depth: 0.12,
    bevelThickness: 0.05,
    bevelSize: 0.045,
    bevelSegments: 5,
    curveSegments: 32,
  });
  groupe.add(maillage(chassis, m.carbone, 0, 0, -0.12));

  for (const cote of [-1, 1]) {
    const courbe = new THREE.CatmullRomCurve3(
      poignee.map(([x, y]) => new THREE.Vector3((cote * x) / 100, -y / 100, 0)),
      false,
      "centripetal",
    );
    groupe.add(maillage(tubeMoule(courbe, rayonPoignee), m.cuir));
    groupe.add(coudre(courbe, rayonPoignee, 40, m.couture));
    for (const u of [0, 1]) {
      const bout = courbe.getPointAt(u);
      const calotte = new THREE.SphereGeometry(rayonPoignee(u), 36, 20);
      groupe.add(maillage(calotte, m.cuir, bout.x, bout.y, bout.z));
    }
    const point = courbe.getPointAt(0.94);
    const anneau = new THREE.TorusGeometry(rayonPoignee(0.94), 0.026, 12, 48);
    const bague = maillage(anneau, m.anodise, point.x, point.y, point.z);
    bague.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), courbe.getTangentAt(0.94));
    groupe.add(bague);
    // Repose-pouce
    const repose = new THREE.SphereGeometry(1, 36, 20).scale(0.32, 0.17, 0.22);
    const pouce = maillage(repose, m.cuir, (cote * pouceX) / 100, -pouceY / 100, 0.14);
    pouce.rotation.z = cote * inclinaison;
    groupe.add(pouce);
  }
  return groupe;
}

function creerRonde(m: Matieres) {
  const groupe = new THREE.Group();
  const cercle = new THREE.CatmullRomCurve3(contourRond(), true);
  groupe.add(maillage(new THREE.TorusGeometry(2.45, 0.22, 32, 260), m.cuir));
  groupe.add(coudre(cercle, () => 0.22, 150, m.couture));
  const repere = maillage(new THREE.TorusGeometry(2.45, 0.228, 32, 24, 0.13), m.anodise);
  repere.rotation.z = Math.PI / 2 - 0.065;
  groupe.add(repere);
  for (const cote of [-1, 1]) {
    const angle = cote === 1 ? 0 : Math.PI;
    groupe.add(creerBranche({ x: cote * 1.4, y: -0.11, angle, longueur: 1, large: 0.46, etroit: 0.3 }, m));
  }
  groupe.add(creerBranche({ x: 0, y: -0.82, angle: -Math.PI / 2, longueur: 1.6, large: 0.48, etroit: 0.32 }, m));
  return groupe;
}

const creerJante = (jante: Jante, m: Matieres) => (jante === "ronde" ? creerRonde(m) : creerMonoplace(jante, m));

function creerMoyeu(m: Matieres) {
  const groupe = new THREE.Group();
  groupe.add(maillage(disque(0.76, 0.24, 64), m.alu, 0, 0, -0.34));
  groupe.add(maillage(disque(0.44, 0.55, 48), m.metalSombre, 0, 0, -0.72));
  groupe.add(maillage(new THREE.TorusGeometry(0.45, 0.06, 16, 64), m.anodise, 0, 0, -0.62));
  groupe.add(maillage(new THREE.TorusGeometry(0.36, 0.045, 16, 64), m.anodise, 0, 0, -0.21));
  groupe.add(maillage(disque(0.2, 0.08), m.metalSombre, 0, 0, -0.2));
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const x = Math.cos(angle) * 0.6;
    const y = Math.sin(angle) * 0.6;
    groupe.add(maillage(disque(0.075, 0.07, 20), m.metalSombre, x, y, -0.2));
    groupe.add(maillage(disque(0.035, 0.03, 6), m.noir, x, y, -0.155));
    // Vis arrière de la platine
    groupe.add(maillage(disque(0.065, 0.06, 20), m.metalSombre, x, y, -0.47));
    groupe.add(maillage(disque(0.03, 0.03, 6), m.noir, x, y, -0.505));
  }
  // Attache rapide : la bague et les broches qui relient le volant à la base.
  groupe.add(maillage(new THREE.TorusGeometry(0.39, 0.045, 16, 64), m.alu, 0, 0, -1));
  groupe.add(maillage(disque(0.28, 0.12), m.noir, 0, 0, -1.01));
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const broche = disque(0.028, 0.07, 12);
    groupe.add(maillage(broche, m.or, Math.cos(angle) * 0.17, Math.sin(angle) * 0.17, -1.09));
  }
  return groupe;
}

// Contour d'une lame, décrit côté droit : un point de départ puis des courbes de Bézier
// (deux points de contrôle et l'arrivée). « liseres » désigne les courbes soulignées en couleur.
type Lame = {
  depart: [number, number];
  courbes: [number, number, number, number, number, number][];
  liseres: number[];
  // Fente d'allègement : centre, demi-longueur, demi-largeur et inclinaison.
  jour?: [x: number, y: number, rayonX: number, rayonY: number, angle: number];
};

// Bras fin depuis la charnière, puis lame en croissant qui suit la poignée.
const PALETTE_VITESSES: Lame = {
  depart: [1.44, 0.12],
  courbes: [
    [1.64, 0.14, 1.86, 0.3, 2.02, 0.58],
    [2.12, 0.78, 2.36, 0.84, 2.48, 0.66],
    [2.66, 0.4, 2.64, -0.16, 2.42, -0.58],
    [2.31, -0.76, 2.1, -0.73, 2.1, -0.55],
    [2.15, -0.36, 2.16, -0.17, 1.94, -0.15],
    [1.78, -0.14, 1.6, -0.14, 1.44, -0.14],
    [1.44, -0.05, 1.44, 0.03, 1.44, 0.12],
  ],
  liseres: [1, 2, 3],
  jour: [1.78, 0.015, 0.17, 0.045, 0.14],
};

// Levier en goutte, étroit à la charnière.
const PALETTE_EMBRAYAGE: Lame = {
  depart: [0.76, -0.92],
  courbes: [
    [0.85, -0.92, 0.95, -0.92, 1.04, -0.92],
    [1.07, -1.11, 1.24, -1.18, 1.43, -1.31],
    [1.6, -1.43, 1.53, -1.66, 1.32, -1.67],
    [1.09, -1.68, 0.94, -1.51, 0.86, -1.33],
    [0.81, -1.2, 0.76, -1.07, 0.76, -0.92],
  ],
  liseres: [2, 3],
};

// Lame en carbone ajourée, bordée d'un liseré anodisé, articulée autour du pivot donné.
function creerLame(lame: Lame, cote: 1 | -1, pivot: [number, number], m: Matieres) {
  const forme = new THREE.Shape();
  forme.moveTo(cote * lame.depart[0], lame.depart[1]);
  for (const [ax, ay, bx, by, x, y] of lame.courbes) {
    forme.bezierCurveTo(cote * ax, ay, cote * bx, by, cote * x, y);
  }
  if (lame.jour) {
    const [x, y, rayonX, rayonY, angle] = lame.jour;
    forme.holes.push(new THREE.Path().absellipse(cote * x, y, rayonX, rayonY, 0, Math.PI * 2, false, cote * angle));
  }
  const geometrie = new THREE.ExtrudeGeometry(forme, {
    depth: 0.05,
    bevelThickness: 0.022,
    bevelSize: 0.02,
    bevelSegments: 4,
    curveSegments: 40,
  });

  const contenu = new THREE.Group();
  contenu.position.set(-cote * pivot[0], -pivot[1], 0);
  contenu.add(maillage(geometrie, m.laque, 0, 0, -0.025));
  const bord = new THREE.CurvePath<THREE.Vector3>();
  for (const i of lame.liseres) {
    const depuis = i === 0 ? lame.depart : (lame.courbes[i - 1].slice(4) as [number, number]);
    const [ax, ay, bx, by, x, y] = lame.courbes[i];
    const v = (px: number, py: number) => new THREE.Vector3(cote * px, py, 0);
    bord.add(new THREE.CubicBezierCurve3(v(...depuis), v(ax, ay), v(bx, by), v(x, y)));
  }
  contenu.add(maillage(new THREE.TubeGeometry(bord, 90, 0.034, 12), m.anodise));

  const groupe = new THREE.Group();
  groupe.position.set(cote * pivot[0], pivot[1], -0.5);
  groupe.add(contenu);
  return groupe;
}

function creerPalette(cote: 1 | -1, m: Matieres) {
  const groupe = new THREE.Group();

  // Palette de vitesses, légèrement ouverte vers l'arrière.
  const vitesses = creerLame(PALETTE_VITESSES, cote, [1.46, 0], m);
  vitesses.rotation.y = cote * 0.14;
  // Palette d'embrayage, qui dépasse sous le châssis.
  const embrayage = creerLame(PALETTE_EMBRAYAGE, cote, [0.9, -0.93], m);
  embrayage.rotation.x = 0.18;
  groupe.add(vitesses, embrayage);

  // Charnières usinées, vissées au dos du châssis : un bloc, un axe et ses deux têtes.
  groupe.add(maillage(pave(0.28, 0.5, 0.14, 0.04), m.metalSombre, cote * 1.37, -0.01, -0.37));
  groupe.add(maillage(new THREE.CylinderGeometry(0.07, 0.07, 0.62, 24), m.alu, cote * 1.47, -0.01, -0.49));
  for (const y of [-0.33, 0.31]) {
    groupe.add(maillage(new THREE.CylinderGeometry(0.095, 0.095, 0.05, 24), m.anodise, cote * 1.47, y, -0.49));
  }
  groupe.add(maillage(disque(0.1, 0.22), m.alu, cote * 1.36, -0.01, -0.2));
  for (const y of [-0.16, 0.14]) {
    groupe.add(maillage(disque(0.045, 0.04, 20), m.alu, cote * 1.31, y, -0.455));
    groupe.add(maillage(disque(0.02, 0.02, 6), m.noir, cote * 1.31, y, -0.48));
  }
  groupe.add(maillage(pave(0.44, 0.18, 0.14, 0.04), m.metalSombre, cote * 0.9, -0.85, -0.37));
  const axe = new THREE.CylinderGeometry(0.06, 0.06, 0.56, 24).rotateZ(Math.PI / 2);
  groupe.add(maillage(axe, m.alu, cote * 0.9, -0.93, -0.49));
  for (const x of [0.61, 1.19]) {
    const tete = new THREE.CylinderGeometry(0.082, 0.082, 0.045, 24).rotateZ(Math.PI / 2);
    groupe.add(maillage(tete, m.anodise, cote * x, -0.93, -0.49));
  }
  groupe.add(maillage(disque(0.08, 0.24), m.alu, cote * 0.9, -0.85, -0.2));
  return groupe;
}

// Molette à crans entourée de son cadran numéroté.
function creerMolette(rayon: number, sommet: THREE.Material, m: Matieres) {
  const groupe = new THREE.Group();
  groupe.add(etiquette(cadran(), rayon * 3.4, rayon * 3.4, 0, 0, 0.012));
  groupe.add(maillage(cranter(rayon, 0.2).rotateX(Math.PI / 2), m.metalSombre, 0, 0, 0.1));
  groupe.add(maillage(disque(rayon * 0.72, 0.05), sommet, 0, 0, 0.215));
  groupe.add(maillage(pave(0.035, rayon * 0.6, 0.025, 0.01), m.noir, 0, rayon * 0.36, 0.245));
  return groupe;
}

// Couronne de secteurs colorés posée à plat autour de la molette centrale.
function creerCouronne(teintes: string[], interieur: number, exterieur: number, z: number) {
  const groupe = new THREE.Group();
  const part = (Math.PI * 2) / teintes.length;
  teintes.forEach((color, i) => {
    const secteur = new THREE.RingGeometry(interieur, exterieur, 12, 1, i * part, part * 0.9);
    groupe.add(maillage(secteur, new THREE.MeshStandardMaterial({ color, roughness: 0.4 }), 0, 0, z));
  });
  return groupe;
}

function creerPlaque(m: Matieres, accent: string) {
  const groupe = new THREE.Group();
  const forme = polygone(PLAQUE, 0.16);
  const reglages = { bevelSegments: 5, curveSegments: 24 };
  const fond = new THREE.ExtrudeGeometry(forme, { depth: 0.05, bevelThickness: 0.025, bevelSize: 0.04, ...reglages });
  groupe.add(maillage(fond, m.metalSombre, 0, 0, -0.07));
  const corps = new THREE.ExtrudeGeometry(forme, { depth: 0.2, bevelThickness: 0.06, bevelSize: 0.02, ...reglages });
  groupe.add(maillage(corps, m.face, 0, 0, 0.02));
  // Bossage arrière, qui vient s'appuyer sur le moyeu.
  groupe.add(maillage(disque(0.66, 0.1, 64), m.metalSombre, 0, 0, -0.15));

  // Écran
  groupe.add(maillage(pave(1.9, 1.06, 0.12, 0.08), m.noir, 0, 0.46, FACE));
  const dalle = etiquette(ecran(accent), 1.74, 0.94, 0, 0.46, FACE + 0.065);
  groupe.add(dalle);

  // Témoins : la rampe de régime au-dessus de l'écran, les drapeaux sur les côtés.
  const temoins: { matiere: THREE.MeshStandardMaterial; seuil: number }[] = [];
  const temoin = (x: number, y: number, teinte: string, seuil: number) => {
    const matiere = new THREE.MeshStandardMaterial({ color: "#14171c", emissive: teinte, roughness: 0.2 });
    groupe.add(maillage(pave(0.062, 0.062, 0.07, 0.022), matiere, x, y, FACE + 0.02));
    temoins.push({ matiere, seuil });
  };
  for (let i = 0; i < 15; i++) {
    temoin(-0.7 + i * 0.1, 1.09, i < 5 ? "#2bff88" : i < 10 ? "#ff2d43" : "#3d7bff", 0.84 + i * 0.01);
  }
  for (const x of [-1.05, 1.05]) {
    for (const y of [0.34, 0.2, 0.06]) temoin(x, y, "#ffb300", 0.98);
  }

  groupe.add(etiquette(inscription("B O X B O X", 512, 90, 54), 0.7, 0.123, 0, 1.28, FACE + 0.012));

  // Molettes de réglage
  for (const [x, y, rayon, sommet] of [
    [0, -0.55, 0.23, m.anodise],
    [-0.76, -0.68, 0.17, m.jaune],
    [0.76, -0.68, 0.17, m.rouge],
  ] as const) {
    const molette = creerMolette(rayon, sommet, m);
    molette.position.set(x, y, FACE);
    groupe.add(molette);
  }

  // Couronnes propres à certaines formes de jante, affichées une à la fois.
  const couronnes = {
    arcenciel: creerCouronne(
      ["#e6262f", "#ff7a1a", "#ffd21a", "#8ad531", "#14b86a", "#13c6d6", "#2277ff", "#6a4bff", "#b542e6", "#ff4fa3", "#ffffff", "#9aa3b2"],
      0.26, 0.43, 0,
    ),
    jaune: new THREE.Group().add(
      creerCouronne(["#ffcc00"], 0.24, 0.39, 0),
      creerCouronne(["#e6262f", "#f5f5f5", "#2277ff", "#14b86a", "#e6262f", "#f5f5f5", "#2277ff", "#14b86a"], 0.39, 0.45, 0),
    ),
  };
  for (const couronne of Object.values(couronnes)) {
    couronne.position.set(0, -0.55, FACE + 0.03);
    groupe.add(couronne);
  }

  // Molettes de pouce, à moitié enfoncées dans les flancs
  for (const x of [-1.62, 1.62]) {
    groupe.add(maillage(cranter(0.14, 0.14).rotateZ(Math.PI / 2), m.alu, x, -0.2, FACE - 0.01));
  }

  // Vis
  for (const [x, y] of [[-1.77, 1.07], [1.77, 1.07], [-1.72, -0.8], [1.72, -0.8]]) {
    groupe.add(maillage(disque(0.06, 0.05, 24), m.alu, x, y, FACE + 0.015));
    groupe.add(maillage(disque(0.028, 0.03, 6), m.noir, x, y, FACE + 0.035));
  }
  return { groupe, temoins, couronnes, dalle: dalle.material };
}

function creerBouton(teinte: Teinte, texte: string, m: Matieres) {
  const groupe = new THREE.Group();
  groupe.add(maillage(disque(0.17, 0.08), m.metalSombre, 0, 0, 0.01));
  groupe.add(maillage(new THREE.TorusGeometry(0.15, 0.022, 12, 40), m.noir, 0, 0, 0.05));
  const profil = [[0, 0.16], [0.06, 0.157], [0.1, 0.143], [0.122, 0.115], [0.126, 0]].map(
    ([x, y]) => new THREE.Vector2(x, y),
  );
  // Le profil tourne autour de son axe pour former le capuchon bombé.
  const capuchon = new THREE.LatheGeometry(profil.reverse(), 40).rotateX(Math.PI / 2);
  groupe.add(maillage(capuchon, m[teinte], 0, 0, 0.02));
  const encre = teinte === "jaune" || teinte === "blanc" ? "#101216" : "#ffffff";
  groupe.add(etiquette(inscription(texte, 128, 64, 46, encre), 0.19, 0.095, 0, 0, 0.186));
  return groupe;
}

function creerPlan(jante: Jante) {
  const matiere = new THREE.LineDashedMaterial({
    color: "#9aa3b2",
    dashSize: 0.09,
    gapSize: 0.11,
    transparent: true,
    opacity: 0.45,
  });
  const enVolume = (points: THREE.Vector2[]) => points.map((p) => new THREE.Vector3(p.x, p.y, 0));
  const contour = jante === "ronde" ? contourRond() : enVolume(formeMonoplace(jante).getPoints(24));
  const plaque = enVolume(polygone(PLAQUE, 0.16).getPoints(12)).map((p) => p.multiplyScalar(echelleFace(jante)));
  const groupe = new THREE.Group();
  for (const points of [contour, plaque]) {
    const ligne = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(points), matiere);
    ligne.computeLineDistances();
    groupe.add(ligne);
  }
  return groupe;
}

function vider(objet: THREE.Object3D) {
  objet.traverse((enfant) => {
    if (enfant instanceof THREE.Mesh || enfant instanceof THREE.Line) enfant.geometry.dispose();
  });
}

export function creerVolant({ accent, jante, avecPlan }: { accent: string; jante: Jante; avecPlan: boolean }) {
  const matieres = creerMatieres(accent);
  const volant = new THREE.Group();
  // La face avant (plaque et boutons) change d'échelle avec la jante.
  const face = new THREE.Group();
  volant.add(face);
  const mobiles: Mobile[] = [];

  const poser = (parent: THREE.Group, objet: THREE.Object3D, debut: number, depart: Depart, x = 0, y = 0, z = 0) => {
    const groupe = new THREE.Group();
    groupe.position.set(x, y, z);
    groupe.add(objet);
    parent.add(groupe);
    mobiles.push({ groupe, base: groupe.position.clone(), debut, depart });
    return groupe;
  };

  poser(volant, creerMoyeu(matieres), debutDe("moyeu"), { y: -4, z: -3, rz: -3 });
  const porteJante = poser(volant, creerJante(jante, matieres), debutDe("jante"), {
    y: 7,
    z: 2,
    rx: -1.4,
    rz: -0.8,
  });
  const palettes = ([-1, 1] as const).map((cote) =>
    poser(volant, creerPalette(cote, matieres), debutDe("palettes"), { x: cote * 7, z: -2, ry: cote * 1.6 }),
  );
  const plaque = creerPlaque(matieres, accent);
  poser(face, plaque.groupe, debutDe("plaque"), { z: 12, ry: 1.2 });
  BOUTONS.forEach(([x, y, teinte, texte], i) => {
    poser(
      face,
      creerBouton(teinte, texte, matieres),
      debutDe("boutons") + i * 0.01,
      { x: (x / 100) * 0.8, y: 1.5, z: 9, rx: 2 },
      x / 100,
      -y / 100,
      FACE,
    );
  });

  // Plaque et palettes se resserrent selon la jante ; la couronne suit la forme choisie.
  const ajuster = (choix: Jante) => {
    face.scale.set(echelleFace(choix), echelleFace(choix), 1);
    // Sur la boucle, elles se rangent davantage pour laisser voir à travers les poignées.
    const largeur = choix === "boucle" ? 0.77 : Math.min(1, echelleFace(choix) + 0.05);
    palettes.forEach((palette) => palette.scale.setX(largeur));
    const voulue = choix === "ronde" ? undefined : MONOPLACES[choix].couronne;
    for (const [nom, couronne] of Object.entries(plaque.couronnes)) couronne.visible = nom === voulue;
  };
  ajuster(jante);

  let plan = avecPlan ? creerPlan(jante) : null;
  if (plan) volant.add(plan);
  let janteCourante = jante;
  let rampe = 15; // nombre de témoins de régime allumés
  let couleurCourante = accent;

  return {
    objet: volant,
    // p va de 0 à 1 : chaque pièce rejoint sa place à partir de son propre « début ».
    avancer(p: number) {
      for (const { groupe, base, debut, depart } of mobiles) {
        const t = THREE.MathUtils.clamp((p - debut) / DUREE, 0, 1);
        const reste = (1 - t) ** 3;
        groupe.visible = t > 0;
        groupe.position.set(
          base.x + (depart.x ?? 0) * reste,
          base.y + (depart.y ?? 0) * reste,
          base.z + (depart.z ?? 0) * reste,
        );
        groupe.rotation.set((depart.rx ?? 0) * reste, (depart.ry ?? 0) * reste, (depart.rz ?? 0) * reste);
      }
      if (plan) plan.visible = p < MONTE;
      plaque.temoins.forEach(({ matiere, seuil }, i) => {
        // Volant monté : la rampe suit le régime moteur. Sinon les témoins s'allument au montage.
        const allume = p >= MONTE && i < 15 ? i < rampe : p >= seuil;
        matiere.emissiveIntensity = allume ? 2.4 : 0.04;
      });
    },
    // Arrivée du haut de page (u de 0 à 1) : les pièces partent d'une vue éclatée et claquent une
    // à une, puis les témoins s'allument en rafale. À appeler après avancer(1).
    eclater(u: number) {
      const ecart = 0.26; // éloignement de départ, en fraction de celui du montage au défilement
      for (const { groupe, base, debut, depart } of mobiles) {
        const t = THREE.MathUtils.clamp((u - debut * 0.75) / 0.38, 0, 1);
        // La pièce dépasse un peu sa place avant de s'y caler.
        const reste = -2.7 * (t - 1) ** 3 - 1.7 * (t - 1) ** 2;
        groupe.visible = true;
        groupe.position.set(
          base.x + (depart.x ?? 0) * ecart * reste,
          base.y + (depart.y ?? 0) * ecart * reste,
          base.z + (depart.z ?? 0) * ecart * reste,
        );
        groupe.rotation.set(
          (depart.rx ?? 0) * ecart * reste,
          (depart.ry ?? 0) * ecart * reste,
          (depart.rz ?? 0) * ecart * reste,
        );
      }
      const allumes = THREE.MathUtils.clamp((u - 0.78) / 0.22, 0, 1) * plaque.temoins.length;
      plaque.temoins.forEach(({ matiere }, i) => {
        matiere.emissiveIntensity = i < allumes ? 2.4 : 0.04;
      });
    },
    // Régime simulé : la rampe monte, clignote au rupteur, puis retombe au rapport suivant.
    // Répond « vrai » quand l'image doit être recalculée.
    regime(instant: number) {
      const temps = (instant % 2800) / 2800;
      let allumes = 15;
      if (temps < 0.55) allumes = 4 + Math.floor((temps / 0.55) * 11);
      else if (temps < 0.75) allumes = Math.floor(instant / 90) % 2 ? 15 : 0;
      else allumes = 4;
      if (allumes === rampe) return false;
      rampe = allumes;
      return true;
    },
    changerJante(nouvelle: Jante) {
      if (nouvelle === janteCourante) return;
      janteCourante = nouvelle;
      porteJante.children.forEach(vider);
      porteJante.clear();
      porteJante.add(creerJante(nouvelle, matieres));
      ajuster(nouvelle);
      if (plan) {
        volant.remove(plan);
        vider(plan);
        plan = creerPlan(nouvelle);
        volant.add(plan);
      }
    },
    changerCouleur(couleur: string) {
      if (couleur === couleurCourante) return;
      couleurCourante = couleur;
      for (const matiere of [matieres.anodise, matieres.bouton, matieres.couture]) {
        matiere.color.set(couleur);
      }
      plaque.dalle.map?.dispose();
      plaque.dalle.map = ecran(couleur);
    },
    liberer() {
      vider(volant);
      volant.traverse((enfant) => {
        if (!(enfant instanceof THREE.Mesh || enfant instanceof THREE.Line)) return;
        const liste = Array.isArray(enfant.material) ? enfant.material : [enfant.material];
        for (const matiere of liste) {
          (matiere as THREE.MeshStandardMaterial).map?.dispose();
          matiere.dispose();
        }
      });
      Object.values(matieres).forEach((matiere) => {
        matiere.map?.dispose();
        matiere.dispose();
      });
      matieres.cuir.bumpMap?.dispose();
    },
  };
}
