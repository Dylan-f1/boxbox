# État du projet — Boxbox (ex « Moyeu », dossier local `moyeu`)

## Reprendre ici
- **2026-11-26, 11 h 36 : intro « Boxbox se démonte » envoyée en ligne** (accord de Dylan).
  `npm run lint` et `npm run build` passent. Vérifiée en local en 1440 et 375 px par images arrêtées à
  des instants précis (panneau du navigateur masqué) : mouvement à vitesse réelle à regarder par
  Dylan. Mouvement réduit contrôlé dans la feuille de style seulement. Pas de son (décision).
- **2026-11-26, 11 h 26 : en ligne sur https://boxbox-theta.vercel.app.** Vérifié en ligne : titre (55),
  description (142), canonical, og, h1 unique, JSON-LD Product, `robots.txt`, `sitemap.xml`, image de
  partage, icône ; 375 px sans débordement, console sans erreur. Reste : Lighthouse et vrai téléphone.
  Les deux points ci-dessous sur l'import Vercel sont faits. Cette note n'est pas encore poussée.
- **2026-11-26, 11 h 20** : renommé en Boxbox, arrivée du volant refaite, lint et build passent.
  Poussé sur le dépôt public `Dylan-f1/boxbox`. Reste : import dans Vercel par Dylan, puis contrôle
  de l'adresse canonique et Lighthouse sur le site en ligne.
- **Objectif** : page de vente (chapitre 12 du cours Next.js), à finir le 2026-11-26 avant 11 h 30.
- **Fait** : 7 sections, montage au défilement en 3D, accent bleu électrique, volant monoplace de type
  course en trois formes, rotation (souris, doigt, clavier), palettes retravaillées, mise en page
  petit téléphone et téléphone couché, métadonnées, `sitemap.ts`, `robots.ts`, JSON-LD, image de
  partage, petites animations ; `npm run lint` et `npm run build` passent (2026-11-26, vers 11 h 10).
- **Vérifié dans le navigateur** : 320, 375, 768, 1024, 1440 et 1920 px, téléphone couché (844 × 390),
  sans débordement horizontal ; survol souris ; geste du doigt simulé ; flèches et Échap ; dessin de
  secours. Après les trois formes : 1440 px (de face et de dos, montage en cours), 375, 320 et
  844 × 390, console sans erreur sur un onglet neuf.
- **Non vérifié** : vrai téléphone, mouvement réduit, fluidité sur une machine modeste, Lighthouse,
  dessin de secours des formes Boucle et Papillon. Audit Impeccable / break-ui / revue du mouvement
  non fait.
- **À faire** :
  1. Validation des palettes et des trois formes par Dylan.
  2. Dépôt GitHub puis déploiement Vercel (accord de Dylan nécessaire).
  3. Vérifier sur le site en ligne l'adresse canonique (définir `NEXT_PUBLIC_SITE_URL` si besoin).
  4. Lighthouse (performance comprise, à cause de three.js) sur la version en ligne.
  5. Répéter le pitch.

## Commandes
- `npm run dev` : développement (configuration `moyeu`, port 3200, dans `D:\.claude\launch.json`)
- `node scripts/image-partage.mjs` : régénère `public/partage.png`
- Si `npm install` échoue avec `EEXIST`, définir `npm_config_cache` vers un dossier temporaire.
