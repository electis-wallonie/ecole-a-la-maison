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

1. Ouvrir le lien d'invitation de Karim et s'inscrire.
2. Ouvrir la tour, Familles, la nouvelle famille, « Générer une clé ».
3. Revenir dans l'app, coller la clé : le filleul compte pour Karim.
4. Choisir Enfant, faire la mission du jour, « J'ai fini ! ».
5. Cadenas, code parent, « Vérifier » : « Réussi » ou « Pas encore ».
6. Se connecter comme Karim, Compte : « Réclamer mon année offerte ».
7. Dans la tour, Parrainage : « Accorder ».

## Règles

- **Pas de paiement dans l'app** : la famille paie sur WhatsApp, le créateur génère une clé dans la tour.
- **Clés** : dates libres, année scolaire ou durée (1, 2, 3, 6 mois, 1 an), prix libre, réservable à une famille, à usage unique.
- **Parrainage** : le filleul est rattaché à l'inscription (code ou lien) et compte quand il active sa **première clé achetée**, une seule fois. Seuil, récompense, maximum par période, découpage de l'année et validation manuelle ou automatique se règlent dans la tour. Le parrain se corrige dans la tour tant que la première clé n'est pas activée.
- **Deux espaces** : après la connexion, Parent ou Enfant. L'enfant fait ses défis (« J'ai fini ! ») ; le parent vérifie. Revenir de l'espace enfant à l'espace parent demande le code parent à 4 chiffres.
- **Programme** : livré dans l'app (`js/programme.js`). Le parent choisit les matières de chaque enfant, peut masquer un objectif ou ajouter les siens.

## Ce qui change à la mise en service

- La démo garde tout dans le navigateur (`js/store.js`). En vrai : la tour sur le Cloudflare du créateur (comptes, clés, parrainage, réglages) et le suivi de chaque enfant sur le **Google Drive de la famille**.
- Le contenu de `js/programme.js` est un contenu de démonstration (reformulé) : il sera remplacé par l'extraction relue des PDF officiels Eduscol.
- La clé du créateur `demo` et le bandeau de démo disparaissent.

## Arborescence

```
index.html          app des familles (landing → enfant → parent → spectateur)
tour/index.html     tour de contrôle
css/app.css         styles (palette « Cahier », police Lexend)
js/store.js         données et règles (clés, parrainage, suivi)
js/programme.js     cycles, niveaux, matières, objectifs, exercices
js/famille.js       écrans de l'app des familles
js/tour.js          écrans de la tour
js/ui.js            outils d'affichage (logo, icônes, messages)
```

Pas de framework, pas de compilation : les fichiers sont servis tels quels.
