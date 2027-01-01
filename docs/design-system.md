# La Traversée : direction graphique

Les maquettes validées sont la référence, et non le dernier rendu du site. Ces captures viennent des prototypes HTML ouverts dans Chromium, en thème clair, sans progression enregistrée. Ce sont les **premiers écrans**, pas les pages complètes.

| Écran     | Bureau, 1440 × 940                            | Mobile, 390 × 844                            |
| --------- | --------------------------------------------- | -------------------------------------------- |
| Accueil   | [Sentier](maquettes/home1440.png)             | [Sentier](maquettes/home390.png)             |
| Formation | [Refuge](maquettes/program1440.png)           | [Refuge](maquettes/program390.png)           |
| Leçon     | [Du ticket au test](maquettes/lesson1440.png) | [Du ticket au test](maquettes/lesson390.png) |

Les anciennes images du dossier `previews` ne sont pas les références de cette direction.

## Composition

- Accueil : affiche pleine largeur et un seul bouton principal, le quiz. Lien Programme vers les compétences et leçons. Les étapes sont reliées verticalement sur mobile ; les niveaux sont des volets natifs, ouverts sur le niveau 3 par défaut.
- Formation : le refuge, le bouton d’atelier puis le programme. Priorité au module du lien direct, sinon à la reprise, sinon au cas « Du ticket au test ». L’état actif de la navigation reste indiqué, y compris au clavier.
- Atelier : image et étapes à gauche, décision à droite. Sur écran étroit, l’image est recadrée et les étapes se replient. La lecture détaillée vient après la pratique. Le quiz reprend cette composition, sans maquette distincte validée.
- Les illustrations sont décoratives. Ne pas intégrer les mots ou les commandes dans les images. Les textes doivent rester sélectionnables et les animations facultatives.

## Repères techniques

Thème clair par défaut. Papier #fcfbf3, encre #0d3935, accent #9f390c. Le thème sombre utilise un fond #0e2727 et une encre #fff5da. Les variables de `src/styles/global.css` font foi pour les deux palettes. Les polices locales font partie du dessin : Barlow Condensed 700 pour les titres, DM Sans variable pour les textes et boutons. Conserver les licences et recontrôler les retours à la ligne après tout remplacement.

Le cadre commun mesure au plus 74,375 rem (1190 px à l’échelle de référence), celui du quiz et des leçons 72,5 rem. Sur grand écran, la taille racine augmente progressivement selon la largeur **et** la hauteur disponibles, jusqu’à 150 %. Le seuil mobile est 760 px.

Les bandeaux d’accueil et de formation sont **bord à bord**, sans largeur maximale sur `.hero`. Seul le sujet principal, ancré à droite, est limité à 96 rem. En panoramique, un extrait du versant boisé prolonge le paysage à gauche à partir de la même image. Ne pas répéter le soleil, les personnages ou le refuge. Ne pas laisser la hauteur du bandeau suivre indéfiniment la largeur de la fenêtre. La colonne de texte reste alignée avec le programme et la navigation.

## Vérification

Sur Node 24, après installation des dépendances et de Chromium : `npm run test:e2e -- e2e/fidelity.spec.ts`. Les contrôles comparent les positions et les largeurs de 14 repères aux deux formats, après chargement des polices, à 3 px près. Ils ne mesurent ni la couleur, ni les illustrations, ni les étapes suivantes. Comparer aussi les captures visuellement, en particulier le cadrage, les états actifs et les variantes sombres. Ne pas mettre à jour les mesures sur le seul constat que le site a changé.

`npm run test:e2e -- e2e/widescreen.spec.ts e2e/panorama.spec.ts` vérifie les deux bords du bandeau, le cadrage des illustrations, la visibilité du parcours et les colonnes de lecture. Les 20 captures de [référence](../e2e/snapshots/panorama.spec.ts) couvrent les deux pages à 390, 768, 1440, 1920, 2560, 3397 et 3840 px, avec un second passage en thème sombre à 390, 1440 et 3397 px. Au-delà de 1440 px, les PNG sont enregistrés à demi-résolution sans modifier la taille CSS de la fenêtre.

Deux captures supplémentaires contrôlent le raccord en haut à gauche à 3397 px en mode sombre. Cette petite zone a son propre seuil : un trait de quelques pixels peut passer inaperçu sur le bandeau entier.

Les 22 références sont distinctes pour Windows (`win32`) et Ubuntu 24.04 (`linux` en CI) pour tenir compte du lissage des polices. La CI ne les régénère pas.

Les comparaisons sont effectuées après chargement de l’image et des polices, en mode production. Examiner les différences dans `.playwright-results` ou l’artefact GitHub Actions `visual-diffs` avant tout remplacement. Après revue graphique d’une modification intentionnelle, utiliser `npm run test:e2e -- e2e/panorama.spec.ts --update-snapshots=changed`, inspecter les PNG modifiés puis relancer sans cette option.

Voir [le fonctionnement des ateliers et les décisions à confirmer](la-traversee.md).
