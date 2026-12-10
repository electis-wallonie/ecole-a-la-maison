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
| Tour de contrôle | `…/tour/` (clé d'administration : `demo`) |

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

- **Pas de paiement dans l'app** : la famille paie sur WhatsApp, l'administration génère une clé dans la tour.
- **Clés** : dates libres, année scolaire ou durée (1, 2, 3, 6 mois, 1 an), prix libre, réservable à une famille, à usage unique.
- **Parrainage** : le filleul est rattaché à l'inscription (code ou lien) et compte quand il active sa **première clé achetée**, une seule fois. Seuil, récompense, maximum par période, découpage de l'année et validation manuelle ou automatique se règlent dans la tour. Le parrain se corrige dans la tour tant que la première clé n'est pas activée.
- **Deux espaces** : après la connexion, Parent ou Enfant. L'enfant fait ses défis (« J'ai fini ! ») ; le parent vérifie. Revenir de l'espace enfant à l'espace parent demande le code parent à 4 chiffres.
- **Inscription** : le parent seulement (identité, WhatsApp, Gmail réservé à l'app, identifiant, mot de passe, code de parrainage).
- **Première installation**, juste après l'activation de la clé : code parent à 4 chiffres, enfants avec leur niveau, puis le programme de chaque enfant.
- **Programme** : le programme officiel est livré dans l'app (`js/programme.js`). Pour chaque enfant, le parent choisit « Programme officiel » ou « Mes objectifs seulement », coche les matières, masque ou ajoute des objectifs, ajoute des exercices à ses objectifs.
- **Tour → Programme : le programme par défaut, niveau par niveau (sans IA dans l'app)**. Les cycles sont repliés : « Cycle 2 · Primaire (CP, CE1, CE2) » et une petite flèche qui déplie ses classes (le cycle reste ouvert quand on revient). Le bouton « Comment ça marche ? » ouvre le **tuto illustré** (8 étapes, chacune avec un petit dessin de l'écran et du bouton à toucher : choisir la classe, récupérer le PDF Éducol, le charger, vérifier les matières, télécharger le dossier, donner chaque fichier à une IA, importer les réponses, publier) et un encart « Bon à savoir ». Chaque classe : matières, chapitres, exercices, et l'état (Rempli = programme complet publié, À compléter = programme de démarrage, Vide). Dans un niveau, 3 étapes :
  1. **Le programme officiel** : ce que l'app contient déjà, et le document Éducol du cycle (PDF lu dans le navigateur jusqu'à 400 pages, ou texte collé ; partagé par les 3 niveaux du cycle). **Les matières sont trouvées dans le document, sans IA** : l'app repère les intitulés officiels (de « Mobiliser le langage… » en maternelle à « Physique-chimie » au collège, plus les matières de l'app) et range chaque ligne sous le dernier titre rencontré. La liste s'affiche pour vérification : renommer, retirer, ajouter une matière oubliée (elle reçoit alors le texte entier) ; « Relancer la détection ». Une partie de moins de 200 caractères (titre vu seulement dans le sommaire) donne le texte entier. On ne stocke que la liste ; le texte de chaque matière est recalculé depuis le document.
  2. **Préparer pour l'IA** : « Télécharger le dossier » (.zip) = un LISEZ-MOI + **une consigne par matière trouvée à l'étape 1** (sans document : les matières de l'app), avec la partie du programme de cette matière et son nom (`nom_matiere`, pour créer une matière nouvelle à l'import) (un niveau entier ne tient pas dans une seule réponse d'IA). Chaque consigne contient : le rôle (enseignant qui écrit pour des parents), les règles (couvrir tous les attendus du niveau, rien hors programme, répartir sur l'année en périodes 1 à 5, 1 compétence par chapitre, description de 2 à 4 phrases pour le parent, 5 à 12 exercices courts faisables à l'oral/ardoise sans image, reformuler sans recopier ; en maternelle, des activités observées par le parent), le format JSON exact avec les identifiants de l'app, un exemple réel, une liste de vérification, la règle « si c'est trop long : s'arrêter à la fin d'un chapitre et renvoyer un nouveau JSON complet à « continue » », les chapitres déjà présents et le texte officiel. « Copier la consigne » / « Télécharger » par matière.
  3. **Importer le résultat** : un ou plusieurs fichiers, ou la réponse collée. Lecture tolérante (texte autour, ```, virgules en trop) ; les morceaux d'une même matière sont assemblés ; erreurs et remarques en clair ; aperçu de chaque chapitre (description, exercices) avec une case pour l'écarter ; « Publier pour les familles ». Publier remplace, pour ce niveau, les chapitres des matières importées ; une matière nouvelle est créée et ajoutée aux enfants de ce niveau. **Identifiants stables** (`p-<niveau>-<matière>-<id>`, exercices `-e1`, `-e2`…) : republier garde la progression des familles, et leurs propres chapitres ne sont jamais touchés.
  Format d'échange : `{ "format": "ecole-a-la-maison/programme", "version": 1, "niveau": "CP", "matiere": "maths", "chapitres": [{ "id", "theme", "periode", "titre", "description", "exercices": ["…"] }] }` (ou `"matieres": [...]`). Code : `js/echange.js` (lecture, consignes, zip sans bibliothèque), `js/programmes-defaut.js` (programmes livrés).
- **Programmes livrés avec l'app** : le **CP est entièrement rempli** (français, maths, questionner le monde, anglais, arts plastiques, musique, EPS, EMC : 48 chapitres, plus de 230 exercices, avec descriptions). Les autres niveaux ont le programme de démarrage et se remplissent avec les 3 étapes. Les anciennes données de démo reçoivent le programme livré sans être effacées.
- **Tuto d'accueil (après la clé)** en 4 étapes : code parent ; les enfants (combien, prénom, âge, classe — l'âge propose la classe) ; le programme de chaque enfant (« Le programme de l'Éducation nationale » avec le nombre de matières, chapitres et exercices, conseillé · « Partir de zéro » · « Importer un document ») ; « C'est prêt » : le résumé et le rappel que l'app est entièrement modulable.
- **Année scolaire, sans jamais rien effacer** : Tour → Réglages → « Passer à l'année suivante ». Chaque famille voit sur la carte de chaque enfant « Nouvelle année : passe en CE1 ? » (Passer en CE1 / Rester en CP). L'année finie est archivée (niveau, chapitres validés, exercices, sessions) et reste visible dans l'Historique ; le suivi des exercices est gardé. Place : un enfant pèse moins de 1 Mo par an en texte ; en production, un fichier par année sur le Drive de la famille pour que l'app reste rapide.
- **Fiche de l'enfant (le chemin de la page « classe » de l'app mosquée)** : en haut, l'enfant, sa dernière session et « Faire la session du jour » ; puis 4 boutons : Changer de niveau scolaire, Modifier la liste des matières, Historique des sessions, Validation des acquis ; puis Axe de travail / Remarques ; puis ses matières.
- **Session du jour (« l'appel »)** : chaque matière de l'enfant, ✓ travaillée ou — pas aujourd'hui, avec durée et note. On touche une matière pour ouvrir ses chapitres et ses cartes. Un rappel s'affiche les jours de rendez-vous choisis dans les Réglages.
- **Niveaux scolaires et objectifs (Réglages)** : onglets Tous / Maternelle / Primaire / Collège, les niveaux groupés par cycle, et pour chaque niveau ses enseignements en onglets avec leur présentation et leurs objectifs.
- **Enseignements** : tous les enseignements des cycles 1 à 4 sont créés (6 domaines de la maternelle, Français, Mathématiques, Langues vivantes, Questionner le monde, Sciences, Histoire-géographie, SVT, Physique-chimie, Technologie, Arts plastiques, Éducation musicale, EPS, EMC), chacun avec une présentation courte. Les objectifs de démo couvrent surtout la maternelle et quelques tables en CP à CE2 : chaque famille complète dans son onglet Programme (à la main ou par import).
- **Deux onglets côté parent : École et Compte** (choix d'Oss). École montre une carte par enfant avec deux bandeaux, l'un sous l'autre : **Faire la session du jour** (jaune ; chemin aidé par l'app) et **Ma progression** (chemin manuel : matières → chapitres → exercices), plus « X défis à vérifier » si besoin et un petit « Modifier » (prénom, niveau, matières et programme, supprimer). « Ajouter un enfant » est la dernière carte. Il n'y a plus de page « Aujourd'hui » : elle est fusionnée dans la session du jour. Une autre brique (par exemple « Religion et Coran ») s'ajouterait comme un troisième onglet, à côté d'École.
- **Session du jour (aidée par l'app)** : les défis à vérifier, les rappels, puis « Quelle matière aujourd'hui ? » : chaque matière avec ✓ (travaillée) / — (pas aujourd'hui), la durée, la note et « Enregistrer la session » ; la semaine ; Historique · Acquis · Axe de travail. Toucher une matière : l'app **propose tout de suite l'épreuve du jour dans cette matière**, un exercice pas encore validé tiré au hasard (de préférence dans un chapitre en cours) ; « Un autre exercice » en tire un autre. Puis l'exercice (Pas encore / Réussi) et, **réussi ou non**, « Exercice suivant » (le suivant du chapitre, sinon un autre de la matière) ou « M'arrêter là » (retour à la session). La matière est cochée ✓ toute seule. « Faire ensemble » (dans Ma progression) passe par le même écran d'exercice.
- **L'épreuve du jour est toujours choisie par l'app** (choix d'Oss) : on ne peut plus la choisir soi-même ; pour faire un exercice précis, on passe par Ma progression → le chapitre → « Faire ensemble ». Réglages → Épreuve du jour garde seulement les matières où l'app peut tirer (côté enfant).
- **Minuteur de la session du jour** (choix d'Oss) : en haut de la session, « Combien de temps aujourd'hui ? » (5, 10, 15 ou 20 min, modifiable à chaque fois, la dernière durée est reprise). Le minuteur démarre quand on touche une matière et décompte dans une barre en haut de l'écran (proposition, exercice, entre deux exercices), d'une matière à l'autre. À 0:00 la barre passe en jaune, « Les N minutes sont passées » : c'est informatif, rien ne bloque. « M'arrêter là » ou « Enregistrer la session » l'arrêtent ; le temps réellement passé s'affiche sur la session et devient la durée de la session dans l'historique (« 11 min / 10 prévues »). Le champ « Durée » saisi à la main a disparu. Données : dans la session du jour, `prevu` (minutes), `depart` (heure de départ) et `cumul` (secondes déjà passées).
- **Progrès (parent), en 3 étapes (maquette validée par Oss)** : 1. les **matières empilées**, une carte par matière avec un petit carré par chapitre (vert validé, noir en cours, vide pas commencé), le nombre d'exercices validés, « Importer » et « + Matière » ; 2. on touche une matière : ses **chapitres empilés**, chaque carte rappelle ses exercices en petits carrés, « Importer », « Modifier » (la matière) et « + Chapitre » ; 3. on touche un chapitre : **seulement ses exercices**, sa description, la grille de cartes (tuile « + » pour en ajouter), Faire ensemble, Épreuve du jour, Tout valider / Tout en cours / Remettre à zéro. Les étapes 2 et 3 n'ont ni ligne des matières ni ligne des chapitres : un retour « ‹ » en haut. « Modifier » à côté de la matière : renommer, changer la couleur, la retirer de la liste de l'enfant, supprimer une matière créée par la famille. « Modifier » à côté du chapitre : renommer, retirer (officiel) ou supprimer (perso). Une carte touchée : Pas encore vu / En cours (date de début) / Validé (date), une note, modifier son texte ou la supprimer. Modifier un chapitre officiel en fait d'abord une copie de la famille, avec les cartes déjà validées ; l'original n'apparaît pas dans « Chapitres retirés ». Une matière ou un chapitre vide affiche deux gros boutons : créer à la main ou importer. « Remplir avec une table » génère une table de × ou de +.
- **Chapitres** : un nom et une **description** facultative, aussi longue qu'on veut (repliée au-delà de quelques lignes, « Lire la suite »), visible aussi dans « Faire ensemble ». **Couleurs des cartes** : Pas encore vu = carte vide (contour noir), En cours = carte remplie en noir, Validé = vert, À revoir = contour orange.
- **Import (parent, Programme → Importer)** : en 3 étapes visibles. 1. Un PDF (zone à toucher) ou une liste collée. 2. On garde les bonnes lignes et on corrige le texte. 3. On choisit la matière (existante ou nouvelle, créée sur place) et le rangement : chaque ligne devient un chapitre, ou toutes les lignes deviennent les cartes d'un nouveau chapitre, ou elles s'ajoutent comme cartes à un chapitre existant. On peut mélanger import et saisie à la main à tout moment.
- **Chapitre entier** : « Tout valider », « Tout en cours », « Remettre à zéro ».
- **Personnaliser un objectif officiel** : il est copié en objectif de la famille (modifiable), l'original est masqué pour cet enfant.
- **Épreuve du jour** : tirée au hasard ou choisie, et tirée parmi les matières cochées.
- **Espace enfant réglable** : étoiles, bouton « Écouter la consigne », choix libre des matières (oui ou non).
- **Matières des familles** : une matière créée (Coran, Arabe, Anglais, Piano…) est valable pour toute la famille ; à la création, on coche les enfants concernés. Une matière officielle retirée se remet avec « + Matière ». Réglages renvoie vers l'onglet Programme et garde la consultation du programme officiel par niveau.
- **Import d'un document** : un PDF avec du texte (lu dans le navigateur avec pdf.js, `vendor/pdfjs`) ou une liste collée. L'app propose une ligne par objectif ; le parent relit, corrige, coche, choisit la matière. Les PDF scannés (photos) ne sont pas lus.

## Tour de contrôle : charte et organisation

- **Charte « Cahier Pro »** (direction B, avec l'air de la A) : fond gris très doux `#F4F6FB`, cartes blanches arrondies (20 px), menu couleur encre, rubrique active en jaune, police Lexend, grands titres, une seule couleur d'action (le bleu de l'app). Styles sous `body.tour` dans `css/app.css`.
- **Icônes dessinées pour la tour** (`TI` dans `js/tour.js`) : trait arrondi, et une petite pastille bleue sur l'icône de la rubrique active.
- **5 rubriques** : **Aujourd'hui** (4 chiffres clés : familles actives, ventes du mois, accès qui finissent, programmes prêts ; « À traiter » avec le bouton qui fait l'action : **Accorder / Refuser une récompense de parrainage directement depuis Aujourd'hui** (avec les filleuls et ce qui est offert ; une pastille apparaît aussi sur Ventes), créer la clé d'une famille qui a payé, Drive déconnecté, accès qui finit ; familles inscrites sur 6 mois ; recherche d'une famille) · **Familles** (recherche par nom, identifiant ou prénom d'enfant) · **Ventes** (onglets Clés et Parrainage) · **Programme** (en haut, un grand bandeau encre « Comment charger un programme ? » avec le bouton jaune « Voir le tuto » ; puis les cycles repliables, une ligne par classe avec son état) · **Réglages**.
- **États en mots** avec une petite jauge : Prêt (programme publié), En préparation (document officiel chargé ou import en cours), À démarrer.
- Vocabulaire : on parle d'« administration » (clé d'administration, accès réservé à l'administration), jamais de « créateur ».

## Ce qui change à la mise en service

- La démo garde tout dans le navigateur (`js/store.js`). En vrai : la tour sur le Cloudflare de l'administration (comptes, clés, parrainage, réglages) et le suivi de chaque enfant sur le **Google Drive de la famille**. Les données de la démo survivent aux mises à jour (la clé `eam-demo-v6` ne change que si la forme des données change). **Compte → Réglages → Sauvegarde** (ou « Sauvegarder » dans le bandeau de démo) télécharge tout dans un fichier `.json` ; « Restaurer » le remet sur n'importe quel appareil.
- Le contenu de `js/programme.js` est un contenu de démonstration (reformulé) : il sera remplacé par l'extraction relue des PDF officiels Eduscol.
- La clé d'administration `demo` et le bandeau de démo disparaissent.

## Arborescence

```
index.html          app des familles (landing → enfant → parent → spectateur)
tour/index.html     tour de contrôle (familles, clés, parrainage, réglages)
css/app.css         styles (palette « Cahier », police Lexend)
js/store.js         données et règles (clés, parrainage, suivi)
js/programme.js     cycles, niveaux, matières, objectifs, exercices
js/famille.js       écrans de l'app des familles
js/tour.js          écrans de la tour
js/ui.js            outils d'affichage (logo, icônes, messages)
vendor/pdfjs/       lecteur de PDF (pdf.js 3.11, licence Apache 2.0)
```

Pas de framework, pas de compilation : les fichiers sont servis tels quels.
