// Couche de données de la DÉMO : tout est gardé dans le navigateur (localStorage).
// En production, ces mêmes fonctions parleront au serveur (tour) et au Google Drive de chaque famille.
// Seul ce fichier lit et écrit les données.
import { OBJECTIFS, MATIERES, CYCLES, cycleDe } from './programme.js?v=16';
import { PROGRAMMES } from './programmes-defaut.js?v=16';
import { objectifsDepuis } from './echange.js?v=16';

const CLE = 'eam-demo-v6';
const CLE_SESSION = 'eam-session-v1';
const CLE_TOUR = 'eam-tour-v1';
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// ---------- dates ----------
export const jour = (d = new Date()) => new Date(d).toISOString().slice(0, 10);
export const ajouterJours = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return jour(d); };
export const ajouterMois = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setMonth(d.getMonth() + n); d.setDate(d.getDate() - 1); return jour(d); };
export const ecart = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MOIS_C = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
export function dateLongue(iso) { if (!iso) return '—'; const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return (d === 1 ? '1er' : d) + ' ' + MOIS[m - 1] + ' ' + y; }
export function dateCourte(iso) { if (!iso) return '—'; const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return d + ' ' + MOIS_C[m - 1] + ' ' + y; }

// ---------- année de parrainage ----------
export function anneeScolaire(iso = jour()) {
  const [y, m] = iso.split('-').map(Number);
  const debut = m >= 9 ? y : y - 1;
  return { debut: debut + '-09-01', fin: (debut + 1) + '-08-31', nom: debut + '-' + (debut + 1) };
}
export function periode(reglages, iso = jour()) {
  if (reglages.decoupage === 'civile') { const y = iso.slice(0, 4); return { debut: y + '-01-01', fin: y + '-12-31', nom: y }; }
  if (reglages.decoupage === 'glissante') return { debut: ajouterJours(iso, -364), fin: iso, nom: '12 derniers mois' };
  return anneeScolaire(iso);
}

// ---------- état ----------
let etat = null;
function lire() {
  if (etat) return etat;
  try { etat = JSON.parse(localStorage.getItem(CLE) || 'null'); } catch { etat = null; }
  if (!etat || etat.v !== 6) { etat = graine(); ecrire(); }
  if (!etat.catalogue.programmes) { installerDefauts(etat.catalogue); ecrire(); } // programmes livrés par défaut
  if (!etat.reglages.annee) { etat.reglages.annee = anneeScolaire().nom; ecrire(); }
  for (const f of etat.familles) for (const e of f.enfants) if (!e.annee) { e.annee = etat.reglages.annee; e.archives = e.archives || []; ecrire(); }
  return etat;
}
function ecrire() { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch {} }
// Sauvegarde dans un fichier (démo) : pour garder ou transmettre tout ce qui a été rempli
export function exporter() { return JSON.stringify({ app: 'ecole-a-la-maison', le: new Date().toISOString(), etat: lire() }, null, 1); }
export function restaurer(texte) {
  const d = JSON.parse(texte); const e = d && d.etat;
  if (!e || e.v !== 6 || !Array.isArray(e.familles)) throw new Error('Ce fichier n\'est pas une sauvegarde de l\'app.');
  etat = e; ecrire();
}
export function toutEffacer() {
  try { localStorage.removeItem(CLE); localStorage.removeItem(CLE_SESSION); localStorage.removeItem(CLE_TOUR); } catch {}
  etat = null; lire();
}
export const donnees = () => lire();
export function recharger() { etat = null; }
export const reglages = () => lire().reglages;
export function majReglages(r) { Object.assign(lire().reglages, r); ecrire(); }

// ---------- graine de démo ----------
function code(prefixe) { let s = prefixe; for (let b = 0; b < 3; b++) { s += '-'; for (let i = 0; i < 4; i++) s += ALPHA[Math.floor(Math.random() * ALPHA.length)]; } return s; }
function graine() {
  // Le catalogue (matières + objectifs) part du contenu livré, puis se modifie dans la tour.
  const catalogue = {
    matieres: Object.fromEntries(Object.entries(MATIERES).map(([id, m]) => [id, { ...m, cycles: [...m.cycles], officiel: true }])),
    objectifs: OBJECTIFS.map((o) => ({ ...o, exos: o.exos.map((x) => ({ ...x })) }))
  };
  installerDefauts(catalogue);
  const a = anneeScolaire();
  const t = jour();
  const r = { nomApp: 'École à la maison', prix: '29 €', prixDetail: 'par an, pour toute la famille', whatsapp: '33600000000',
    seuil: 2, recompenseMois: 12, maxParPeriode: 1, decoupage: 'scolaire', validationManuelle: true, affiliationActive: true,
    prefixe: 'EAM', dureeDefaut: 'scolaire', grace: 0, enfantsMax: 0, annee: a.nom };
  const fam = (id, prenom, nom, parrain, enfants, cree) => ({ id, prenom, nom, tel: '06 12 34 56 7' + id.length, gmail: 'famille.' + nom.toLowerCase() + '.ecole@gmail.com',
    mdp: 'demo', pin: '1234', parrain, creeLe: cree, premiereActivation: null, drive: true, installe: true, enfants, spectateurs: [], matieresPerso: [],
    preferences: { epreuve: 'hasard', heure: '18:00', jours: [1, 2, 3, 4, 5], epreuveMatieres: [], enfantEtoiles: true, enfantLecture: true, enfantChoixLibre: true } });
  const parNiveau = (n) => Object.keys(catalogue.matieres).filter((id) => catalogue.matieres[id].cycles.includes(cycleDe(n).id));
  const enf = (id, prenom, niveau) => ({ id, prenom, niveau, programme: 'officiel', matieres: parNiveau(niveau), annee: a.nom, archives: [] });
  const familles = [
    fam('karim', 'Karim', 'Benali', '', [enf('adam', 'Adam', 'PS'), enf('lina', 'Lina', 'CP')], ajouterJours(t, -120)),
    fam('sarah', 'Sarah', 'Haddad', 'karim', [enf('yanis', 'Yanis', 'GS')], ajouterJours(t, -90)),
    fam('nadia', 'Nadia', 'Ferhat', 'sarah', [enf('ines', 'Inès', 'MS')], ajouterJours(t, -40)),
    fam('mehdi', 'Mehdi', 'Saadi', 'sarah', [enf('yasmine', 'Yasmine', 'CP')], ajouterJours(t, -20)),
    fam('omar', 'Omar', 'Kaci', '', [enf('rayan', 'Rayan', 'MS')], ajouterJours(t, -80))
  ];
  familles.find((f) => f.id === 'omar').drive = false;
  familles.find((f) => f.id === 'karim').spectateurs = [{ nom: 'Mamie', code: 'mamie-k7p2' }];
  const cles = [];
  const cle = (famille, du, au, prix, active, origine = 'achat') => {
    const k = { code: code(r.prefixe), du, au, prix, note: '', famille, origine, creeLe: ajouterJours(du, -1), utiliseeLe: active, revoquee: false };
    cles.push(k); return k;
  };
  cle('karim', a.debut, a.fin, '29 €', ajouterJours(t, -100));
  cle('sarah', a.debut, a.fin, '29 €', ajouterJours(t, -85));
  cle('nadia', ajouterJours(t, -35), a.fin, '29 €', ajouterJours(t, -35));
  cle('mehdi', ajouterJours(t, -15), a.fin, '29 €', ajouterJours(t, -15));
  cle('omar', ajouterJours(t, -75), ajouterJours(t, 12), '10 €', ajouterJours(t, -75));
  cle('', a.debut, a.fin, '29 €', null);
  for (const f of familles) { const k = cles.find((c) => c.famille === f.id && c.utiliseeLe); if (k) f.premiereActivation = k.utiliseeLe; }
  // suivi de démo pour Adam
  const suivis = {};
  for (const f of familles) for (const e of f.enfants) suivis[e.id] = suiviVide();
  const adam = suivis.adam;
  adam.axe = 'Bien articuler les sons proches (t/k, f/s).';
  adam.remarques = 'Plus concentré le soir que le matin.';
  for (const ex of OBJECTIFS.find((o) => o.id === 'l-ps-1').exos) adam.exos[ex.id] = { etat: 'ok', le: ajouterJours(t, -7) };
  for (const ex of OBJECTIFS.find((o) => o.id === 'p-ps-1').exos) adam.exos[ex.id] = { etat: 'ok', le: ajouterJours(t, -5) };
  adam.exos['l-ps-3-e1'] = { etat: 'ok', le: ajouterJours(t, -3) };
  adam.exos['l-ps-4-e1'] = { etat: 'non', le: ajouterJours(t, -2) };
  adam.etoiles = 9;
  // Lina (CP) : compléments à 10 commencés, comme des sourates en cours
  const lina = suivis.lina; const c10 = catalogue.objectifs.find((o) => o.niveau === 'CP' && o.titre === 'Compléments à 10').exos;
  c10.slice(0, 4).forEach((x) => { lina.exos[x.id] = { etat: 'ok', debut: ajouterJours(t, -12), le: ajouterJours(t, -6), fin: ajouterJours(t, -6) }; });
  lina.exos[c10[4].id] = { etat: 'c', debut: ajouterJours(t, -3), le: ajouterJours(t, -3) };
  adam.seances = [
    { le: ajouterJours(t, -1), matieres: { langage: 'oui', maths: 'oui', physique: 'non', arts: 'non', temps: 'non', monde: 'non' }, duree: 20, note: 'Très concentré.' },
    { le: ajouterJours(t, -3), matieres: { langage: 'oui', maths: 'non', physique: 'oui', arts: 'non', temps: 'non', monde: 'non' }, duree: 15, note: '' }
  ];
  adam.sessions = [
    { le: ajouterJours(t, -2), objectif: 'l-ps-4', ok: 0, non: 1 },
    { le: ajouterJours(t, -3), objectif: 'l-ps-3', ok: 1, non: 0 },
    { le: ajouterJours(t, -5), objectif: 'p-ps-1', ok: 1, non: 0 },
    { le: ajouterJours(t, -7), objectif: 'l-ps-1', ok: 3, non: 0 }
  ];
  return { v: 6, reglages: r, catalogue, familles, cles, reclamations: [], suivis };
}
function suiviVide() { return { axe: '', remarques: '', exos: {}, aVerifier: [], sessions: [], seances: [], etoiles: 0, masques: [], perso: [], choix: null }; }

// ---------- catalogue : matières et objectifs (modifiables dans la tour) ----------
const cat = () => lire().catalogue;
const idDe = (txt) => (txt || 'x').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'x';
export const matieresCatalogue = () => cat().matieres;
export function matiere(id, f) {
  const m = cat().matieres[id];
  if (m) { const o = f && f.surcharges && f.surcharges[id]; return o ? { ...m, ...o, long: o.nom || m.long, nom: o.nom || m.nom } : m; }
  const p = f && (f.matieresPerso || []).find((x) => x.id === id);
  if (p) return { nom: p.nom, long: p.nom, couleur: p.couleur, cycles: [], perso: true };
  return { nom: id, long: id, couleur: '#8A94AD', cycles: [] };
}
export function matieresDuNiveau(niveau) { const c = cycleDe(niveau).id; return Object.keys(cat().matieres).filter((id) => cat().matieres[id].cycles.includes(c)); }
export function matieresPossibles(enfant, f) { return matieresDuNiveau(enfant.niveau).concat((f?.matieresPerso || []).map((m) => m.id)); }
export function ajouterMatiere({ nom, couleur, cycles }) {
  let id = idDe(nom); while (cat().matieres[id]) id += '-2';
  cat().matieres[id] = { nom, long: nom, couleur: couleur || '#2F5BEA', cycles: cycles || [], officiel: false }; ecrire(); return id;
}
export function majMatiere(id, ch) { Object.assign(cat().matieres[id], ch); if (ch.nom) cat().matieres[id].long = ch.nom; ecrire(); }
export function supprimerMatiere(id) {
  delete cat().matieres[id]; cat().objectifs = cat().objectifs.filter((o) => o.matiere !== id);
  for (const f of lire().familles) for (const e of f.enfants) e.matieres = e.matieres.filter((m) => m !== id);
  ecrire();
}
export const objectifsCatalogue = () => cat().objectifs;

// ---------- Programmes par niveau (tour → Programme) ----------
// Un programme publié remplace, pour son niveau et ses matières, les chapitres officiels du catalogue.
// Les identifiants sont stables : republier garde la progression des familles ; leurs copies perso ne sont jamais touchées.
function remplacer(catalogue, niveau, bloc) {
  const c = cycleDe(niveau).id;
  if (!catalogue.matieres[bloc.matiere]) catalogue.matieres[bloc.matiere] = { nom: bloc.nom, long: bloc.nom, couleur: '#2F5BEA', cycles: [c], officiel: false };
  else if (!catalogue.matieres[bloc.matiere].cycles.includes(c)) catalogue.matieres[bloc.matiere].cycles.push(c);
  catalogue.objectifs = catalogue.objectifs.filter((o) => !(o.niveau === niveau && o.matiere === bloc.matiere)).concat(objectifsDepuis(niveau, bloc.matiere, bloc.chapitres));
}
function installerDefauts(catalogue) {
  catalogue.programmes = catalogue.programmes || {}; catalogue.sources = catalogue.sources || {};
  for (const [niveau, p] of Object.entries(PROGRAMMES)) {
    for (const m of p.matieres) remplacer(catalogue, niveau, { matiere: m.matiere, nom: m.matiere, chapitres: m.chapitres });
    catalogue.programmes[niveau] = { publie: { le: jour(), par: 'livré avec l\'app', matieres: Object.fromEntries(p.matieres.map((m) => [m.matiere, { chap: m.chapitres.length, ex: m.chapitres.reduce((s, c) => s + c.exercices.length, 0) }])) } };
  }
}
export const programmeNiveau = (niveau) => cat().programmes[niveau] || {};
export function etatNiveau(niveau) {
  const os = cat().objectifs.filter((o) => o.niveau === niveau);
  const mats = matieresDuNiveau(niveau).map((m) => { const ch = os.filter((o) => o.matiere === m); return { m, chap: ch.length, ex: ch.reduce((s, o) => s + o.exos.length, 0) }; });
  return { mats, chap: os.length, ex: os.reduce((s, o) => s + o.exos.length, 0), publie: programmeNiveau(niveau).publie || null };
}
export function publierProgramme(niveau, blocs) {
  const s = lire(); const c = cat();
  for (const b of blocs) {
    const avant = matieresDuNiveau(niveau).includes(b.matiere);
    remplacer(c, niveau, b);
    if (!avant) for (const f of s.familles) for (const e of f.enfants) if (e.niveau === niveau && e.programme !== 'perso' && !e.matieres.includes(b.matiere)) e.matieres.push(b.matiere);
  }
  const p = c.programmes[niveau] = c.programmes[niveau] || {};
  p.publie = { le: jour(), par: 'import', matieres: { ...(p.publie && p.publie.matieres), ...Object.fromEntries(blocs.map((b) => [b.matiere, { chap: b.chapitres.length, ex: b.chapitres.reduce((t, x) => t + x.exercices.length, 0) }])) } };
  ecrire();
}
// Étape 1 : le programme officiel chargé (un document par cycle, partagé par ses niveaux)
export const sourceCycle = (cid) => cat().sources[cid] || null;
const sansTexte = (ms) => (ms || []).map(({ id, nom, connue }) => ({ id, nom, connue })); // le texte de chaque matière est recalculé depuis le document
export function majSourceCycle(cid, src) { if (src) cat().sources[cid] = { ...src, matieres: sansTexte(src.matieres), le: jour() }; else delete cat().sources[cid]; ecrire(); }
export function majMatieresSource(cid, matieres) { const s = cat().sources[cid]; if (s) { s.matieres = sansTexte(matieres); ecrire(); } }

// ---------- Année scolaire : pas de remise à zéro, chaque enfant passe à l'année suivante ----------
export const anneeEnCours = () => lire().reglages.annee || anneeScolaire().nom;
export const anneeSuivante = (a) => { const d = Number(String(a).slice(0, 4)) + 1; return d + '-' + (d + 1); };
const ORDRE = CYCLES.flatMap((c) => c.niveaux.map((n) => n[0]));
export const niveauSuivant = (n) => ORDRE[ORDRE.indexOf(n) + 1] || null;
export function passerAnnee(fid, eid, monter) {
  const f = famille(fid); const e = f.enfants.find((x) => x.id === eid); const sv = suivi(eid);
  const os = objectifsDe(e); const valides = os.filter((o) => statut(e, o) === 'valide').length;
  e.archives = (e.archives || []).concat({ annee: e.annee || anneeEnCours(), niveau: e.niveau, chapitres: os.length, valides,
    exos: Object.values(sv.exos).filter((x) => x.etat === 'ok').length, seances: (sv.seances || []).length });
  const suivant = monter && niveauSuivant(e.niveau);
  if (suivant) {
    const perso = e.matieres.filter((m) => (f.matieresPerso || []).some((p) => p.id === m));
    e.niveau = suivant; e.matieres = matieresDuNiveau(suivant).concat(perso.filter((m) => !matieresDuNiveau(suivant).includes(m)));
  }
  e.annee = anneeEnCours(); ecrire(); return e;
}
const exosDe = (id, lignes, anciens = []) => lignes.map((t, i) => (anciens[i] && anciens[i].t === t ? anciens[i] : { id: id + '-e' + (i + 1) + '-' + Math.random().toString(36).slice(2, 5), t }));
export function ajouterObjectifCatalogue({ matiere: m, niveau, theme, titre, exos }) {
  const id = 'c-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  cat().objectifs.push({ id, matiere: m, niveau, theme: theme || 'Général', titre, officiel: true, exos: exosDe(id, exos) }); ecrire(); return id;
}
export function majObjectifCatalogue(id, { matiere: m, niveau, theme, titre, exos }) {
  const o = cat().objectifs.find((x) => x.id === id); if (!o) return;
  Object.assign(o, { matiere: m || o.matiere, niveau: niveau || o.niveau, theme: theme || o.theme, titre: titre || o.titre });
  if (exos) o.exos = exosDe(id, exos, o.exos); ecrire();
}
export function supprimerObjectifCatalogue(id) { cat().objectifs = cat().objectifs.filter((o) => o.id !== id); ecrire(); }

// ---------- familles ----------
export const familles = () => lire().familles;
export const famille = (id) => lire().familles.find((f) => f.id === id) || null;
export function identifiantLibre(id) { return !!id && /^[a-z0-9-]{2,30}$/.test(id) && !famille(id); }
export function inscrire(d) {
  const s = lire();
  if (!identifiantLibre(d.id)) throw new Error('Cet identifiant est déjà pris ou contient des caractères non permis (lettres minuscules, chiffres, tirets).');
  const parrain = d.parrain && famille(d.parrain) && d.parrain !== d.id && s.reglages.affiliationActive ? d.parrain : '';
  // Inscription : le parent seulement. Le code parent et les enfants se règlent à la première installation.
  const f = { id: d.id, prenom: d.prenom, nom: d.nom, tel: d.tel, gmail: d.gmail, mdp: d.mdp, pin: '', parrain, creeLe: jour(),
    premiereActivation: null, drive: false, installe: false, enfants: [], spectateurs: [], matieresPerso: [], preferences: { epreuve: 'hasard', heure: '18:00', jours: [1, 2, 3, 4, 5], epreuveMatieres: [], enfantEtoiles: true, enfantLecture: true, enfantChoixLibre: true } };
  s.familles.push(f); ecrire();
  return f;
}
export function connecter(id, mdp) { const f = famille((id || '').trim().toLowerCase()); return f && f.mdp === mdp ? f : null; }
export function majFamille(id, champs) { const f = famille(id); if (f) { Object.assign(f, champs); ecrire(); } return f; }
export function ajouterMatierePerso(fid, { nom, couleur }) {
  const f = famille(fid); f.matieresPerso = f.matieresPerso || [];
  const id = 'mp-' + idDe(nom) + '-' + Math.random().toString(36).slice(2, 5);
  f.matieresPerso.push({ id, nom, couleur: couleur || '#0EA5E9' }); ecrire(); return id;
}
export function renommerMatiere(fid, id, { nom, couleur }) {
  const f = famille(fid);
  const p = (f.matieresPerso || []).find((x) => x.id === id);
  if (p) { if (nom) p.nom = nom; if (couleur) p.couleur = couleur; }
  else { f.surcharges = f.surcharges || {}; f.surcharges[id] = { ...(f.surcharges[id] || {}), ...(nom ? { nom } : {}), ...(couleur ? { couleur } : {}) }; }
  ecrire();
}
export function majMatierePerso(fid, id, ch) { const m = (famille(fid).matieresPerso || []).find((x) => x.id === id); if (m) { Object.assign(m, ch); ecrire(); } }
export function supprimerMatierePerso(fid, id) {
  const f = famille(fid); f.matieresPerso = (f.matieresPerso || []).filter((m) => m.id !== id);
  for (const e of f.enfants) { e.matieres = e.matieres.filter((m) => m !== id); const sv = suivi(e.id); sv.perso = sv.perso.filter((o) => o.matiere !== id); }
  ecrire();
}
export function ajouterEnfant(fid, prenom, niveau, programme = 'officiel') {
  const f = famille(fid); const e = { id: 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), prenom, niveau, programme, matieres: programme === 'perso' ? [] : matieresDuNiveau(niveau), annee: anneeEnCours(), archives: [] };
  f.enfants.push(e); lire().suivis[e.id] = suiviVide(); ecrire(); return e;
}
export function retirerEnfant(fid, eid) { const f = famille(fid); f.enfants = f.enfants.filter((e) => e.id !== eid); delete lire().suivis[eid]; ecrire(); }
export function majEnfant(fid, eid, champs) { const e = famille(fid).enfants.find((x) => x.id === eid); Object.assign(e, champs); ecrire(); return e; }
export function ajouterSpectateur(fid, nom) {
  const f = famille(fid); const c = (nom || 'invite').toLowerCase().normalize('NFD').replace(/[^a-z]/g, '').slice(0, 8) + '-' + Math.random().toString(36).slice(2, 6);
  f.spectateurs.push({ nom, code: c }); ecrire(); return c;
}
export function retirerSpectateur(fid, c) { const f = famille(fid); f.spectateurs = f.spectateurs.filter((s) => s.code !== c); ecrire(); }
export function familleDuSpectateur(c) { return lire().familles.find((f) => f.spectateurs.some((s) => s.code === c)) || null; }

// ---------- clés ----------
export const cles = () => lire().cles;
export const clesDe = (fid) => lire().cles.filter((k) => k.famille === fid);
export function genererCles({ du, au, prix, nombre = 1, famille: fid = '', note = '' }) {
  const s = lire(); const out = [];
  for (let i = 0; i < Math.max(1, Math.min(50, Number(nombre) || 1)); i++) {
    const k = { code: code(s.reglages.prefixe || 'EAM'), du, au, prix: prix || '', note, famille: fid, origine: 'achat', creeLe: jour(), utiliseeLe: null, revoquee: false };
    s.cles.unshift(k); out.push(k);
  }
  ecrire(); return out;
}
export function revoquer(c) { const k = lire().cles.find((x) => x.code === c); if (k) { k.revoquee = true; ecrire(); } }
export function etatCle(k, t = jour()) {
  if (k.revoquee) return 'revoquee';
  if (!k.utiliseeLe) return 'libre';
  if (t > k.au) return 'expiree';
  if (t < k.du) return 'a-venir';
  return 'en-cours';
}
export function acces(fid, t = jour()) {
  const r = reglages();
  const ks = clesDe(fid).filter((k) => k.utiliseeLe && !k.revoquee);
  if (!ks.length) return { actif: false, jamais: true, jusqu: null, jours: 0 };
  const debut = ks.map((k) => k.du).sort()[0];
  const fin = ks.map((k) => k.au).sort().slice(-1)[0];
  const finGrace = ajouterJours(fin, Number(r.grace) || 0);
  const actif = t >= debut && t <= finGrace;
  const total = Math.max(1, ecart(debut, fin));
  return { actif, jamais: false, debut, jusqu: fin, jours: Math.max(0, ecart(t, fin)), part: Math.max(0, Math.min(1, ecart(t, fin) / total)), bientot: actif && ecart(t, fin) <= 15 };
}
export function activerCle(fid, saisie) {
  const s = lire(); const c = (saisie || '').trim().toUpperCase().replace(/\s+/g, '');
  const k = s.cles.find((x) => x.code === c);
  if (!k) throw new Error('Cette clé n\'existe pas. Vérifiez chaque caractère.');
  if (k.revoquee) throw new Error('Cette clé a été annulée.');
  if (k.utiliseeLe) throw new Error('Cette clé a déjà été utilisée.');
  if (k.famille && k.famille !== fid) throw new Error('Cette clé est réservée à une autre famille.');
  k.famille = fid; k.utiliseeLe = jour();
  const f = famille(fid);
  // C'est la première clé achetée activée qui fait compter le filleul pour son parrain.
  if (!f.premiereActivation && k.origine === 'achat') f.premiereActivation = jour();
  ecrire(); return k;
}

// ---------- parrainage ----------
export function filleuls(pid) {
  const r = reglages(); const p = periode(r);
  const utilises = new Set(lire().reclamations.filter((x) => x.parrain === pid && x.etat !== 'refusee').flatMap((x) => x.filleuls));
  return lire().familles.filter((f) => f.parrain === pid).map((f) => ({
    id: f.id, nom: f.prenom + ' ' + f.nom, prenom: f.prenom,
    etat: !f.premiereActivation ? 'attente' : (f.premiereActivation >= p.debut && f.premiereActivation <= p.fin ? 'valide' : 'ancien'),
    le: f.premiereActivation, utilise: utilises.has(f.id)
  }));
}
export function parrainage(pid) {
  const r = reglages(); const p = periode(r);
  const fs = filleuls(pid);
  const valides = fs.filter((f) => f.etat === 'valide');
  const disponibles = valides.filter((f) => !f.utilise);
  const recl = lire().reclamations.filter((x) => x.parrain === pid && x.periode === p.nom && x.etat !== 'refusee');
  const max = Number(r.maxParPeriode) || 0;
  const plafond = max > 0 && recl.length >= max;
  const enCours = recl.find((x) => x.etat === 'demandee');
  return { seuil: Number(r.seuil) || 1, recompenseMois: Number(r.recompenseMois) || 12, periode: p, filleuls: fs, valides, disponibles,
    attente: fs.filter((f) => f.etat === 'attente'), peutReclamer: r.affiliationActive && !plafond && !enCours && disponibles.length >= (Number(r.seuil) || 1),
    enCours, plafond, reclamations: lire().reclamations.filter((x) => x.parrain === pid) };
}
export function reclamer(pid) {
  const s = lire(); const pr = parrainage(pid);
  if (!pr.peutReclamer) throw new Error('Pas encore assez de nouveaux filleuls validés.');
  const x = { id: 'r' + Date.now().toString(36), parrain: pid, periode: pr.periode.nom, filleuls: pr.disponibles.slice(0, pr.seuil).map((f) => f.id), etat: 'demandee', le: jour(), cle: '' };
  s.reclamations.unshift(x); ecrire();
  if (!s.reglages.validationManuelle) accorder(x.id);
  return x;
}
export function accorder(rid) {
  const s = lire(); const x = s.reclamations.find((y) => y.id === rid); if (!x || x.etat !== 'demandee') return;
  const a = acces(x.parrain);
  const du = a.jusqu && a.jusqu >= jour() ? ajouterJours(a.jusqu, 1) : jour();
  const k = { code: code(s.reglages.prefixe || 'EAM'), du, au: ajouterMois(du, Number(s.reglages.recompenseMois) || 12), prix: 'offert', note: 'Parrainage ' + x.periode,
    famille: x.parrain, origine: 'parrainage', creeLe: jour(), utiliseeLe: jour(), revoquee: false };
  s.cles.unshift(k); x.etat = 'accordee'; x.cle = k.code; x.accordeeLe = jour(); ecrire();
}
export function refuser(rid) { const x = lire().reclamations.find((y) => y.id === rid); if (x) { x.etat = 'refusee'; ecrire(); } }
export const reclamations = () => lire().reclamations;

// ---------- suivi pédagogique ----------
export const suivi = (eid) => { const s = lire(); if (!s.suivis[eid]) { s.suivis[eid] = suiviVide(); ecrire(); } return s.suivis[eid]; };
export function objectifsDe(enfant) {
  const sv = suivi(enfant.id);
  const base = enfant.programme === 'perso' ? [] : cat().objectifs;
  return base.concat(sv.perso).filter((o) => o.niveau === enfant.niveau && enfant.matieres.includes(o.matiere));
}
export function objectif(enfant, oid) { return cat().objectifs.concat(suivi(enfant.id).perso).find((o) => o.id === oid) || null; }
export function statut(enfant, o) {
  const sv = suivi(enfant.id);
  if (sv.masques.includes(o.id)) return 'masque';
  const e = o.exos.map((x) => sv.exos[x.id]?.etat);
  if (e.length && e.every((x) => x === 'ok')) return 'valide';
  if (!e.length) return 'afaire';
  if (e.some((x) => x === 'c')) return 'encours';
  const essais = sv.sessions.filter((x) => x.objectif === o.id && x.non > 0).length;
  if (essais >= 1 && e.some((x) => x === 'non')) return 'retravailler';
  if (e.some((x) => x === 'ok')) return 'encours';
  return 'afaire';
}
export const prefs = (f) => ({ epreuveMatieres: [], enfantEtoiles: true, enfantLecture: true, enfantChoixLibre: true, ...f.preferences });
export function epreuveDuJour(fam, enfant) {
  const sv = suivi(enfant.id);
  // L'épreuve du jour est toujours choisie par l'app (choix d'Oss) : plus de choix manuel.
  const ms = prefs(fam).epreuveMatieres || [];
  const liste = objectifsDe(enfant).filter((o) => !['valide', 'masque'].includes(statut(enfant, o)) && (!ms.length || ms.includes(o.matiere)));
  if (!liste.length) return null;
  const graine = jour().split('-').join('') * 1 + enfant.id.length;
  return liste[graine % liste.length];
}
export function choisirEpreuve(eid, oid) { suivi(eid).choix = oid; ecrire(); }
// État d'une carte : n (pas encore vu), c (en cours), ok (validé), non (« pas encore » à la vérification), avec dates.
export function majCarte(eid, exId, ch) {
  const sv = suivi(eid); const x = { ...(sv.exos[exId] || { etat: 'n' }), ...ch };
  if (ch.etat === 'n') { delete sv.exos[exId]; ecrire(); return; }
  if ((x.etat === 'c' || x.etat === 'ok' || x.etat === 'non') && !x.debut) x.debut = jour();
  if (x.etat === 'ok' && !x.fin) x.fin = jour();
  if (x.etat !== 'ok') delete x.fin;
  x.le = jour(); sv.exos[exId] = x; ecrire();
}
// Tout un chapitre d'un coup (comme « valider pour toute la classe » dans l'app mosquée)
export function chapitreEntier(eid, o, etatCible) {
  for (const x of o.exos) majCarte(eid, x.id, { etat: etatCible });
}
// Copier un objectif officiel en objectif de la famille pour le modifier, en masquant l'original pour cet enfant
export function personnaliser(enfant, oid) {
  const o = objectif(enfant, oid); if (!o) return null;
  const id = ajouterObjectifPerso(enfant, { matiere: o.matiere, titre: o.titre, theme: o.theme, exos: o.exos.map((x) => x.t) });
  const sv = suivi(enfant.id); const copie = sv.perso.find((x) => x.id === id); copie.source = oid; if (o.description) copie.description = o.description;
  o.exos.forEach((x, i) => { if (sv.exos[x.id]) sv.exos[copie.exos[i].id] = { ...sv.exos[x.id] }; });
  if (sv.choix === oid) sv.choix = id;
  if (!sv.masques.includes(oid)) sv.masques.push(oid); ecrire(); return id;
}
// Modifier un chapitre ou ses cartes : un chapitre officiel devient d'abord une copie de la famille (états gardés)
const persoDe = (enfant, oid) => { const o = objectif(enfant, oid); if (!o) return null; return o.officiel ? personnaliser(enfant, oid) : oid; };
export function renommerChapitre(enfant, oid, titre) { return majChapitre(enfant, oid, { titre }); }
export function majChapitre(enfant, oid, champs) {
  const id = persoDe(enfant, oid); const o = suivi(enfant.id).perso.find((x) => x.id === id);
  if (champs.titre) o.titre = champs.titre; if (champs.description !== undefined) o.description = champs.description; ecrire(); return id;
}
export function supprimerChapitre(enfant, oid) {
  const o = objectif(enfant, oid); const sv = suivi(enfant.id);
  if (o.officiel) { if (!sv.masques.includes(oid)) sv.masques.push(oid); } else sv.perso = sv.perso.filter((x) => x.id !== oid);
  ecrire();
}
export function ajouterChapitre(enfant, { matiere: m, titre, theme, cartes, description }) {
  const id = ajouterObjectifPerso(enfant, { matiere: m, titre, theme: theme || 'Mes chapitres', exos: cartes && cartes.length ? cartes : [] });
  if (description) { suivi(enfant.id).perso.find((x) => x.id === id).description = description; ecrire(); } return id;
}
export function ajouterCartes(enfant, oid, textes) {
  const id = persoDe(enfant, oid); const o = suivi(enfant.id).perso.find((x) => x.id === id);
  for (const t of textes) o.exos.push({ id: id + '-e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t });
  ecrire(); return id;
}
export function modifierCarte(enfant, oid, exId, t) {
  const o0 = objectif(enfant, oid); const i = o0.exos.findIndex((x) => x.id === exId);
  const id = persoDe(enfant, oid); const o = suivi(enfant.id).perso.find((x) => x.id === id);
  o.exos[i].t = t; ecrire(); return { oid: id, exId: o.exos[i].id };
}
export function supprimerCarte(enfant, oid, exId) {
  const o0 = objectif(enfant, oid); const i = o0.exos.findIndex((x) => x.id === exId);
  const id = persoDe(enfant, oid); const o = suivi(enfant.id).perso.find((x) => x.id === id);
  const ex = o.exos.splice(i, 1)[0]; if (ex) delete suivi(enfant.id).exos[ex.id]; ecrire(); return id;
}
export function marquer(eid, o, exId, ok) {
  const sv = suivi(eid); const avant = sv.exos[exId] || {};
  sv.exos[exId] = { ...avant, etat: ok ? 'ok' : 'non', le: jour(), debut: avant.debut || jour(), ...(ok ? { fin: jour() } : {}) };
  if (!ok) delete sv.exos[exId].fin;
  sv.aVerifier = sv.aVerifier.filter((x) => x.exo !== exId);
  const t = jour();
  let ses = sv.sessions.find((x) => x.le === t && x.objectif === o.id);
  if (!ses) { ses = { le: t, objectif: o.id, ok: 0, non: 0 }; sv.sessions.unshift(ses); }
  ok ? ses.ok++ : ses.non++;
  ecrire();
}
export function enfantAFini(eid, o, exId) {
  const sv = suivi(eid);
  if (!sv.aVerifier.some((x) => x.exo === exId)) sv.aVerifier.push({ exo: exId, objectif: o.id, le: new Date().toISOString() });
  sv.etoiles += 1; ecrire();
}
// ---------- séances (« l'appel » de l'app mosquée : les matières travaillées ce jour-là) ----------
export function seanceDuJour(eid, d = jour()) { return (suivi(eid).seances || []).find((x) => x.le === d) || null; }
export function enregistrerSeance(eid, { le = jour(), matieres, duree, note }) {
  const sv = suivi(eid); sv.seances = sv.seances || [];
  const x = sv.seances.find((y) => y.le === le);
  if (x) Object.assign(x, { matieres, duree, note }); else sv.seances.unshift({ le, matieres, duree, note });
  sv.seances.sort((a, b) => (a.le < b.le ? 1 : -1)); ecrire();
}
// Minuteur de la session du jour (choix d'Oss) : durée prévue, départ, temps déjà passé
export function majSeance(eid, ch) {
  const sv = suivi(eid); sv.seances = sv.seances || []; const le = jour();
  let x = sv.seances.find((y) => y.le === le);
  if (!x) { x = { le, matieres: {}, duree: 0, note: '' }; sv.seances.unshift(x); }
  Object.assign(x, ch); sv.seances.sort((a, b) => (a.le < b.le ? 1 : -1)); ecrire(); return x;
}
export const tempsPasse = (s) => Math.max(0, (s && s.cumul || 0) + (s && s.depart ? (Date.now() - s.depart) / 1000 : 0));
export function demarrerMinuteur(eid) {
  const s = seanceDuJour(eid); if (s && s.depart) return s;
  const avant = (suivi(eid).seances || []).find((y) => y.prevu);
  return majSeance(eid, { prevu: (s && s.prevu) || (avant && avant.prevu) || 10, depart: Date.now() });
}
export function arreterMinuteur(eid) {
  const s = seanceDuJour(eid); if (!s || !s.depart) return s;
  const t = tempsPasse(s); return majSeance(eid, { cumul: t, depart: null, duree: Math.max(1, Math.round(t / 60)) });
}
export function joursTravailles(eid) {
  const sv = suivi(eid);
  return new Set([...(sv.seances || []).map((x) => x.le), ...sv.sessions.map((x) => x.le), ...sv.aVerifier.map((x) => x.le.slice(0, 10))]);
}
export function majSuivi(eid, champs) { Object.assign(suivi(eid), champs); ecrire(); }
export function basculerMasque(eid, oid) { const sv = suivi(eid); sv.masques = sv.masques.includes(oid) ? sv.masques.filter((x) => x !== oid) : sv.masques.concat(oid); ecrire(); }
export function ajouterObjectifPerso(enfant, { matiere, titre, theme, exos }) {
  const id = 'perso-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  suivi(enfant.id).perso.push({ id, matiere, niveau: enfant.niveau, theme: theme || 'Ajouté par vous', titre, officiel: false, exos: exos.map((t, i) => ({ id: id + '-e' + (i + 1), t })) });
  ecrire(); return id;
}
export function majObjectifPerso(eid, oid, { titre, exos, matiere: m }) {
  const o = suivi(eid).perso.find((x) => x.id === oid); if (!o) return;
  if (titre) o.titre = titre; if (m) o.matiere = m; if (exos && exos.length) o.exos = exosDe(oid, exos, o.exos); ecrire();
}
export function ajouterExercice(eid, oid, t) {
  const o = suivi(eid).perso.find((x) => x.id === oid); if (!o || !t) return;
  o.exos.push({ id: oid + '-e' + (o.exos.length + 1) + Math.random().toString(36).slice(2, 4), t }); ecrire();
}
export function supprimerObjectifPerso(eid, oid) { const sv = suivi(eid); sv.perso = sv.perso.filter((o) => o.id !== oid); ecrire(); }

// ---------- sessions ----------
export function session() { try { return JSON.parse(localStorage.getItem(CLE_SESSION) || 'null'); } catch { return null; } }
export function ouvrirSession(s) { try { localStorage.setItem(CLE_SESSION, JSON.stringify(s)); } catch {} }
export function fermerSession() { try { localStorage.removeItem(CLE_SESSION); } catch {} }
export function tourOuverte() { try { return localStorage.getItem(CLE_TOUR) === '1'; } catch { return false; } }
export function ouvrirTour(cle) { if (cle === 'demo') { try { localStorage.setItem(CLE_TOUR, '1'); } catch {} return true; } return false; }
export function fermerTour() { try { localStorage.removeItem(CLE_TOUR); } catch {} }
