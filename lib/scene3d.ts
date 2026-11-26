// Mise en scène : caméra, lumières, rotation par le visiteur, boucle d'affichage.
// Le volant lui-même est dans volant3d.ts.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { creerVolant, type Jante } from "./volant3d";
import { MONTE } from "@/data/pieces";

export type Options = {
  mode: "hero" | "montage";
  jante: Jante;
  couleur: string;
  // Avancement du montage (0 à 1), relu à chaque image.
  avancement?: { current: number };
  // Prévient la page quand le volant reste tourné (doigt ou clavier), ou qu'il revient de face.
  signaler?: (tourne: boolean) => void;
};

const melange = THREE.MathUtils.lerp;
const AXE_X = new THREE.Vector3(1, 0, 0);
const AXE_Y = new THREE.Vector3(0, 1, 0);
const DE_FACE = new THREE.Quaternion();
const PAR_PIXEL = 0.009; // angle (en radians) parcouru pour un pixel glissé au doigt
// De -0,5 (un bord) à 0,5 (l'autre) vers -1 à 1 : mouvement doux au centre, ample près des bords.
const course = (ecart: number) => Math.sign(ecart) * Math.min(1, Math.abs(ecart * 2)) ** 1.6;

// Points extrêmes de chaque volant : ils servent à reculer la caméra pour ne rien couper.
const sommets = (largeur: number, bas: number, haut: number) =>
  [-largeur, largeur].flatMap((x) =>
    [bas, haut].flatMap((y) => [-1.15, 0.55].map((z) => new THREE.Vector3(x, y, z))),
  );
const ENCOMBREMENT: Record<Jante, THREE.Vector3[]> = {
  monoplace: sommets(2.95, -1.85, 1.55),
  boucle: sommets(3.15, -2, 1.65),
  papillon: sommets(3.15, -1.9, 1.85),
  ronde: Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * 2.7, Math.sin(a) * 2.7, 0);
  }),
};

export function creerScene(canvas: HTMLCanvasElement, { mode, jante, couleur, avancement, signaler }: Options) {
  const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rendu = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  rendu.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  rendu.toneMapping = THREE.ACESFilmicToneMapping;
  rendu.toneMappingExposure = 1.05;
  rendu.shadowMap.enabled = true;
  rendu.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const generateur = new THREE.PMREMGenerator(rendu);
  const piece = new RoomEnvironment();
  const ambiance = generateur.fromScene(piece, 0.04);
  scene.environment = ambiance.texture;
  scene.environmentIntensity = 0.75;

  const principale = new THREE.DirectionalLight("#ffffff", 2.4);
  principale.position.set(-4, 5, 7);
  principale.castShadow = true;
  principale.shadow.mapSize.set(1024, 1024);
  principale.shadow.normalBias = 0.025;
  Object.assign(principale.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, far: 25 });
  // Lumière rasante colorée, qui détache les contours du fond.
  const contre = new THREE.DirectionalLight(couleur, 3.2);
  contre.position.set(6, -1, -2);
  // Éclaire le dos quand le visiteur retourne le volant.
  const arriere = new THREE.DirectionalLight("#ffffff", 1.6);
  arriere.position.set(-3, 2, -6);
  scene.add(principale, contre, arriere);

  const volant = creerVolant({ accent: couleur, jante, avecPlan: mode === "montage" });
  scene.add(volant.objet);

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 80);
  let janteCourante = jante;
  let sale = true;
  const vue = { distance: 10, tangente: 1, centre: 0 };

  const cadrer = () => {
    const { clientWidth: largeur, clientHeight: hauteur } = canvas;
    if (!largeur || !hauteur) return;
    rendu.setSize(largeur, hauteur, false);
    camera.aspect = largeur / hauteur;
    const tangente = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    // Les monoplaces sont plus basses que la ronde : on les cadre de plus près.
    const [demiLargeur, demiHauteur, centre] = janteCourante === "ronde" ? [3.35, 3, 0] : [3.2, 2.2, -0.14];
    const distance = Math.max(demiHauteur / tangente, demiLargeur / (tangente * camera.aspect));
    Object.assign(vue, { distance, tangente, centre });
    camera.position.set(0, centre, distance);
    camera.lookAt(0, centre, 0);
    camera.updateProjectionMatrix();
    sale = true;
  };

  // ---------- Rotation par le visiteur ----------
  // « cible » est l'orientation demandée, « manuel » la rejoint en douceur à chaque image.
  const cible = new THREE.Quaternion();
  const manuel = new THREE.Quaternion();
  const pas = new THREE.Quaternion();
  let doigt: { id: number; x: number; y: number } | null = null;
  let tourne = false; // orientation conservée (doigt ou clavier) : la page propose de revenir de face

  const marquer = (valeur: boolean) => {
    if (tourne === valeur) return;
    tourne = valeur;
    signaler?.(valeur);
  };
  // Rotation autour des axes de l'écran : le volant suit le geste quel que soit son angle.
  const tourner = (autourY: number, autourX: number) => {
    cible.premultiply(pas.setFromAxisAngle(AXE_Y, autourY));
    cible.premultiply(pas.setFromAxisAngle(AXE_X, autourX)).normalize();
    marquer(true);
  };
  const recentrer = () => {
    cible.identity();
    marquer(false);
  };
  // Souris : la place du pointeur sur la zone donne l'angle. Au centre, le volant est de face ;
  // vers les bords gauche et droit il montre son dos, vers le haut et le bas sa tranche.
  const survoler = (e: PointerEvent) => {
    const zone = canvas.getBoundingClientRect();
    const lacet = course((e.clientX - zone.left) / zone.width - 0.5) * Math.PI;
    const tangage = course((e.clientY - zone.top) / zone.height - 0.5) * (Math.PI / 2);
    cible.setFromAxisAngle(AXE_X, tangage).multiply(pas.setFromAxisAngle(AXE_Y, lacet));
    marquer(false);
  };

  const poser = (e: PointerEvent) => {
    if (e.pointerType === "mouse") return;
    doigt = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  };
  const bouger = (e: PointerEvent) => {
    if (e.pointerType === "mouse") return survoler(e);
    if (doigt?.id !== e.pointerId) return;
    tourner((e.clientX - doigt.x) * PAR_PIXEL, (e.clientY - doigt.y) * PAR_PIXEL);
    doigt = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  const lever = () => {
    doigt = null;
  };
  // La souris qui s'en va laisse le volant revenir de face.
  const quitter = (e: PointerEvent) => {
    if (e.pointerType === "mouse") recentrer();
  };
  canvas.addEventListener("pointerdown", poser);
  canvas.addEventListener("pointermove", bouger);
  canvas.addEventListener("pointerup", lever);
  canvas.addEventListener("pointercancel", lever);
  canvas.addEventListener("pointerleave", quitter);
  canvas.addEventListener("dblclick", recentrer);

  // ---------- Boucle d'affichage ----------
  let image = 0;
  let depart = 0;
  let dernier = Number.NaN;
  let changement: number | null = null; // instant du dernier changement de jante
  const point = new THREE.Vector3();

  const dessiner = (instant: number) => {
    image = requestAnimationFrame(dessiner);
    depart ||= instant;
    const p = mode === "montage" && !calme ? (avancement?.current ?? 1) : 1;
    // Entrée du haut de page : le volant s'assemble en pivotant, puis un choc le « verrouille ».
    const joue = mode === "hero" && !calme;
    const age = instant - depart;
    const entree = joue ? Math.min(1, age / 2400) : 1;
    const assemblage = joue ? Math.min(1, age / 1700) : 1;
    // « choc » part de 1 quand la dernière pièce se cale et retombe à 0 en 600 ms.
    const choc = joue && age > 1600 ? Math.max(0, 1 - (age - 1600) / 600) : 0;
    if (!manuel.equals(cible)) {
      if (calme || manuel.angleTo(cible) < 0.002) manuel.copy(cible);
      else manuel.slerp(cible, doigt ? 0.35 : 0.12);
      sale = true;
    }
    if (!calme && p >= MONTE && volant.regime(instant)) sale = true;
    // Nouvelle jante : elle arrive un peu plus petite et de travers, puis se cale.
    let cale = 1;
    if (changement !== null) {
      const t = THREE.MathUtils.clamp((instant - changement) / 450, 0, 1);
      cale = 1 - (1 - t) ** 3;
      sale = true;
      if (t === 1) changement = null;
    }
    if (!sale && entree === 1 && p === dernier) return;
    if (entree < 1) sale = true;

    volant.avancer(p);
    if (assemblage < 1) volant.eclater(assemblage);
    const douceur = 1 - (1 - entree) ** 4;
    if (mode === "hero") {
      volant.objet.rotation.set(
        melange(0.3, -0.16, douceur),
        melange(-1.35, -0.34, douceur),
        melange(0.5, 0, douceur),
      );
    } else {
      const progression = THREE.MathUtils.smoothstep(p, 0, 0.95);
      volant.objet.rotation.set(melange(0.28, -0.14, progression), melange(-0.95, 0.26, progression), (cale - 1) * 0.18);
    }
    volant.objet.scale.setScalar(melange(0.88, 1, cale) * (1 + 0.08 * Math.sin(choc * Math.PI)));
    volant.objet.quaternion.premultiply(manuel);

    // La caméra recule à mesure que le volant s'écarte de sa pose, pour ne rien couper.
    let recul = vue.distance;
    for (const sommet of ENCOMBREMENT[janteCourante]) {
      point.copy(sommet).applyQuaternion(volant.objet.quaternion);
      recul = Math.max(
        recul,
        point.z + Math.abs(point.x) / (vue.tangente * camera.aspect),
        point.z + Math.abs(point.y - vue.centre) / vue.tangente,
      );
    }
    const ecart = manuel.angleTo(DE_FACE);
    // Pendant la vue éclatée, la caméra recule pour garder les pièces dans le cadre.
    camera.position.z = melange(vue.distance, recul, Math.min(1, ecart / 0.35)) * (1 + 0.65 * (1 - assemblage) ** 1.5);
    // Volant retourné, la lumière colorée frapperait ses faces visibles : on la baisse.
    // Au choc de l'arrivée, elle éclate.
    contre.intensity = melange(3.2, 0.7, Math.min(1, ecart / 1.2)) + 16 * choc ** 2;
    rendu.toneMappingExposure = 1.05 + 0.45 * choc ** 2;
    rendu.render(scene, camera);
    dernier = p;
    if (entree === 1) sale = false;
  };

  const taille = new ResizeObserver(cadrer);
  taille.observe(canvas);
  // La boucle ne tourne que lorsque le volant est à l'écran.
  const visibilite = new IntersectionObserver(([entree]) => {
    cancelAnimationFrame(image);
    if (entree.isIntersecting) {
      sale = true;
      image = requestAnimationFrame(dessiner);
    }
  });
  visibilite.observe(canvas);
  cadrer();

  return {
    changer(nouvelleJante: Jante, nouvelleCouleur: string) {
      if (nouvelleJante !== janteCourante && !calme) changement = performance.now();
      janteCourante = nouvelleJante;
      volant.changerJante(nouvelleJante);
      volant.changerCouleur(nouvelleCouleur);
      contre.color.set(nouvelleCouleur);
      cadrer();
    },
    tourner,
    recentrer,
    detruire() {
      cancelAnimationFrame(image);
      taille.disconnect();
      visibilite.disconnect();
      canvas.removeEventListener("pointerdown", poser);
      canvas.removeEventListener("pointermove", bouger);
      canvas.removeEventListener("pointerup", lever);
      canvas.removeEventListener("pointercancel", lever);
      canvas.removeEventListener("pointerleave", quitter);
      canvas.removeEventListener("dblclick", recentrer);
      volant.liberer();
      ambiance.dispose();
      generateur.dispose();
      piece.dispose();
      rendu.dispose();
    },
  };
}
