"use client";

// Le volant se monte au défilement, et le visiteur choisit la jante, sa forme et la couleur.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import Volant3D from "./Volant3D";
import { FORMES, MONOPLACES, type Forme, type Jante } from "@/data/jantes";
import { MONTE, pieces } from "@/data/pieces";
import { ACCENT } from "@/data/site";

const JANTES: { id: "monoplace" | "ronde"; nom: string }[] = [
  { id: "monoplace", nom: "Monoplace" },
  { id: "ronde", nom: "Ronde" },
];

// « texte » : la couleur lisible quand on écrit sur la teinte choisie.
const COULEURS = [
  { valeur: ACCENT, nom: "Bleu électrique", texte: "#ffffff" },
  { valeur: "#d3dae4", nom: "Argent", texte: "#16181d" },
  { valeur: "#d90f2e", nom: "Rouge", texte: "#ffffff" },
];

// Boutons radio accolés.
function Segments<T extends string>({
  legende,
  groupe,
  options,
  valeur,
  choisir,
}: {
  legende: string;
  groupe: string;
  options: { id: T; nom: string }[];
  valeur: T | null;
  choisir: (id: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm text-doux">{legende}</legend>
      <div className="flex border-2 border-texte">
        {options.map((choix) => (
          <label key={choix.id} className="choix cursor-pointer px-4 py-2 text-sm font-bold">
            <input
              type="radio"
              name={groupe}
              className="sr-only"
              checked={valeur === choix.id}
              onChange={() => choisir(choix.id)}
            />
            {choix.nom}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function Montage() {
  const scene = useRef<HTMLDivElement>(null);
  // Sans JavaScript ou sans animation, le volant est montré monté.
  const [etape, setEtape] = useState(pieces.length);
  const [forme, setForme] = useState<Forme>("monoplace");
  const [ronde, setRonde] = useState(false);
  const jante: Jante = ronde ? "ronde" : forme;
  const [couleur, setCouleur] = useState(ACCENT);
  const avancement = useRef(1);
  const texte = COULEURS.find((choix) => choix.valeur === couleur)?.texte;

  useEffect(() => {
    const element = scene.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let image = 0;

    const mesurer = () => {
      image = 0;
      const { top, height } = element.getBoundingClientRect();
      const course = height - window.innerHeight;
      const p = course > 0 ? Math.min(1, Math.max(0, -top / course)) : 1;
      // La scène 3D lit « avancement », le dessin de secours lit --p : React n'est pas redessiné.
      avancement.current = p;
      element.style.setProperty("--p", p.toFixed(4));
      setEtape(p >= MONTE ? pieces.length : pieces.filter((piece) => p >= piece.debut).length - 1);
    };
    const planifier = () => {
      if (!image) image = requestAnimationFrame(mesurer);
    };

    planifier();
    window.addEventListener("scroll", planifier, { passive: true });
    window.addEventListener("resize", planifier);
    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener("scroll", planifier);
      window.removeEventListener("resize", planifier);
    };
  }, []);

  const monte = etape === pieces.length;

  return (
    <div ref={scene} className="montage" style={{ "--accent": couleur, "--sur-accent": texte } as CSSProperties}>
      <div className="montage-fixe cadre">
        <div className="montage-volant">
          <Volant3D
            mode="montage"
            jante={jante}
            couleur={couleur}
            avancement={avancement}
            titre={`Montage en 3D du volant avec la jante ${
              ronde ? "ronde" : `monoplace ${MONOPLACES[forme].nom.toLowerCase()}`
            } : moyeu, jante, palettes, plaque puis boutons`}
            className="h-full w-full"
          />
        </div>

        <div className="montage-texte">
          <p className="mb-3 text-sm text-doux">
            Faites défiler pour le monter. Chaque pièce se vend à l&apos;unité.
          </p>
          <ol>
            {pieces.map((piece, i) => (
              <li
                key={piece.id}
                className="etape"
                data-etat={monte || i < etape ? "faite" : i === etape ? "active" : "attente"}
              >
                <span className="titre text-lg tabular-nums">{i + 1}</span>
                <span>
                  <span className="serif block text-2xl leading-tight">{piece.nom}</span>
                  <span className="etape-detail text-sm">{piece.detail}</span>
                </span>
                <span className="font-bold tabular-nums">{piece.prix}</span>
              </li>
            ))}
          </ol>

          <div className="montage-choix mt-5 flex flex-wrap items-end gap-x-8 gap-y-3">
            <Segments
              legende="La jante"
              groupe="jante"
              options={JANTES}
              valeur={ronde ? "ronde" : "monoplace"}
              choisir={(id) => setRonde(id === "ronde")}
            />
            {/* Choisir une forme repasse sur la monoplace. */}
            <Segments
              legende="La forme de la monoplace"
              groupe="forme"
              options={FORMES}
              valeur={ronde ? null : forme}
              choisir={(id) => {
                setForme(id);
                setRonde(false);
              }}
            />
            <fieldset>
              <legend className="mb-2 text-sm text-doux">La couleur</legend>
              <div className="flex gap-3">
                {COULEURS.map((choix) => (
                  <label key={choix.valeur} className="pastille cursor-pointer">
                    <input
                      type="radio"
                      name="couleur"
                      className="sr-only"
                      checked={couleur === choix.valeur}
                      onChange={() => setCouleur(choix.valeur)}
                    />
                    <span className="block h-10 w-10 rounded-full" style={{ background: choix.valeur }} />
                    <span className="sr-only">{choix.nom}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </div>
      </div>
    </div>
  );
}
