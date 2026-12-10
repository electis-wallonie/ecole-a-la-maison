// Format d'échange des programmes (tour → « Programme ») : lecture tolérante des fichiers rendus par une IA,
// conversion en chapitres de l'app, et fabrication du dossier à donner à une IA (étape 2).
// Aucune IA dans l'app : ce fichier ne fait que lire, vérifier et écrire du texte.
import { FORMAT, PROGRAMMES } from './programmes-defaut.js?v=17';
import { cycleDe, nomNiveau } from './programme.js?v=17';

export const slug = (t) => String(t || 'x').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'x';

// Les IA ajoutent souvent du texte, des ``` ou des virgules en trop : on récupère le JSON quand même.
export function extraireJSON(texte) {
  let t = String(texte || '').replace(/^﻿/, '').replace(/```(?:json)?/gi, '').trim();
  const essais = [t];
  const a = t.search(/[[{]/); const b = Math.max(t.lastIndexOf('}'), t.lastIndexOf(']'));
  if (a >= 0 && b > a) essais.push(t.slice(a, b + 1));
  for (const e of essais.slice()) essais.push(e.replace(/,\s*([}\]])/g, '$1').replace(/[“”]/g, '"'));
  for (const e of essais) { try { return JSON.parse(e); } catch { /* essai suivant */ } }
  throw new Error('Le fichier ne contient pas de programme lisible (format JSON attendu).');
}

// Lit un ou plusieurs blocs { niveau, matiere, chapitres } ou { niveau, matieres: [...] }.
export function lireProgramme(texte, niveau, matieresConnues) {
  const erreurs = []; const avert = []; const blocs = [];
  let d; try { d = extraireJSON(texte); } catch (e) { return { blocs, erreurs: [e.message], avert }; }
  const liste = Array.isArray(d) ? d : [d];
  for (const x of liste) {
    if (!x || typeof x !== 'object') continue;
    if (x.niveau && niveau && String(x.niveau).toUpperCase() !== niveau.toUpperCase()) avert.push(`Le fichier indique le niveau ${x.niveau} : il sera importé dans ${niveau}.`);
    const mats = Array.isArray(x.matieres) ? x.matieres : x.chapitres ? [x] : [];
    if (!mats.length) erreurs.push('Aucune matière trouvée : il faut « matiere » + « chapitres », ou « matieres ».');
    for (const m of mats) {
      const id = String(m.matiere || m.id || '').trim(); const nom = String(m.nom_matiere || m.nom || '').trim();
      if (!id && !nom) { erreurs.push('Une matière n\'a ni identifiant ni nom.'); continue; }
      const connue = matieresConnues[id] ? id : Object.keys(matieresConnues).find((k) => matieresConnues[k].nom.toLowerCase() === (nom || id).toLowerCase());
      const chapitres = []; const vus = new Set();
      (Array.isArray(m.chapitres) ? m.chapitres : []).forEach((c, i) => {
        const titre = String(c && (c.titre || c.title) || '').trim();
        if (!titre) { erreurs.push(`${nom || id} : le chapitre n° ${i + 1} n'a pas de titre.`); return; }
        let cid = slug(c.id || titre); while (vus.has(cid)) cid += '-2'; vus.add(cid);
        const exos = (Array.isArray(c.exercices) ? c.exercices : Array.isArray(c.exos) ? c.exos : [])
          .map((e) => String(typeof e === 'string' ? e : e && (e.texte || e.t || e.consigne) || '').trim()).filter(Boolean);
        if (!exos.length) avert.push(`${nom || id} · « ${titre} » : aucun exercice.`);
        const longs = exos.filter((e) => e.length > 160).length; if (longs) avert.push(`${nom || id} · « ${titre} » : ${longs} exercice(s) très long(s).`);
        chapitres.push({ id: cid, titre, theme: String(c.theme || 'Général').trim(), periode: Math.min(5, Math.max(1, Number(c.periode) || 1)), description: String(c.description || '').trim(), exercices: exos });
      });
      if (!chapitres.length) { erreurs.push(`${nom || id} : aucun chapitre valable.`); continue; }
      blocs.push({ matiere: connue || slug(nom || id), nom: connue ? matieresConnues[connue].nom : (nom || id), nouvelle: !connue, chapitres });
    }
  }
  return { blocs, erreurs, avert };
}

// Chapitres de l'app : identifiants stables (même chapitre republié = même identifiant, la progression est gardée)
export function objectifsDepuis(niveau, matiere, chapitres) {
  return chapitres.slice().sort((a, b) => (a.periode || 1) - (b.periode || 1)).map((c) => {
    const id = `p-${niveau.toLowerCase()}-${matiere}-${c.id}`;
    return { id, matiere, niveau, theme: c.theme || 'Général', titre: c.titre, description: c.description || '', periode: c.periode || 1, officiel: true, origine: 'programme',
      exos: c.exercices.map((t, i) => ({ id: id + '-e' + (i + 1), t })) };
  });
}

// ---------- Étape 1 : trouver les matières dans le programme officiel (sans IA) ----------
// On repère les titres de matières (liste des intitulés officiels, de la maternelle au collège, plus les matières de l'app),
// puis chaque ligne du texte est rangée sous le dernier titre rencontré. Le parent de la tour vérifie et corrige la liste.
const norm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
const INTITULES = [
  ['mobiliser le langage dans toutes ses dimensions', 'langage'], ['agir s exprimer comprendre a travers l activite physique', 'physique'],
  ['agir s exprimer comprendre a travers les activites artistiques', 'arts'], ['acquerir les premiers outils mathematiques', 'maths'],
  ['construire les premiers outils pour structurer sa pensee', 'maths'], ['explorer le monde', 'monde'],
  ['francais', 'francais'], ['mathematiques', 'maths'], ['langues vivantes etrangeres ou regionales', 'lv'], ['langues vivantes', 'lv'],
  ['questionner le monde', 'qlm'], ['sciences et technologie', 'sciences'], ['histoire et geographie', 'histgeo'], ['histoire geographie', 'histgeo'],
  ['sciences de la vie et de la terre', 'svt'], ['physique chimie', 'physchimie'], ['technologie', 'techno'],
  ['arts plastiques', 'artsplast'], ['education musicale', 'musique'], ['histoire des arts', 'histoire-des-arts'],
  ['education physique et sportive', 'eps'], ['enseignement moral et civique', 'emc'], ['enseignements artistiques', null]
];
export function detecterMatieres(texte, catalogue) {
  const dico = INTITULES.slice();
  for (const [id, m] of Object.entries(catalogue)) for (const n of [m.nom, m.long]) if (n && !dico.some(([k]) => k === norm(n))) dico.push([norm(n), id]);
  dico.sort((a, b) => b[0].length - a[0].length); // le plus long d'abord (« langues vivantes étrangères… » avant « langues vivantes »)
  const titre = (ligne) => {
    const n = norm(ligne).replace(/^(\d+\s*)+/, '').replace(/^(volet\s*\d+\s*)/, '').replace(/\s*cycle\s*\d.*$/, '').trim();
    if (!n || n.length > 70) return undefined;
    const hit = dico.find(([k]) => n === k || (n.startsWith(k) && n.length <= k.length + 12));
    return hit ? hit : undefined;
  };
  const trouvees = new Map(); let courante = null;
  for (const ligne of String(texte).split('\n')) {
    const t = titre(ligne);
    if (t) { courante = t[1]; if (courante && !trouvees.has(courante)) trouvees.set(courante, { id: courante, nom: catalogue[courante] ? catalogue[courante].nom : ligne.trim().replace(/^\d+[.)\s]*/, ''), lignes: [] }); continue; }
    if (courante && trouvees.has(courante)) trouvees.get(courante).lignes.push(ligne);
  }
  return [...trouvees.values()].map((m) => ({ id: m.id, nom: m.nom, connue: !!catalogue[m.id], texte: m.lignes.join('\n').trim() }));
}

// ---------- Étape 2 : le dossier à donner à une IA ----------
const EXEMPLE = () => {
  const m = PROGRAMMES.CP.matieres.find((x) => x.matiere === 'maths');
  return JSON.stringify({ format: FORMAT, version: 1, niveau: 'CP', matiere: 'maths', chapitres: m.chapitres.slice(2, 4) }, null, 2);
};
export function consigne({ niveau, matiere, nomMatiere, description, existants, source, partiel }) {
  const c = cycleDe(niveau);
  return `# Mission : écrire le programme de ${nomMatiere} pour le niveau ${nomNiveau(niveau)} (${c.nom})

Tu es un professeur des écoles expérimenté. Tu écris pour des PARENTS qui font l'école à la maison, pas pour des enseignants.
Ton travail sera importé tel quel dans une application : respecte le format À LA LETTRE.

## Ce que tu dois produire
Le programme complet de ${nomMatiere} pour une année de ${nomNiveau(niveau)}, découpé en chapitres, chacun avec une description et des exercices.

## Règles sur le contenu
1. Couvre TOUT le programme officiel ci-dessous pour ce niveau : chaque attendu de fin d'année donne au moins un chapitre. N'invente rien hors programme.
2. ${partiel ? `Le texte officiel ci-dessous est la partie « ${nomMatiere} », découpée automatiquement : s'il contient des morceaux d'une autre matière, ignore-les. ` : ''}Le programme officiel est écrit par CYCLE (${c.nom} : ${c.niveaux.map((n) => n[1]).join(', ')}). Garde seulement ce qui relève de ${nomNiveau(niveau)}, et répartis-le sur l'année (« periode » 1 à 5 : 1 = septembre-octobre, 5 = mai-juin).
3. Un chapitre = UNE compétence qu'on travaille en 1 à 3 semaines. En général 6 à 14 chapitres pour la matière.
4. « description » : 2 à 4 phrases simples pour le parent : l'objectif, comment s'y prendre à la maison, le matériel, l'erreur fréquente. Tu peux aller à la ligne avec \\n.
${c.id === 'c1' ? `5. MATERNELLE : l'enfant ne sait pas encore lire. Les « exercices » sont de petites ACTIVITÉS que le parent propose et observe (jeu, manipulation, comptine, geste, dessin), décrites pour le parent (« Il range 5 objets du plus petit au plus grand. »). 4 à 8 par chapitre.
6. « exercices », règles communes :` : '5. « exercices » :'} 5 à 12 par chapitre, du plus facile au plus difficile. Chaque exercice est UNE phrase courte (moins de 120 caractères) que le parent lit ou montre :
   - faisable à l'oral, sur une ardoise ou une feuille, avec des objets de la maison ;
   - sans image, sans lien, sans fiche à imprimer ;
   - soit un calcul court (« 7 + 3 »), soit une consigne (« Dictez « moto » : il l'écrit. »).
6. Écris avec tes propres mots : ne recopie pas les textes officiels.
7. Français correct, vocabulaire adapté à un enfant de ${nomNiveau(niveau)}.

## Format de sortie (OBLIGATOIRE)
Réponds UNIQUEMENT avec un objet JSON valide, sans aucun texte avant ou après, sans commentaire :
{
  "format": "${FORMAT}",
  "version": 1,
  "niveau": "${niveau}",
  "matiere": "${matiere}",
  "nom_matiere": "${nomMatiere}",
  "chapitres": [
    { "id": "identifiant-court-sans-espace", "theme": "Thème", "periode": 1, "titre": "Titre du chapitre", "description": "…", "exercices": ["…", "…"] }
  ]
}
- "niveau" vaut exactement "${niveau}" et "matiere" vaut exactement "${matiere}".
- "id" : unique, en minuscules avec des tirets (ex. "complements-10").

## Exemple (extrait d'un autre programme, pour le format seulement)
${EXEMPLE()}

## Vérifie avant de répondre
- Tous les attendus du programme de ${nomNiveau(niveau)} sont couverts.
- Chaque chapitre a un titre, une description et au moins 5 exercices.
- Aucun exercice ne dépasse 120 caractères.
- La réponse est un JSON valide et RIEN d'autre.

## Si c'est trop long pour un seul message
Arrête-toi à la fin d'un chapitre et ferme correctement le JSON (] puis }). Quand j'écrirai « continue », renvoie un NOUVEAU JSON complet, avec le même en-tête (format, version, niveau, matiere), qui contient seulement les chapitres suivants. Ne répète pas les chapitres déjà donnés.

## La matière dans l'application
${description || ''}
${existants && existants.length ? `Chapitres déjà présents (à reprendre, compléter ou améliorer) :\n${existants.map((o) => `- ${o.titre}${o.exos.length ? ` (${o.exos.length} exercices)` : ''}`).join('\n')}` : 'Aucun chapitre pour l\'instant.'}

## Programme officiel (Éducation nationale, ${c.nom})${partiel ? ` : partie « ${nomMatiere} »` : ''}
${source ? source : `(Aucun document chargé à l'étape 1. Appuie-toi sur le programme officiel en vigueur du ${c.nom} publié sur eduscol.education.fr, pour la matière ${nomMatiere}.)`}
`;
}
export function lisezMoi(niveau, fichiers) {
  return `DOSSIER PROGRAMME — ${nomNiveau(niveau)}

Ce dossier contient une consigne par matière. L'application n'a pas d'IA : vous utilisez l'IA de votre choix (ChatGPT, Claude, Gemini…).

1. Ouvrez une nouvelle conversation avec l'IA.
2. Copiez-collez TOUT le contenu d'un fichier « consigne » (ou joignez le fichier).
3. L'IA répond avec un texte qui commence par { : enregistrez-le dans un fichier .json (ou copiez-le).
   Si la réponse est trop longue, l'IA s'arrête proprement : écrivez « continue ». Elle renvoie un nouveau
   texte qui commence aussi par { : enregistrez-le dans un DEUXIÈME fichier (ne collez pas les deux ensemble).
4. Recommencez pour chaque matière.
5. Dans la tour : Programme → ${nomNiveau(niveau)} → Étape 3 → déposez les fichiers (plusieurs à la fois si vous voulez).
   La tour assemble les morceaux d'une même matière, vérifie tout et vous montre le résultat.
   Vous décochez ce qui ne vous plaît pas, puis vous publiez.

Fichiers :
${fichiers.map((f) => '- ' + f).join('\n')}
`;
}

// ---------- un petit .zip sans compression (aucune bibliothèque) ----------
const TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = TABLE[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
export function zip(fichiers) {
  const enc = new TextEncoder(); const parts = []; const central = []; let off = 0;
  for (const { nom, texte } of fichiers) {
    const n = enc.encode(nom); const d = enc.encode(texte); const crc = crc32(d);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true);
    h.setUint32(14, crc, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
    parts.push(new Uint8Array(h.buffer), n, d);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
    c.setUint32(16, crc, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, n.length, true); c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), n); off += 30 + n.length + d.length;
  }
  const taille = central.reduce((s, x) => s + x.length, 0);
  const fin = new DataView(new ArrayBuffer(22)); fin.setUint32(0, 0x06054b50, true); fin.setUint16(8, fichiers.length, true); fin.setUint16(10, fichiers.length, true);
  fin.setUint32(12, taille, true); fin.setUint32(16, off, true);
  return new Blob([...parts, ...central, new Uint8Array(fin.buffer)], { type: 'application/zip' });
}
