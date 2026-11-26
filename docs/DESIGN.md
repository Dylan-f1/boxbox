# Boxbox — design

## Concept
Un volant de simulation de course à monter soi-même. Idée forte : **une pièce casse, on change la pièce**.
La page le montre au lieu de le dire : le volant se monte pièce par pièce au défilement.

## Références
**La page** : landonorris.com, choisi par Dylan comme direction.
- Repris (principe) : titres énormes qui mêlent linéale large et police à empattements, fonds clairs et
  sombres alternés, une seule couleur vive, lignes de fond, objet géant au centre, mouvement au défilement.
- Non repris : nom, logo, photos, monogramme, vert acide, composition à l'identique.
- Le contraste sombre + couleur vive vient de cette référence (exception justifiée à ANTI_IA.md).

**Le volant monoplace** : l'architecture générale d'un volant de F1, d'Hypercar (WEC) ou d'IndyCar
(demande de Dylan). Trois formes au choix, avec la même plaque (`data/jantes.ts`) :
- **Ouverte** : poignées pendantes, bas échancré. La forme d'origine, montrée en haut de page.
- **Boucle** (d'après des photos du volant Alpine F1) : poignées rondes refermées en bas, grandes
  ouvertures, plaque à 82 %, couronne arc-en-ciel autour de la molette centrale.
- **Papillon** (d'après des photos du volant Ferrari F1) : bloc d'écran saillant, épaules portant les
  boutons N et P, poignées droites, plaque à 89 %, grande couronne jaune.

Seules les silhouettes s'en inspirent : aucun nom, logo ou livrée d'écurie sur la page (règle du cours).
Communs aux trois :
- Châssis en carbone d'un seul bloc, ouvert au centre et sur les côtés pour les mains.
- Deux poignées moulées d'épaisseur variable, repose-pouces, surpiqûres.
- Grand écran (rapport, vitesse, tour, écart, pneus, énergie), rampe de 15 témoins, drapeaux latéraux.
- Boutons de couleur marqués, trois molettes à cadran numéroté, deux molettes de pouce.
- Palettes de vitesses en croissant derrière les ouvertures, palettes d'embrayage en goutte visibles
  sous le châssis : lames noires satinées, fente d'allègement, liseré anodisé à la couleur choisie,
  charnières usinées reliées au châssis.
- Dos du volant soigné, puisqu'on peut le retourner : vis, attache rapide et ses broches dorées.

La jante **ronde** garde la même plaque, réduite à 86 %, avec trois branches usinées.

## Typographie
- Archivo (largeur 125 %, graisse 900, capitales) : première ligne des titres, prix.
- Gloock : seconde ligne des titres, noms de pièces, citations.
- Archivo normal : texte courant.

## Palette (fibre de carbone et aluminium anodisé)
| Rôle | Valeur |
|---|---|
| Carbone | `#16181d` |
| Aluminium clair | `#eceef1` |
| Bleu électrique (accent, choisi par Dylan) | `#1f5bff` |
| Variantes au choix du visiteur (montage seulement) | Argent `#d3dae4`, Rouge `#d90f2e` |

Le texte posé sur le bleu ou le rouge est blanc, sur l'argent il est carbone (`--sur-accent`).
Les boutons du volant ajoutent jaune, vert, rouge et blanc, comme sur un volant de course : ces
couleurs restent sur l'objet, jamais dans l'interface de la page.

## Signature
La scène de montage en 3D : plan en pointillés, cinq pièces qui se fixent pendant que le volant tourne,
témoins qui s'allument à la fin.

## 3D
- three.js, volant entièrement modélisé en code (aucun fichier 3D ni image à télécharger).
- `lib/volant3d.ts` (pièces), `lib/textures.ts` (carbone, écran, cadrans), `lib/scene3d.ts` (caméra,
  lumières, boucle).
- Chargé après l'affichage de la page ; le dessin SVG (`components/Volant.tsx`) sert d'attente et de
  secours sans WebGL.
- L'image n'est recalculée que si quelque chose bouge, et seulement quand le volant est à l'écran.

## Mouvement
- Intro (1,1 s, `--intro`) : « BOXBOX » sur carbone ; les lettres se dévissent l'une après l'autre,
  puis l'écran se sépare en six pièces à liseré bleu qui partent vers le haut et le bas. En CSS seul,
  sans clic possible dessus, absente en mouvement réduit.
- Arrivée en haut de page : pendant que l'intro s'ouvre, le titre se découvre et le dessin SVG se
  pose en tournant (0,65 s) ; 0,3 s après l'intro la 3D le remplace en vue éclatée, les pièces
  claquent une à une (1,7 s) pendant que le volant pivote, puis un choc (lumière bleue, léger
  grossissement) et les témoins s'allument en rafale.
- Défilement : montage réversible, lié à la position, sans durée imposée.
- Boutons : léger enfoncement au clic.
- Volant monté : la rampe de témoins suit un régime moteur simulé (montée, rupteur, rapport suivant).
- Changement de jante ou de forme : la nouvelle jante arrive un peu plus petite et de travers, puis se
  cale (450 ms).
- Titre du haut de page : découvert ligne après ligne, une fois.
- Étape en cours, choix, fenêtre de commande et réponses aux questions : transitions courtes (180 à
  220 ms).
- `prefers-reduced-motion` : volant monté, toutes les étapes visibles, aucun mouvement automatique ;
  la rotation demandée par le visiteur reste possible, sans transition.

## Tourner le volant (haut de page et montage)
- **Souris** : au survol, sans cliquer. Au centre le volant est de face, vers les côtés il montre son
  dos, vers le haut et le bas sa tranche. Il revient de face quand la souris sort.
- **Doigt** : glisser de côté (le défilement vertical reste libre), puis « Remettre de face ».
- **Clavier** : flèches (15°), Échap ou Origine pour revenir.
- La caméra recule quand le volant tourne, pour ne rien couper ; la lumière colorée baisse.

## Tailles d'écran
- Moins de 1024 px : volant au-dessus, une seule étape affichée dessous.
- Petit téléphone (hauteur sous 672 px) : intro, détails d'étape et légendes masqués à l'écran,
  pour laisser la place au volant.
- Téléphone couché : volant et texte côte à côte.
