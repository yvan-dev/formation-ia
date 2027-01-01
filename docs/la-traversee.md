# La Traversée : décisions de conception et de livraison

## Expérience

L’accueil invite au quiz de placement. La page Formation propose l’atelier « Du ticket au test » et donne accès à toutes les leçons disponibles. Commencer sans quiz reste possible. Le module 3 est sélectionné au premier passage pour présenter le cas complet. Un lien de module explicite ou une reprise de leçon a priorité.

Les affiches du sentier et du refuge sont des illustrations générées pour les maquettes, optimisées en WebP. Police de titre Barlow Condensed, texte DM Sans, licences locales. Le fond ivoire reprend le papier des affiches. Le thème initial est clair, la préférence reste sous aot-theme. Les animations respectent la réduction des mouvements.

Chaque leçon commence par un cas de travail, avec trois à sept décisions. L’équipe développe des notifications dans une application fictive. Les réponses et explications sont écrites à l’avance, sans appel à un modèle externe. L'atelier des notifications compare deux compteurs dans le navigateur, sans simuler un vrai serveur. Les fiches MDX antérieures, leurs exercices de production, corrigés, critères et sources restent consultables sous « Cours détaillé, exercice et sources ».

Une bonne réponse valide une étape. On peut réessayer sans pénalité. Toutes les étapes réussies valident la leçon. Le bilan reprend les décisions applicables au travail. Refaire un atelier ne retire pas une validation. Les anciens achèvements progress_<cours> restent acquis. Les réponses et la position sont locales au navigateur, sous traversee:v1:<cours>:<leçon>. Changer de poste ne synchronise rien. Si l’ordre ou le sens des réponses change, versionner la sauvegarde. Ces exercices ne constituent pas une certification.

## Reprise depuis les maquettes

Les trois prototypes validés priment sur les anciens aperçus du dépôt. Voir les [six vues de référence](design-system.md). Les tests fonctionnels seuls ne détectaient pas les changements de police, de longueur du texte ou de hauteur de l’en-tête. À 390 px, ces écarts décalaient le bouton de la formation de 24 px vers le haut et la première réponse de 85 px vers le bas. Les contrôles de géométrie font maintenant partie des tests de production.

L’atelier « Du ticket au test » sert d’étalon. Les 29 autres ateliers ont été retravaillés, en gardant les 108 étapes au total, leur ordre et les indices de réponse pour ne pas effacer les parcours en cours. Les corrigés détaillés en MDX restent un second niveau de lecture. Le quiz utilise dix situations de travail et signale aussi des points de vigilance dans les profils avancés. Les anciens scores ne sont pas recalculés.

Le workflow de branche vérifie aussi le catalogue de développement (30 leçons) après les tests du site statique (14 leçons). Le déploiement depuis main utilise uniquement la version publique.

## Maintenance

- Catalogue et publication : src/content/courses. Le filtre commun visibleModules applique released et, à défaut, la règle des trois premiers. Le serveur de développement montre aussi les modules en préparation. Le build public ne génère ni pages, ni entrées de recherche pour ces derniers. Ce filtrage ne protège pas les sources du dépôt.
- Cours détaillés : src/content/lessons/<cours>/<slug>.mdx. La route dynamique conserve les URL précédentes sous /formation-ia/lessons/. Les ateliers sont dans src/workshops, indexés par slug unique. Le schéma impose trois choix et trois explications par étape. Chaque atelier utilise un support par étape (quote, sample, code ou sim).
- Tests : Node 24, npm ci, npx playwright install chromium, npm run lint, npm run test:e2e. Pour les brouillons, mettre TEST_DEV à 1 avant de lancer les tests. TEST_BUILT=1 réutilise un build existant. Les tests comparent les slugs, les deux modes de publication, les corrections, le clavier, les messages d’erreur et la reprise.
- Livraison : GitHub Actions construit et teste le même dossier dist avant publication. Seule la référence main peut déployer. En cas de régression, annuler le changement par un commit de revert sur main et surveiller le workflow Pages. Ne pas réécrire l’historique.

## À revérifier avec AOT

1. **Publication** : les modules 4 à 8 restent en préparation, bien que leurs ateliers existent. Relire les cas avec les responsables métier avant de changer released. Les contenus données, conformité et outils sont des exercices et ne remplacent pas les consignes internes.
2. **Quiz** : 10 autoévaluations notées de 0 à 4, seuils après 8, 16, 24 et 32 points. Les résultats orientent le parcours. La dernière question mesure une pratique plutôt qu’une intention ; éviter de comparer directement les anciens scores. Vérifier les recommandations et les seuils avec un groupe pilote.
3. **Transfert** : faire essayer le parcours à des profils différents. Observer si chacun sait ensuite justifier un critère d’acceptation et écrire un test de régression sans les choix proposés. Vérifier la durée annoncée du quiz et le vocabulaire technique.
4. **Accessibilité et marque** : valider les illustrations et le logo vert avec AOT, tester VoiceOver/Safari et TalkBack sur appareil réel en complément de Chromium. Le ton des fiches de référence historiques est plus formel que celui des ateliers.
