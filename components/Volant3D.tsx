"use client";

// Affiche le volant en 3D, que le visiteur peut tourner dans tous les sens. three.js n'est chargé
// qu'une fois la page affichée ; en attendant (ou sans 3D), le dessin SVG tient sa place.
import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import Volant, { type Jante } from "./Volant";

type Scene = {
  changer: (jante: Jante, couleur: string) => void;
  tourner: (autourY: number, autourX: number) => void;
  recentrer: () => void;
  detruire: () => void;
};

const CRAN = Math.PI / 12; // un appui sur une flèche : 15 degrés
const FLECHES: Record<string, [number, number]> = {
  ArrowLeft: [-CRAN, 0],
  ArrowRight: [CRAN, 0],
  ArrowUp: [0, -CRAN],
  ArrowDown: [0, CRAN],
};

export default function Volant3D({
  mode,
  jante,
  couleur,
  avancement,
  titre,
  className,
}: {
  mode: "hero" | "montage";
  jante: Jante;
  couleur: string;
  avancement?: RefObject<number>;
  titre: string;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const [prete, setPrete] = useState(false);
  const [tourne, setTourne] = useState(false);
  const choix = useRef({ jante, couleur });

  useEffect(() => {
    choix.current = { jante, couleur };
    scene.current?.changer(jante, couleur);
  }, [jante, couleur]);

  useEffect(() => {
    let annule = false;
    // En haut de page, la 3D attend la fin de l'intro, puis laisse voir le dessin un instant.
    const animer = mode === "hero" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const intro = animer ? document.querySelector("[data-intro]") : null;
    const pause = Promise.allSettled(
      intro?.getAnimations({ subtree: true }).map((animation) => animation.finished) ?? [],
    ).then(() => new Promise((fin) => setTimeout(fin, animer ? 300 : 0)));
    Promise.all([import("@/lib/scene3d"), pause])
      .then(([{ creerScene }]) => {
        if (annule || !canvas.current) return;
        scene.current = creerScene(canvas.current, { mode, avancement, signaler: setTourne, ...choix.current });
        setPrete(true);
      })
      .catch((erreur) => console.warn("Volant 3D indisponible, dessin conservé.", erreur));
    return () => {
      annule = true;
      scene.current?.detruire();
      scene.current = null;
    };
  }, [mode, avancement]);

  const clavier = (evenement: KeyboardEvent) => {
    const fleche = FLECHES[evenement.key];
    if (fleche) scene.current?.tourner(...fleche);
    else if (evenement.key === "Escape" || evenement.key === "Home") scene.current?.recentrer();
    else return;
    evenement.preventDefault();
  };

  return (
    <div className={`relative ${className ?? ""}`}>
      <div
        className="absolute inset-0"
        role={prete ? "group" : "img"}
        aria-label={prete ? `${titre}. Flèches du clavier pour le tourner, Échap pour le remettre de face.` : titre}
        tabIndex={prete ? 0 : undefined}
        onKeyDown={clavier}
      >
        {/* Le dessin s'efface en grossissant pendant que la 3D arrive. */}
        <div
          className={`absolute inset-0 transition-[opacity,scale] duration-500 ease-out ${
            prete ? "scale-110 opacity-0" : ""
          }`}
          aria-hidden="true"
        >
          <div className={`h-full w-full ${mode === "hero" ? "dessin-arrive" : ""}`}>
            <Volant jante={jante} plan={mode === "montage"} titre="" className="h-full w-full" />
          </div>
        </div>
        {/* touch-pan-y : au doigt, un geste vertical fait toujours défiler la page. */}
        <canvas
          ref={canvas}
          className={`absolute inset-0 h-full w-full touch-pan-y select-none transition-opacity duration-300 ${
            prete ? "" : "opacity-0"
          }`}
        />
      </div>
      {prete && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center text-sm">
          {tourne ? (
            <button
              type="button"
              onClick={() => scene.current?.recentrer()}
              className="bouton pointer-events-auto border border-texte/40 bg-fond px-4 py-2 font-bold text-texte"
            >
              Remettre de face
            </button>
          ) : (
            <p className="px-2 py-2 text-center text-doux">
              <span className="pointer-coarse:hidden">Passez la souris dessus pour le tourner</span>
              <span className="hidden pointer-coarse:inline">Glissez le doigt de côté pour le tourner</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
