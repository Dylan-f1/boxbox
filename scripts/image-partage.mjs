// Régénère public/partage.png (1200 × 630) : node scripts/image-partage.mjs
import sharp from "sharp";

const chassis =
  "M-230 -134 H-125 L-105 -150 H105 L125 -134 H230 Q260 -134 264 -95 V40 C264 120 250 174 212 174 C185 174 175 145 155 120 Q145 110 125 110 H-125 Q-145 110 -155 120 C-175 145 -185 174 -212 174 C-250 174 -264 120 -264 40 V-95 Q-260 -134 -230 -134 Z";
const poignee = "M220 -130 C250 -112 270 -70 270 -20 C270 40 256 100 244 134 Q234 160 212 166";
const ouverture = "M202 -95 C240 -60 242 40 225 88 C208 118 170 95 184 50 C198 5 165 -55 202 -95 Z";
const plaque =
  "M-105 -142 H105 L126 -122 L188 -118 L196 -56 L178 10 L196 68 L150 108 H-150 L-196 68 L-178 10 L-196 -56 L-188 -118 L-126 -122 Z";
const boutons = [
  [-160, -86, "#1f5bff"], [-128, -56, "#12a54f"], [-150, -18, "#f2c200"], [-150, 58, "#2b2f37"],
  [160, -86, "#d51f2b"], [128, -56, "#d9dde3"], [150, -18, "#1f5bff"], [150, 58, "#2b2f37"],
];
const molettes = [[0, 55, 24, "#1f5bff"], [-76, 68, 17, "#f2c200"], [76, 68, 17, "#d51f2b"]];

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#16181d"/>
  <g fill="#eceef1" font-family="Arial Black, Arial" font-weight="900" font-size="56">
    <text x="64" y="190">UNE PIÈCE</text>
    <text x="64" y="256">CASSE ?</text>
  </g>
  <g fill="#eceef1" font-family="Georgia, serif" font-size="52">
    <text x="64" y="340">Changez-la,</text>
    <text x="64" y="402">pas le volant.</text>
  </g>
  <rect x="64" y="470" width="360" height="66" fill="#1f5bff"/>
  <text x="90" y="513" font-family="Arial Black, Arial" font-weight="900" font-size="26" fill="#ffffff">Boxbox · dès 149 €</text>
  <g transform="translate(850 315) scale(1.05)" stroke-linejoin="round">
    <path d="${chassis}" fill="#23262e" stroke="#6b7380" stroke-width="2"/>
    ${[1, -1]
      .map(
        (cote) => `<g transform="scale(${cote} 1)" fill="none" stroke-linecap="round">
      <path d="${ouverture}" fill="#16181d" stroke="#6b7380" stroke-width="2"/>
      <path d="${poignee}" stroke="#6b7380" stroke-width="64"/>
      <path d="${poignee}" stroke="#2f323a" stroke-width="60"/>
      <path d="M214 146 L252 160" stroke="#1f5bff" stroke-width="6"/>
    </g>`,
      )
      .join("")}
    <path d="${plaque}" fill="#2a2e37" stroke="#aab1bd" stroke-width="2"/>
    <rect x="-95" y="-99" width="190" height="106" rx="8" fill="#04060a" stroke="#6b7380" stroke-width="2"/>
    <rect x="-86" y="-90" width="172" height="4" fill="#1f5bff"/>
    <g fill="#ffffff" font-family="Arial Black, Arial" font-weight="900" text-anchor="middle">
      <text x="0" y="-20" font-size="66">4</text>
      <text x="-58" y="-45" font-size="22">248</text>
      <text x="58" y="-50" font-size="14">1:32.097</text>
    </g>
    <rect x="34" y="-40" width="48" height="15" fill="#12a54f"/>
    ${Array.from({ length: 15 }, (_, i) => `<rect x="${-73 + i * 10}" y="-112" width="6" height="6" fill="${i < 5 ? "#2bff88" : i < 10 ? "#ff2d43" : "#3d7bff"}"/>`).join("")}
    ${boutons.map(([x, y, couleur]) => `<circle cx="${x}" cy="${y}" r="16" fill="${couleur}" stroke="#07080a" stroke-width="3"/>`).join("")}
    ${molettes.map(([x, y, r, couleur]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${couleur}" stroke="#aab1bd" stroke-width="5" stroke-dasharray="3 3"/><path d="M${x} ${y - r} V${y - 5}" stroke="#07080a" stroke-width="4"/>`).join("")}
  </g>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile("public/partage.png");
console.log("public/partage.png généré");
