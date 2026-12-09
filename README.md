# École à la maison : démo

Application de suivi pédagogique pour les familles, calée sur les programmes officiels de l'Éducation nationale (de la petite section à la 3e). Ce dépôt contient **la démo statique** : tout fonctionne dans le navigateur, sans serveur, pour tester le parcours de A à Z avant la mise en service.

## Les liens

| Page | Adresse |
|---|---|
| Landing page | `https://electis-wallonie.github.io/ecole-a-la-maison/` |
| Inscription | `…/#/inscription` |
| Inscription avec un parrain | `…/#/inscription?parrain=karim` (ou `…/?parrain=karim`) |
| Clé d'accès | `…/#/cle` |
| Connexion | `…/#/connexion` |
| Choix Parent / Enfant | `…/#/profil` |
| Espace enfant | `…/#/e` |
| Espace parent | `…/#/p` |
| Vue spectateur (lecture seule) | `…/#/s/mamie-k7p2` |
| Tour de contrôle | `…/tour/` (clé du créateur : `demo`) |

## Comptes de démo

- Parent : identifiant `karim`, mot de passe `demo`, code parent `1234` (enfants : Adam en PS, Lina en CP).
- Autres familles : `sarah`, `nadia`, `mehdi`, `omar` (mot de passe `demo`, code `1234`).
- Sarah a déjà 2 filleuls validés : elle peut réclamer son année offerte.
- Karim a 1 filleul validé sur 2 : une inscription avec son lien, puis l'activation d'une clé, lui fait gagner son année.

« Tout remettre à zéro » (bandeau du haut) recharge ces données.

## Le parcours à tester

1. Ouvrir le lien d'invitation de Karim et s'inscrire (le parent seulement).
2. Ouvrir la tour, Familles, la nouvelle famille, « Générer une clé ».
3. Revenir dans l'app, coller la clé : le filleul compte pour Karim.
4. Première installation : code parent, enfants (prénom + niveau), programme de chaque enfant (officiel, objectifs perso ou import d'un document).
5. Choisir Enfant, faire la mission du jour, « J'ai fini ! ».
6. Cadenas, code parent, « Vérifier » : « Réussi » ou « Pas encore ».
7. Se connecter comme Karim, Compte : « Réclamer mon année offerte ».
8. Dans la tour, Parrainage : « Accorder ».

## Règles

- **Pas de paiement dans l'app** : la famille paie sur WhatsApp, le créateur génère une clé dans la tour.
- **Clés** : dates libres, année scolaire ou durée (1, 2, 3, 6 mois, 1 an), prix libre, réservable à une famille, à usage unique.
- **Parrainage** : le filleul est rattaché à l'inscription (code ou lien) et compte quand il active sa **première clé achetée**, une seule fois. Seuil, récompense, maximum par période, découpage de l'année et validation manuelle ou automatique se règlent dans la tour. Le parrain se corrige dans la tour tant que la première clé n'est pas activée.
- **Deux espaces** : après la connexion, Parent ou Enfant. L'enfant fait ses défis (« J'ai fini ! ») ; le parent vérifie. Revenir de l'espace enfant à l'espace parent demande le code parent à 4 chiffres.
- **Inscription** : le parent seulement (identité, WhatsApp, Gmail réservé à l'app, identifiant, mot de passe, code de parrainage).
- **Première installation**, juste après l'activation de la clé : code parent à 4 chiffres, enfants avec leur niveau, puis le programme de chaque enfant.
- **Programme** : le programme officiel est livré dans l'app (`js/programme.js`). Pour chaque enfant, le parent choisit « Programme officiel » ou « Mes objectifs seulement », coche les matières, masque ou ajoute des objectifs, ajoute des exercices à ses objectifs.
- **Programmes modulables (tour → Programmes)** : le créateur et son équipe remplissent le programme proposé à toutes les familles, sans développeur. Par niveau et par matière : ajouter, modifier, supprimer un objectif et ses exercices (la colonne « Exemples de réussite »), ou importer un PDF Eduscol ou une liste. Dans « Matières » : créer une matière, choisir sa couleur et les cycles où elle apparaît, la renommer ou la supprimer.
- **Fiche de l'enfant (le chemin de la page « classe » de l'app mosquée)** : en haut, l'enfant, sa dernière session et « Faire la session du jour » ; puis 4 boutons : Changer de niveau scolaire, Modifier la liste des matières, Historique des sessions, Validation des acquis ; puis Axe de travail / Remarques ; puis ses matières.
- **Session du jour (« l'appel »)** : chaque matière de l'enfant, ✓ travaillée ou — pas aujourd'hui, avec durée et note. On touche une matière pour ouvrir ses chapitres et ses cartes. Un rappel s'affiche les jours de rendez-vous choisis dans les Réglages.
- **Niveaux scolaires et objectifs (Réglages)** : onglets Tous / Maternelle / Primaire / Collège, les niveaux groupés par cycle, et pour chaque niveau ses enseignements en onglets avec leur présentation et leurs objectifs.
- **Enseignements** : tous les enseignements des cycles 1 à 4 sont créés (6 domaines de la maternelle, Français, Mathématiques, Langues vivantes, Questionner le monde, Sciences, Histoire-géographie, SVT, Physique-chimie, Technologie, Arts plastiques, Éducation musicale, EPS, EMC), chacun avec une présentation courte modifiable dans la tour. Les objectifs de démo couvrent surtout la maternelle et quelques tables en CP à CE2 : le reste se remplit dans la tour.
- **Matières en chapitres et en cartes** (Progrès, affichage « Cartes », comme la grille du Coran de l'app mosquée) : on touche une matière, les chapitres (objectifs) s'affichent en onglets en haut, et en dessous la grille de cartes d'exercices (« 2 × 7 », ou une consigne). Une carte passe de « Pas encore vu » à « En cours » (date de début) puis « Validé » (date de validation), avec une note. L'affichage « Liste » reste disponible. Dans les éditeurs, une ligne = une carte, et « Remplir avec une table » génère une table de × ou de +.
- **Matières (Réglages → Matières)** : Toutes les matières / Cycle 1 à 4, et un onglet par niveau (le 1er jet d'Oss, étapes 18 à 25). On y crée, renomme, recolore et supprime les matières de la famille, en choisissant pour quels enfants.
- **Chapitre entier** : « Tout valider », « Tout en cours », « Remettre à zéro ».
- **Personnaliser un objectif officiel** : il est copié en objectif de la famille (modifiable), l'original est masqué pour cet enfant.
- **Épreuve du jour** : tirée au hasard ou choisie, et tirée parmi les matières cochées.
- **Espace enfant réglable** : étoiles, bouton « Écouter la consigne », choix libre des matières (oui ou non).
- **Matières des familles** : dans la fiche d'un enfant, le parent peut créer sa propre matière (Arabe, Anglais, Piano…), valable pour tous ses enfants, et y mettre ses objectifs. Il peut modifier ses objectifs (titre, matière, exercices).
- **Import d'un document** : un PDF avec du texte (lu dans le navigateur avec pdf.js, `vendor/pdfjs`) ou une liste collée. L'app propose une ligne par objectif ; le parent relit, corrige, coche, choisit la matière. Les PDF scannés (photos) ne sont pas lus.

## Ce qui change à la mise en service

- La démo garde tout dans le navigateur (`js/store.js`). En vrai : la tour sur le Cloudflare du créateur (comptes, clés, parrainage, réglages) et le suivi de chaque enfant sur le **Google Drive de la famille**.
- Le contenu de `js/programme.js` est un contenu de démonstration (reformulé) : il sera remplacé par l'extraction relue des PDF officiels Eduscol.
- La clé du créateur `demo` et le bandeau de démo disparaissent.

## Arborescence

```
index.html          app des familles (landing → enfant → parent → spectateur)
tour/index.html     tour de contrôle (familles, clés, parrainage, programmes, matières, réglages)
css/app.css         styles (palette « Cahier », police Lexend)
js/store.js         données et règles (clés, parrainage, suivi)
js/programme.js     cycles, niveaux, matières, objectifs, exercices
js/famille.js       écrans de l'app des familles
js/tour.js          écrans de la tour
js/ui.js            outils d'affichage (logo, icônes, messages)
vendor/pdfjs/       lecteur de PDF (pdf.js 3.11, licence Apache 2.0)
```

Pas de framework, pas de compilation : les fichiers sont servis tels quels.
