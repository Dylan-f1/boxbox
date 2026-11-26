// Textures fabriquées dans le navigateur : aucune image à télécharger.
import * as THREE from "three";

function toile(
  largeur: number,
  hauteur: number,
  dessiner: (ctx: CanvasRenderingContext2D) => void,
  couleur = true,
) {
  const canvas = document.createElement("canvas");
  canvas.width = largeur;
  canvas.height = hauteur;
  dessiner(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  if (couleur) texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

// Tissage de carbone « sergé 2×2 » : des mèches horizontales et verticales décalées.
export function carbone(repetitionX: number, repetitionY: number) {
  const texture = toile(128, 128, (ctx) => {
    const pas = 16;
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const horizontal = (i + j) % 4 < 2;
        const x = i * pas;
        const y = j * pas;
        const reflet = horizontal
          ? ctx.createLinearGradient(x, y, x, y + pas)
          : ctx.createLinearGradient(x, y, x + pas, y);
        reflet.addColorStop(0, "#0b0c0f");
        reflet.addColorStop(0.5, horizontal ? "#4a505b" : "#2c3037");
        reflet.addColorStop(1, "#0b0c0f");
        ctx.fillStyle = reflet;
        ctx.fillRect(x, y, pas, pas);
      }
    }
  });
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repetitionX, repetitionY);
  return texture;
}

// Grain irrégulier, pour le relief du revêtement des poignées.
export function grain(repetitionX: number, repetitionY: number) {
  const texture = toile(
    128,
    128,
    (ctx) => {
      const image = ctx.createImageData(128, 128);
      let graine = 7;
      for (let i = 0; i < image.data.length; i += 4) {
        graine = (graine * 48271) % 2147483647;
        const valeur = graine % 256;
        image.data[i] = image.data[i + 1] = image.data[i + 2] = valeur;
        image.data[i + 3] = 255;
      }
      ctx.putImageData(image, 0, 0);
    },
    false,
  );
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repetitionX, repetitionY);
  return texture;
}

// Tableau de bord affiché sur l'écran du volant.
export function ecran(accent: string) {
  return toile(640, 346, (ctx) => {
    const texte = (valeur: string, x: number, y: number, taille: number, couleur = "#ffffff") => {
      ctx.fillStyle = couleur;
      ctx.font = `900 ${taille}px Arial`;
      ctx.fillText(valeur, x, y);
    };
    const bloc = (x: number, y: number, l: number, h: number, couleur: string) => {
      ctx.fillStyle = couleur;
      ctx.fillRect(x, y, l, h);
    };
    ctx.textAlign = "center";
    bloc(0, 0, 640, 346, "#04060a");
    bloc(16, 14, 608, 10, accent);

    texte("km/h", 108, 62, 24, "#8d97a8");
    texte("248", 108, 130, 72);
    texte("tour", 108, 180, 24, "#8d97a8");
    texte("41", 108, 236, 54);

    bloc(220, 40, 200, 216, "#121722");
    texte("4", 320, 220, 200);

    texte("dernier tour", 532, 62, 24, "#8d97a8");
    texte("1:32.097", 532, 116, 44);
    bloc(448, 142, 168, 54, "#12a54f");
    texte("−0.214", 532, 182, 38);
    texte("batterie 62 %", 532, 236, 24, "#8d97a8");

    // Températures des pneus et réserve d'énergie.
    [["92", 16, "#12a54f"], ["95", 112, "#12a54f"], ["104", 440, "#f2c200"], ["98", 536, "#12a54f"]].forEach(
      ([degres, x, couleur]) => {
        bloc(x as number, 272, 88, 58, couleur as string);
        texte(degres as string, (x as number) + 44, 313, 34, "#04060a");
      },
    );
    for (let i = 0; i < 10; i++) bloc(222 + i * 20, 282, 15, 38, i < 6 ? accent : "#232a38");
  });
}

// Cadran imprimé autour d'une molette : douze positions et trois secteurs de couleur.
export function cadran() {
  return toile(256, 256, (ctx) => {
    ctx.translate(128, 128);
    ctx.lineWidth = 9;
    ["#f2c200", "#d51f2b", "#12a54f"].forEach((couleur, i) => {
      ctx.strokeStyle = couleur;
      ctx.beginPath();
      ctx.arc(0, 0, 84, (i * Math.PI * 2) / 3 + 0.08, ((i + 1) * Math.PI * 2) / 3 - 0.08);
      ctx.stroke();
    });
    ctx.fillStyle = "#f2f4f7";
    ctx.font = "900 24px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 1; i <= 12; i++) {
      const angle = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(String(i), Math.cos(angle) * 110, Math.sin(angle) * 110);
    }
  });
}

export function inscription(texte: string, largeur: number, hauteur: number, taille: number, couleur = "#f2f4f7") {
  return toile(largeur, hauteur, (ctx) => {
    ctx.fillStyle = couleur;
    ctx.font = `900 ${taille}px Arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(texte, largeur / 2, hauteur / 2 + 2);
  });
}
