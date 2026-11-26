import type { CSSProperties, ReactNode } from "react";
import { pieces, type Piece } from "@/data/pieces";
import { MONOPLACES, echelleFace, symetrique, type Forme, type Jante, type Trace } from "@/data/jantes";

export type { Jante };

// Toutes les pièces sont dessinées autour de l'origine (0, 0).
const LETTRES: Record<number, string> = { 2: "L", 4: "Q", 6: "C" };
const dessin = ([depart, ...segments]: Trace) =>
  `M${depart.join(" ")} ${segments.map((s) => LETTRES[s.length] + s.join(" ")).join(" ")} Z`;

// Courbe lisse passant par les points d'une poignée.
const lisser = (p: [number, number][]) =>
  p.slice(1).reduce((trace, [x, y], i) => {
    const [avant, ici, apres] = [p[i - 1] ?? p[i], p[i], p[i + 2] ?? p[i + 1]];
    const c1 = `${ici[0] + (x - avant[0]) / 6} ${ici[1] + (y - avant[1]) / 6}`;
    const c2 = `${x - (apres[0] - ici[0]) / 6} ${y - (apres[1] - ici[1]) / 6}`;
    return `${trace} C${c1} ${c2} ${x} ${y}`;
  }, `M${p[0].join(" ")}`);

const CERCLE = "M0 -245 A245 245 0 1 1 -0.1 -245 Z";

// Palette de vitesses, puis palette d'embrayage.
const PALETTE =
  "M-144 -12 C-164 -14 -186 -30 -202 -58 C-212 -78 -236 -84 -248 -66 C-266 -40 -264 16 -242 58 C-231 76 -210 73 -210 55 C-215 36 -216 17 -194 15 H-144 Z M-76 92 H-104 C-107 111 -124 118 -143 131 C-160 143 -153 166 -132 167 C-109 168 -94 151 -86 133 C-81 120 -76 107 -76 92 Z";

const PLAQUE =
  "M-105 -142 H105 L126 -122 L188 -118 L196 -56 L178 10 L196 68 L150 108 H-150 L-196 68 L-178 10 L-196 -56 L-188 -118 L-126 -122 Z";

const BOUTONS = [
  [-160, -86, 1],
  [-128, -56, 0],
  [-150, -18, 0],
  [-150, 58, 0],
  [160, -86, 0],
  [128, -56, 0],
  [150, -18, 1],
  [150, 58, 0],
] as const;

const trait = { stroke: "var(--contour)", strokeWidth: 2 } as const;
const matiere = { fill: "var(--piece)", ...trait } as const;

const debutDe = (id: Piece["id"]) => pieces.find((piece) => piece.id === id)!.debut;
const reduction = (jante: Jante) => `scale(${echelleFace(jante)})`;

// Une pièce animable : (x, y, r, s) décrivent son point de départ avant montage.
function Arrivee({
  debut,
  x = 0,
  y = 0,
  r = 0,
  s = 0,
  children,
}: {
  debut: number;
  x?: number;
  y?: number;
  r?: number;
  s?: number;
  children: ReactNode;
}) {
  const style = {
    "--debut": debut,
    "--x": `${x}px`,
    "--y": `${y}px`,
    "--r": `${r}deg`,
    "--s": s,
  } as CSSProperties;
  return (
    <g className="piece" style={style}>
      {children}
    </g>
  );
}

function Moyeu() {
  return (
    <>
      <circle r="74" {...matiere} />
      <circle r="26" fill="var(--accent)" />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <circle key={angle} cx="50" r="6" fill="none" {...trait} transform={`rotate(${angle})`} />
      ))}
    </>
  );
}

// Monoplace : châssis, ouvertures pour les doigts et deux poignées.
function Monoplace({ forme }: { forme: Forme }) {
  const { chassis, passeMain, poignee } = MONOPLACES[forme];
  const prise = lisser(poignee);
  return (
    <>
      <path d={dessin(symetrique(chassis))} {...matiere} />
      {[1, -1].map((cote) => (
        <g key={cote} transform={`scale(${cote} 1)`} fill="none" strokeLinecap="round">
          <path d={dessin(passeMain)} fill="var(--fond)" {...trait} />
          <path d={prise} stroke="var(--contour)" strokeWidth="60" />
          <path d={prise} stroke="var(--piece)" strokeWidth="56" />
        </g>
      ))}
    </>
  );
}

function Ronde() {
  const branches = "M-238 11 H-150 M150 11 H238 M0 90 V240";
  return (
    <g fill="none">
      {/* Les contours d'abord, la matière ensuite : les jonctions restent propres. */}
      <path d={branches} stroke="var(--contour)" strokeWidth="34" />
      <path d={CERCLE} stroke="var(--contour)" strokeWidth="48" />
      <path d={branches} stroke="var(--piece)" strokeWidth="30" />
      <path d={CERCLE} stroke="var(--piece)" strokeWidth="44" />
      <path d="M-16 -245 H16" stroke="var(--accent)" strokeWidth="46" />
    </g>
  );
}

function Plaque() {
  return (
    <>
      <path d={PLAQUE} {...matiere} strokeLinejoin="round" />
      <rect x="-95" y="-99" width="190" height="106" rx="8" fill="#07080a" {...trait} />
      {[
        [0, 55, 23],
        [-76, 68, 17],
        [76, 68, 17],
      ].map(([x, y, rayon]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle r={rayon} {...matiere} />
          <path d={`M0 ${-rayon} V-5`} stroke="var(--accent)" strokeWidth="5" />
        </g>
      ))}
      {[
        [-177, -107],
        [177, -107],
        [-172, 80],
        [172, 80],
      ].map(([x, y]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r="5" fill="var(--contour)" />
      ))}
    </>
  );
}

// Les témoins au-dessus de l'écran s'allument un à un quand le montage est terminé.
function Temoins() {
  return (
    <>
      {Array.from({ length: 15 }, (_, i) => (
        <rect
          key={i}
          className="temoin"
          style={{ "--debut": 0.84 + i * 0.01 } as CSSProperties}
          x={-73 + i * 10}
          y="-112"
          width="6"
          height="6"
          fill="var(--accent)"
        />
      ))}
    </>
  );
}

// Dessin pointillé du volant fini, visible sous les pièces pendant le montage.
function Plan({ jante }: { jante: Jante }) {
  return (
    <g fill="none" stroke="var(--contour)" strokeWidth="1.5" strokeDasharray="5 7" opacity="0.4">
      <path d={jante === "ronde" ? CERCLE : dessin(symetrique(MONOPLACES[jante].chassis))} />
      <path d={PLAQUE} transform={reduction(jante)} />
      <circle r="74" />
    </g>
  );
}

export default function Volant({
  jante = "monoplace",
  plan = false,
  titre,
  className,
}: {
  jante?: Jante;
  plan?: boolean;
  titre: string;
  className?: string;
}) {
  return (
    <svg viewBox="-320 -285 640 570" className={`overflow-visible ${className ?? ""}`} role="img" aria-label={titre}>
      {plan && <Plan jante={jante} />}
      <Arrivee debut={debutDe("palettes")} x={-380} r={-40}>
        <path d={PALETTE} {...matiere} />
      </Arrivee>
      <Arrivee debut={debutDe("palettes")} x={380} r={40}>
        <path d={PALETTE} {...matiere} transform="scale(-1 1)" />
      </Arrivee>
      <Arrivee debut={debutDe("moyeu")} y={300} r={-180}>
        <Moyeu />
      </Arrivee>
      <Arrivee debut={debutDe("jante")} y={-520} r={-60}>
        {jante === "ronde" ? <Ronde /> : <Monoplace forme={jante} />}
      </Arrivee>
      <g transform={reduction(jante)}>
        <Arrivee debut={debutDe("plaque")} s={1.6}>
          <Plaque />
          <Temoins />
        </Arrivee>
        {BOUTONS.map(([x, y, plein], i) => (
          <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
            <Arrivee debut={debutDe("boutons") + i * 0.008} y={-90} s={2.5}>
              <circle r="16" {...matiere} style={plein ? { fill: "var(--accent)" } : undefined} />
            </Arrivee>
          </g>
        ))}
      </g>
    </svg>
  );
}
