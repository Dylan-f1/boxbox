# Journal des décisions

## 2026-11-26
- **Produit : volant de simulation à monter soi-même** (choix de Dylan). Valeur : changer la pièce, pas le volant.
- **Direction visuelle inspirée de landonorris.com** (Dylan). Lecture de la demande par Claude : appliquée
  dès cette page. À confirmer.
- **Montage du volant au défilement** (demande de Dylan), placé dans la section 4 pour garder l'ordre des
  sept sections du cours.
- **Front-end seulement** (Dylan) : pas de serveur ni de paiement ; le bouton ouvre « Boutique fictive ».
- Un seul composant client (`Montage.tsx`) ; la fenêtre de commande utilise l'attribut HTML `popover`.
- Animation sans bibliothèque : une variable CSS `--p` mise à jour au défilement.
- Nom « Moyeu » provisoire, disponibilité non vérifiée. Il se change dans `data/site.ts`.
- La jante est « au choix » dans le Kit à 149 €, pour que le visuel ne promette rien de plus que l'offre.

## 2026-11-26 (suite)
- **Bleu électrique à la place de l'orange** (choix de Dylan).
- **Vraie 3D avec three.js** (choix et accord d'installation de Dylan), pour le réalisme. Le dessin SVG
  reste en attente et en secours.
- Deux composants clients : `Montage.tsx` et `Volant3D.tsx` (remplace la décision « un seul »).
- **Monoplace refaite sur le modèle d'un volant de course** (demande de Dylan : F1, WEC ou IndyCar) :
  l'anneau en tube est remplacé par un châssis plein, deux poignées moulées, un grand écran et des
  molettes. Le style F1 / Hypercar est le choix d'exécution de Claude, à confirmer.
- L'image de partage reste un dessin 2D, aligné sur la nouvelle forme.
- **Volant tournable au survol de la souris** (Dylan) : la rotation par cliquer-glisser a été refusée.
  Au doigt et au clavier, faute de survol, on glisse ou on utilise les flèches. La parallaxe du haut de
  page est retirée : elle faisait doublon.
- **Palettes retravaillées** (demande de Dylan) : lames en croissant, leviers d'embrayage en goutte,
  charnières visibles. Formes choisies par Claude, à confirmer.
- **Trois formes de monoplace** (demande de Dylan : la sienne, celle d'Alpine F1, et Ferrari ou Red
  Bull). Ferrari retenue par Claude, la Red Bull ressemblant trop à la forme ouverte. Noms neutres
  (Ouverte, Boucle, Papillon) et aucun logo : le cours interdit les marques existantes.
- La forme est un choix séparé de « Monoplace / Ronde » ; le contour est défini une seule fois pour la
  3D et le dessin de secours.
- Adresse du site : à défaut de `NEXT_PUBLIC_SITE_URL`, celle que Vercel fournit au build.
- **Boucle et Papillon rapprochés de leurs modèles** (demande de Dylan) : contours revus sur photos,
  couronnes de couleur, boutons d'épaule. Toujours sans nom ni logo.
- **Petites animations** (demande de Dylan) : chacune montre un état ou répond à un geste.
- **Arrivée du volant en haut de page** (demande de Dylan) : le dessin se pose, puis la 3D arrive en
  vue éclatée, les pièces claquent une à une et un choc lumineux verrouille l'ensemble.
- **Nom : Boxbox** (choix de Dylan, « Moyeu » abandonné), l'appel radio pour rentrer au stand.
  Disponibilité non vérifiée. Les mentions « Moyeu » plus haut désignent ce même produit.
- Titre d'onglet commençant par le nom ; nouvelle icône (deux boîtes décalées), icône par défaut
  de Next supprimée.
- Dépôt GitHub public `Dylan-f1/boxbox` (accord de Dylan).
- **Intro à l'arrivée** (demande de Dylan) : le nom couvre l'écran puis se démonte pour découvrir la
  page. Une pièce par lettre, en CSS seul. Jouée à chaque chargement : la mémoriser « une fois par
  visite » demandait un script avant affichage, et le pitch montre l'intro en rechargeant la page.
- **Pas de son** (Dylan) : les navigateurs le bloquent sans clic, et ni écran « Démarrer » ni bouton
  n'ont été retenus.
