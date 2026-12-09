// Contenu pédagogique de la DÉMO.
// Structure : cycle → niveau → matière → thème → objectif → exercices.
// Les objectifs du cycle 1 « Langage » suivent l'organisation du programme officiel de maternelle
// (thèmes et repères d'âge : avant 4 ans = PS, à partir de 4 ans = MS, à partir de 5 ans = GS).
// Les intitulés et les exercices sont reformulés pour la démo : ils seront remplacés par
// l'extraction relue des PDF officiels avant la mise en service.

export const CYCLES = [
  { id: 'c1', nom: 'Cycle 1', groupe: 'Maternelle', niveaux: [['PS', 'Petite section'], ['MS', 'Moyenne section'], ['GS', 'Grande section']] },
  { id: 'c2', nom: 'Cycle 2', groupe: 'Primaire', niveaux: [['CP', 'CP'], ['CE1', 'CE1'], ['CE2', 'CE2']] },
  { id: 'c3', nom: 'Cycle 3', groupe: 'Primaire et collège', niveaux: [['CM1', 'CM1'], ['CM2', 'CM2'], ['6e', '6e']] },
  { id: 'c4', nom: 'Cycle 4', groupe: 'Collège', niveaux: [['5e', '5e'], ['4e', '4e'], ['3e', '3e']] }
];

// Les enseignements (« matières ») par cycle, avec leur présentation courte (le « spitch » de chaque enseignement).
// Les intitulés suivent les programmes ; les présentations sont reformulées pour la démo.
export const MATIERES = {
  langage: { nom: 'Langage', long: 'Langage oral et écrit', couleur: '#2F5BEA', cycles: ['c1'], description: 'Parler, écouter, enrichir son vocabulaire, et se préparer à lire et à écrire.' },
  maths: { nom: 'Mathématiques', long: 'Mathématiques', couleur: '#8B5CF6', cycles: ['c1', 'c2', 'c3', 'c4'], description: 'Nombres, calcul, formes et grandeurs : comprendre, compter, raisonner.' },
  physique: { nom: 'Activités physiques', long: 'Agir à travers les activités physiques', couleur: '#16A34A', cycles: ['c1'], description: 'Se déplacer, s\'équilibrer, lancer, coopérer : bouger pour grandir.' },
  arts: { nom: 'Arts', long: 'Agir à travers les activités artistiques', couleur: '#F59E0B', cycles: ['c1'], description: 'Dessiner, chanter, écouter, créer avec ses mains et sa voix.' },
  temps: { nom: 'Temps et espace', long: 'Se repérer dans le temps et l\'espace', couleur: '#0EA5E9', cycles: ['c1'], description: 'Les jours, les saisons, avant et après ; dessus, dessous, devant, derrière.' },
  monde: { nom: 'Découvrir le monde', long: 'Découvrir le monde du vivant, de la matière et des objets', couleur: '#10B981', cycles: ['c1'], description: 'Observer les animaux, les plantes, l\'eau, les objets, et se poser des questions.' },
  evar: { nom: 'Vivre ensemble', long: 'Éducation à la vie affective et relationnelle', couleur: '#EC4899', cycles: ['c1'], description: 'Exprimer ses émotions, respecter les autres et son corps, demander de l\'aide.' },
  francais: { nom: 'Français', long: 'Français', couleur: '#2F5BEA', cycles: ['c2', 'c3', 'c4'], description: 'Lire, écrire, parler, et comprendre la langue.' },
  lv: { nom: 'Langues vivantes', long: 'Langues vivantes', couleur: '#EC4899', cycles: ['c2', 'c3', 'c4'], description: 'Comprendre et parler une autre langue.' },
  qlm: { nom: 'Questionner le monde', long: 'Questionner le monde', couleur: '#10B981', cycles: ['c2'], description: 'Le vivant, la matière, les objets, le temps et l\'espace.' },
  sciences: { nom: 'Sciences et technologie', long: 'Sciences et technologie', couleur: '#10B981', cycles: ['c3'], description: 'Observer, expérimenter, comprendre comment le monde fonctionne.' },
  histgeo: { nom: 'Histoire-géographie', long: 'Histoire et géographie', couleur: '#B45309', cycles: ['c3', 'c4'], description: 'Se repérer dans le temps et sur la carte.' },
  svt: { nom: 'SVT', long: 'Sciences de la vie et de la Terre', couleur: '#16A34A', cycles: ['c4'], description: 'Le vivant, le corps humain, la planète.' },
  physchimie: { nom: 'Physique-chimie', long: 'Physique-chimie', couleur: '#0EA5E9', cycles: ['c4'], description: 'La matière, l\'énergie, les mouvements.' },
  techno: { nom: 'Technologie', long: 'Technologie', couleur: '#64748B', cycles: ['c4'], description: 'Les objets techniques et leur fonctionnement.' },
  artsplast: { nom: 'Arts plastiques', long: 'Arts plastiques', couleur: '#F59E0B', cycles: ['c2', 'c3', 'c4'], description: 'Dessiner, peindre, construire, regarder des œuvres.' },
  musique: { nom: 'Éducation musicale', long: 'Éducation musicale', couleur: '#A855F7', cycles: ['c2', 'c3', 'c4'], description: 'Chanter, écouter, jouer avec les sons.' },
  eps: { nom: 'EPS', long: 'Éducation physique et sportive', couleur: '#16A34A', cycles: ['c2', 'c3', 'c4'], description: 'Courir, sauter, nager, jouer ensemble.' },
  emc: { nom: 'EMC', long: 'Enseignement moral et civique', couleur: '#64748B', cycles: ['c2', 'c3', 'c4'], description: 'Vivre ensemble, respecter les règles, débattre.' }
};

// [id, matière, niveau, thème, titre, [exercices]]
const O = [
  // ---------- Langage, PS ----------
  ['l-ps-1', 'langage', 'PS', 'Enrichir son vocabulaire', 'Trouver un objet nommé par l\'adulte', [
    'Posez 4 objets du quotidien sur la table. Dites : « Donne-moi la cuillère. » L\'enfant vous la tend.',
    'Même jeu avec des objets de la salle de bain : brosse, savon, serviette.',
    'Dans un imagier, demandez : « Montre-moi le chat. »']],
  ['l-ps-2', 'langage', 'PS', 'Enrichir son vocabulaire', 'Trouver l\'intrus dans une petite série', [
    'Montrez une pomme, une banane, une poire et une voiture. Demandez : « Lequel n\'est pas un fruit ? »',
    'Même jeu avec trois animaux et une chaussure.']],
  ['l-ps-3', 'langage', 'PS', 'Développer sa syntaxe', 'Utiliser il, elle, ils, elles', [
    'Montrez une image d\'un garçon qui mange. Demandez : « Qu\'est-ce qu\'il fait ? » L\'enfant répond « Il mange ».',
    'Même chose avec une fille qui court : « Elle court ».',
    'Avec deux enfants qui jouent : « Ils jouent ».']],
  ['l-ps-4', 'langage', 'PS', 'Articuler distinctement', 'Articuler t/k, f/s et m/n', [
    'Montrez l\'image d\'une cour, puis celle d\'une tour. Demandez à l\'enfant de dire chaque mot.',
    'Même jeu avec un cube et un tube.',
    'Faites-lui dire « mou », puis « nous », lentement.']],
  ['l-ps-5', 'langage', 'PS', 'Produire des discours variés', 'Dire ce qu\'on est en train de faire', [
    'Pendant qu\'il range ses jouets, demandez : « Qu\'est-ce que tu fais ? »',
    'Après le goûter, demandez : « Qu\'est-ce que tu as mangé ? »']],
  ['l-ps-6', 'langage', 'PS', 'Se préparer à lire', 'Scander les syllabes de son prénom', [
    'Tapez dans les mains à chaque syllabe de son prénom : A-dam.',
    'Même jeu avec « pa-pa », « ma-man », « cho-co-lat ».']],
  ['l-ps-7', 'langage', 'PS', 'Se préparer à écrire', 'Tracer des traits et des ronds', [
    'Sur une grande feuille, tracez ensemble des traits qui descendent comme la pluie.',
    'Dessinez des ronds comme des ballons, en tournant toujours dans le même sens.']],
  // ---------- Langage, MS ----------
  ['l-ms-1', 'langage', 'MS', 'Enrichir son vocabulaire', 'Trouver un mot qui veut dire la même chose', [
    'Demandez : « Un autre mot pour content ? » (heureux, joyeux).',
    'Même jeu avec « petit » (minuscule) et « rapide » (vite).']],
  ['l-ms-2', 'langage', 'MS', 'Développer sa syntaxe', 'Raconter avec « d\'abord, ensuite, enfin »', [
    'Demandez-lui de raconter comment il s\'habille le matin avec « d\'abord… ensuite… enfin… ».',
    'Même chose pour une recette simple faite ensemble.']],
  ['l-ms-3', 'langage', 'MS', 'Articuler distinctement', 'Articuler f/v, s/z et p/b', [
    'Faites-lui dire « fou » puis « vous ».',
    'Faites-lui dire « poisson » puis « poison ».',
    'Faites-lui dire « pain » puis « bain ».']],
  ['l-ms-4', 'langage', 'MS', 'Produire des discours variés', 'Réciter une comptine en entier', [
    'Choisissez une comptine connue et demandez-lui de la dire sans aide.',
    'Le lendemain, demandez-la de nouveau, sans la rappeler avant.']],
  ['l-ms-5', 'langage', 'MS', 'Se préparer à lire', 'Reconnaître le nom des lettres de son prénom', [
    'Écrivez son prénom en capitales. Montrez chaque lettre : il la nomme.',
    'Mélangez les lettres découpées de son prénom : il les remet dans l\'ordre.']],
  ['l-ms-6', 'langage', 'MS', 'Se préparer à écrire', 'Écrire son prénom en capitales', [
    'Il écrit son prénom en capitales en regardant un modèle.',
    'Il l\'écrit sans modèle.']],
  // ---------- Langage, GS ----------
  ['l-gs-1', 'langage', 'GS', 'Enrichir son vocabulaire', 'Nommer ses émotions', [
    'Montrez des visages (joie, peur, colère, tristesse). Il nomme chaque émotion.',
    'Demandez : « Comment tu te sens quand ton ami part ? »']],
  ['l-gs-2', 'langage', 'GS', 'Développer sa syntaxe', 'Utiliser nous et vous', [
    'Demandez-lui de raconter une sortie en famille en commençant par « Nous… ».',
    'Il pose une question à deux personnes en commençant par « Vous… ».']],
  ['l-gs-3', 'langage', 'GS', 'Articuler distinctement', 'Articuler ch/s et ch/j', [
    'Faites-lui dire « chou » puis « sou ».',
    'Faites-lui dire « chou » puis « joue ».']],
  ['l-gs-4', 'langage', 'GS', 'Se préparer à lire', 'Trouver des mots qui riment', [
    'Dites « bateau » : il trouve un mot qui rime (gâteau, château).',
    'Dites « lapin » : il trouve un mot qui rime (sapin, matin).',
    'Dans une liste de trois mots, il dit lequel ne rime pas.']],
  ['l-gs-5', 'langage', 'GS', 'Se préparer à lire', 'Entendre le premier son d\'un mot', [
    'Dites « moto ». Demandez : « Quel son tu entends au début ? » (mmm).',
    'Il trouve un objet de la maison qui commence par le même son que « sac ».']],
  ['l-gs-6', 'langage', 'GS', 'Se préparer à écrire', 'Écrire son prénom en attaché', [
    'Il écrit son prénom en attaché avec un modèle.',
    'Il l\'écrit sans modèle, en tenant bien son crayon.']],
  // ---------- Mathématiques, cycle 1 ----------
  ['m-ps-1', 'maths', 'PS', 'Les nombres', 'Donner 1, 2 ou 3 objets', [
    'Demandez : « Donne-moi 2 bonbons. »',
    'Demandez : « Donne-moi 3 cubes. »']],
  ['m-ps-2', 'maths', 'PS', 'Les formes', 'Reconnaître un rond', [
    'Parmi des formes découpées, il montre les ronds.',
    'Dans la maison, il trouve un objet rond.']],
  ['m-ps-3', 'maths', 'PS', 'Comparer', 'Dire qui en a le plus', [
    'Faites deux tas de jetons (2 et 5). Demandez : « Où il y en a le plus ? »']],
  ['m-ms-1', 'maths', 'MS', 'Les nombres', 'Compter jusqu\'à 10', [
    'Il compte à voix haute jusqu\'à 10 sans se tromper.',
    'Il compte 7 cuillères posées sur la table.']],
  ['m-ms-2', 'maths', 'MS', 'Les formes', 'Reconnaître carré, rond et triangle', [
    'Il trie des formes découpées en trois tas.']],
  ['m-gs-1', 'maths', 'GS', 'Les nombres', 'Décomposer 5', [
    'Avec 5 jetons dans les deux mains, il dit combien il y en a dans chaque main.',
    'Il trouve deux façons de faire 5 : 4 et 1, 3 et 2.']],
  ['m-gs-2', 'maths', 'GS', 'Les nombres', 'Compter jusqu\'à 30', [
    'Il compte à voix haute jusqu\'à 30.']],
  // ---------- Activités physiques, cycle 1 ----------
  ['p-ps-1', 'physique', 'PS', 'Se déplacer', 'Marcher à reculons', [
    'Il marche à reculons sur 5 pas sans tomber.']],
  ['p-ps-2', 'physique', 'PS', 'Équilibre', 'Tenir sur un pied', [
    'Il tient sur un pied pendant que vous comptez jusqu\'à 3.']],
  ['p-ms-1', 'physique', 'MS', 'Lancer', 'Lancer un ballon vers une cible', [
    'Il lance un ballon dans un carton placé à 2 mètres.']],
  ['p-gs-1', 'physique', 'GS', 'Se déplacer', 'Sauter à pieds joints', [
    'Il saute à pieds joints par-dessus une corde posée au sol, 5 fois de suite.']],
  // ---------- Arts, cycle 1 ----------
  ['a-ps-1', 'arts', 'PS', 'Arts visuels', 'Nommer les couleurs principales', [
    'Il nomme le rouge, le bleu et le jaune sur des feutres.']],
  ['a-ms-1', 'arts', 'MS', 'Univers sonores', 'Chanter une chanson en entier', [
    'Il chante une chanson apprise, du début à la fin.']],
  // ---------- Se repérer dans le temps et l'espace, cycle 1 ----------
  ['t-ps-1', 'temps', 'PS', 'L\'espace', 'Dessus, dessous, dedans', [
    'Il pose le doudou sur la chaise, puis sous la chaise.', 'Il met la balle dans la boîte, puis à côté.']],
  ['t-ms-1', 'temps', 'MS', 'Le temps', 'Les moments de la journée', [
    'Il dit ce qu\'on fait le matin, le midi, le soir.', 'Il remet 3 images d\'une journée dans l\'ordre.']],
  ['t-gs-1', 'temps', 'GS', 'Le temps', 'Les jours de la semaine', [
    'Il récite les 7 jours dans l\'ordre.', 'Il dit quel jour on est, hier et demain.']],
  // ---------- Découvrir le monde, cycle 1 ----------
  ['w-ps-1', 'monde', 'PS', 'Le vivant', 'Nommer les parties du corps', [
    'Il montre et nomme : tête, bras, jambes, ventre.', 'Il montre et nomme : yeux, nez, bouche, oreilles.']],
  ['w-ms-1', 'monde', 'MS', 'La matière', 'Ce qui flotte et ce qui coule', [
    'Dans une bassine, il essaie 5 objets et dit lesquels flottent.']],
  ['w-gs-1', 'monde', 'GS', 'Le vivant', 'Le cycle d\'une plante', [
    'Il fait pousser une graine et dessine les étapes.', 'Il remet dans l\'ordre : graine, pousse, fleur.']],
  ['v-ps-1', 'evar', 'PS', 'Les émotions', 'Dire s\'il est content ou triste', ['Avec une image de visage, il dit : content, triste, en colère.', 'Il dit comment il se sent aujourd\'hui.']],
  ['v-ms-1', 'evar', 'MS', 'Vivre ensemble', 'Attendre son tour', ['Dans un jeu de société, il attend son tour sans s\'énerver.']],
  // ---------- Cycle 2 (démo) ----------
  ['f-cp-1', 'francais', 'CP', 'Lire', 'Lire des syllabes simples', [
    'Écrivez « ma, mi, mo, lu, la ». Il les lit à voix haute.',
    'Il lit les mots « ami », « moto », « lune ».']],
  ['f-cp-2', 'francais', 'CP', 'Écrire', 'Écrire des mots simples sous dictée', [
    'Dictez « papa », « moto », « vélo ». Il les écrit.']],
  ['m-cp-1', 'maths', 'CP', 'Les nombres', 'Additionner jusqu\'à 10', [
    'Demandez « 3 + 4 ». Il répond avec ou sans ses doigts.',
    'Demandez « 5 + 5 ».']],
  ['m-cp-2', 'maths', 'CP', 'Les nombres', 'Lire les nombres jusqu\'à 100', [
    'Écrivez 27, 54, 81. Il les lit.']],
  ['m-cp-3', 'maths', 'CP', 'Calcul', 'Compléments à 10', ['1 + 9', '2 + 8', '3 + 7', '4 + 6', '5 + 5', '6 + 4', '7 + 3', '8 + 2', '9 + 1']],
  ['m-cp-4', 'maths', 'CP', 'Calcul', 'Doubles jusqu\'à 10', ['1 + 1', '2 + 2', '3 + 3', '4 + 4', '5 + 5', '6 + 6', '7 + 7', '8 + 8', '9 + 9', '10 + 10']],
  ['m-ce1-1', 'maths', 'CE1', 'Multiplication', 'Table de 2', ['2 × 1', '2 × 2', '2 × 3', '2 × 4', '2 × 5', '2 × 6', '2 × 7', '2 × 8', '2 × 9', '2 × 10']],
  ['m-ce1-2', 'maths', 'CE1', 'Multiplication', 'Table de 5', ['5 × 1', '5 × 2', '5 × 3', '5 × 4', '5 × 5', '5 × 6', '5 × 7', '5 × 8', '5 × 9', '5 × 10']],
  ['m-ce2-1', 'maths', 'CE2', 'Multiplication', 'Table de 3', ['3 × 1', '3 × 2', '3 × 3', '3 × 4', '3 × 5', '3 × 6', '3 × 7', '3 × 8', '3 × 9', '3 × 10']]
];

export const OBJECTIFS = O.map(([id, matiere, niveau, theme, titre, exos]) => ({
  id, matiere, niveau, theme, titre, officiel: true,
  exos: exos.map((t, i) => ({ id: id + '-e' + (i + 1), t }))
}));

export function cycleDe(niveau) {
  return CYCLES.find((c) => c.niveaux.some(([n]) => n === niveau)) || CYCLES[0];
}
export function nomNiveau(niveau) {
  for (const c of CYCLES) for (const [n, l] of c.niveaux) if (n === niveau) return l;
  return niveau;
}
export function matieresDuNiveau(niveau) {
  const c = cycleDe(niveau).id;
  return Object.entries(MATIERES).filter(([, m]) => m.cycles.includes(c)).map(([id]) => id);
}
