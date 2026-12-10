// Tour de contrôle (Ultra-Admin) : familles, clés, parrainage, réglages. Pour l'administration seule.
// Démo : même navigateur que l'app famille, donc mêmes données (localStorage).
import * as D from './store.js?v=18';
import { nomNiveau, CYCLES, cycleDe } from './programme.js?v=18';
import { esc, logo, ic, toast, copier, lignesDuPdf } from './ui.js?v=18';
import { lireProgramme, consigne, lisezMoi, zip, detecterMatieres, slug } from './echange.js?v=18';

const $app = document.getElementById('app');
const TI = {
  jour: ['<path d="M4 9.5 12 4l8 5.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z"/>', 16.5, 7],
  familles: ['<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><path d="M15.5 5.6a3 3 0 0 1 0 5.8M17.5 14.3c1.7.7 2.7 2.3 3 4.7"/>', 19.5, 5],
  ventes: ['<circle cx="8" cy="12" r="4"/><path d="M12 12h9M17.5 12v3M20.5 12v2"/>', 8, 12],
  programme: ['<path d="M5 4.5h10.5L19 8v11.5H5z"/><path d="M15 4.5V8h4M8.5 12h7M8.5 15.5h5"/>', 8.5, 8.5],
  reglages: ['<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', 15, 7],
  cadeau: ['<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M12 9v11M4 13h16M12 9c-1.5-3-5-3-5-1s3 1 5 1c2 0 5 1 5-1s-3.5-2-5 1"/>'],
  horloge: ['<circle cx="12" cy="12" r="8"/><path d="M12 8v4.5l3 2"/>'], cle: ['<circle cx="8" cy="12" r="4"/><path d="M12 12h9M17.5 12v3"/>'],
  drive: ['<path d="M8.5 4.5h7l5 8.5-3.5 6h-10L3.5 13z"/><path d="M8.5 4.5 13 13h7.5M7 19l4.5-8"/>'], cherche: ['<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>'],
  plus: ['<path d="M12 5v14M5 12h14"/>'], chev: ['<path d="m9 6 6 6-6 6"/>'], coche: ['<path d="M5 12.5 10 17l9-9.5"/>'], doc: ['<path d="M7 3.5h7l4 4V20.5H7z"/><path d="M14 3.5v4h4M9.5 12.5h6M9.5 16h4"/>'],
  dl: ['<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>'], up: ['<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5M5 19.5h14"/>'], sortir: ['<path d="M14 4.5h4.5v15H14M10 8l-4 4 4 4M6 12h9"/>']
};
const ti = (n, s = 20, actif = false) => { const [p, x, y] = TI[n] || TI.doc; return `<svg class="ti" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}${actif && x ? `<circle class="ti-p" cx="${x}" cy="${y}" r="2.3" stroke="none"/>` : ''}</svg>`; };
const pl = (n, mot) => n + ' ' + mot + (n > 1 ? 's' : '');
let derniersCodes = [];
let imp = null; // import en cours de vérification (étape 3)
const cyclesOuverts = new Set(); // cycles dépliés dans Programme (tout est replié au départ)

function route() { const [c, qs] = location.hash.replace(/^#\/?/, '').split('?'); return { p: c.split('/').filter(Boolean), q: new URLSearchParams(qs || '') }; }
const aller = (h) => { if (location.hash === h) rendre(); else location.hash = h; };

function rendre() {
  const { p, q } = route();
  if (!D.tourOuverte()) { $app.innerHTML = barre() + connexion(); return; }
  let actif = p[0] || 'tableau', html;
  switch (actif) {
    case 'familles': html = familles(q); break;
    case 'famille': html = ficheFamille(p[1]); actif = 'familles'; break;
    case 'ventes': html = pageVentes(p[1], q); break;
    case 'cles': html = pageVentes('cles', q); actif = 'ventes'; break;
    case 'parrainage': html = pageVentes('parrainage', q); actif = 'ventes'; break;
    case 'reglages': html = pageReglages(); break;
    case 'programme': html = p[1] === 'tuto' ? pageTuto() : p[1] ? pageNiveau(p[1], q) : pageProgrammes(); break;
    default: html = tableau(); actif = 'tableau';
  }
  $app.innerHTML = barre() + coque(actif, html);
}
function barre() { return `<div class="demo-bar"><span>Démo de la tour · en vrai, elle est sur votre Cloudflare, à une adresse secrète.</span><a href="../">Ouvrir l'app des familles</a></div>`; }

function connexion() {
  return `<div class="page"><div class="col"><div class="center">${logo(64)}</div><h1 class="center">Tour de contrôle</h1><p class="muted center">Réservé à l'administration de l'app.</p>
    <form class="pile" data-form="ouvrir"><label class="champ"><span>Clé d'administration</span><input class="entree" name="cle" type="password" autofocus required></label><div class="erreur" data-erreur hidden></div><button class="btn gros plein" type="submit">Entrer</button></form>
    <div class="encart-demo"><strong>Démo</strong><span>Clé d'administration : <b>demo</b></span></div></div></div>`;
}

function aTraiter() {
  const fs = D.familles();
  const recl = D.reclamations().filter((x) => x.etat === 'demandee');
  return [
    ...recl.map((x) => { const f = D.famille(x.parrain); const r = D.reglages(); const offert = r.recompenseMois % 12 === 0 ? (r.recompenseMois / 12 === 1 ? '1 an' : r.recompenseMois / 12 + ' ans') : r.recompenseMois + ' mois';
      return { i: 'cadeau', t: `${esc(f.prenom)} ${esc(f.nom)} demande sa récompense`, d: `${x.filleuls.length} nouveau${x.filleuls.length > 1 ? 'x filleuls validés' : ' filleul validé'} : ${x.filleuls.map((id) => esc(D.famille(id)?.prenom || id)).join(', ')} · ${offert} offert`, accorder: x.id, h: '#/ventes/parrainage' }; }),
    ...fs.filter((f) => D.acces(f.id).jamais).map((f) => ({ i: 'cle', t: `${esc(f.prenom)} ${esc(f.nom)} attend sa clé`, d: 'Inscrit le ' + D.dateCourte(f.creeLe) + ' · à créer quand il a payé', b: 'Créer la clé', h: '#/ventes?famille=' + f.id })),
    ...fs.filter((f) => !f.drive && !D.acces(f.id).jamais).map((f) => ({ i: 'drive', t: `Google Drive de ${esc(f.prenom)} ${esc(f.nom)} déconnecté`, d: 'La sauvegarde ne se fait plus', b: 'Ouvrir', h: '#/famille/' + f.id })),
    ...fs.filter((f) => D.acces(f.id).bientot).map((f) => ({ i: 'horloge', t: `L'accès de ${esc(f.prenom)} ${esc(f.nom)} finit bientôt`, d: 'Le ' + D.dateCourte(D.acces(f.id).jusqu) + ' · proposer un renouvellement', b: 'Ouvrir', h: '#/famille/' + f.id }))
  ];
}
function coque(actif, contenu) {
  const nb = aTraiter().length;
  const items = [['tableau', 'Aujourd’hui', 'Aujourd’hui', '#/', 'jour', nb], ['familles', 'Familles', 'Familles', '#/familles', 'familles'], ['ventes', 'Ventes', 'Ventes', '#/ventes', 'ventes', D.reclamations().filter((x) => x.etat === 'demandee').length], ['programme', 'Programme', 'Programme', '#/programme', 'programme'], ['reglages', 'Réglages', 'Réglages', '#/reglages', 'reglages']];
  return `<div class="shell"><nav class="side sombre" aria-label="Navigation"><div class="marque">${logo(34)}<span>${esc(D.reglages().nomApp)}<small>Tour de contrôle</small></span></div>
    ${items.map(([id, l, , h, i, n]) => `<a class="nav" href="${h}" ${id === actif ? 'aria-current="page"' : ''}>${ti(i, 20, id === actif)}<span>${l}</span>${n ? `<span class="pastille">${n}</span>` : ''}</a>`).join('')}
    <div class="side-bas"><button class="nav" type="button" data-act="fermer">${ti('sortir')} Fermer la tour</button><div class="small side-note">Accès réservé à l'administration.</div></div></nav>
    <main class="main">${contenu}</main>
    <nav class="tabbar sombre" aria-label="Navigation">${items.map(([id, , c, h, i]) => `<a href="${h}" ${id === actif ? 'aria-current="page"' : ''}>${ti(i, 22, id === actif)}<span>${c}</span></a>`).join('')}</nav></div>`;
}

const puceEtat = (f) => {
  const a = D.acces(f.id);
  if (a.jamais) return '<span class="puce info">Attend sa clé</span>';
  if (!a.actif) return '<span class="puce off">Expirée</span>';
  if (a.bientot) return '<span class="puce warn">Expire bientôt</span>';
  return '<span class="puce ok">Active</span>';
};
const puceDrive = (f) => (f.drive ? '<span class="puce ok">Connecté</span>' : D.acces(f.id).jamais ? '<span class="puce off">Pas encore</span>' : '<span class="puce bad">Déconnecté</span>');

function tableau() {
  const fs = D.familles(); const r = D.reglages(); const p = D.periode(r); const mois = D.jour().slice(0, 7);
  const actives = fs.filter((f) => D.acces(f.id).actif).length;
  const nouvelles = fs.filter((f) => f.creeLe.slice(0, 7) === mois).length;
  const ventes = D.cles().filter((k) => k.origine === 'achat' && k.creeLe.slice(0, 7) === mois);
  const euros = ventes.reduce((t, k) => t + (parseFloat(String(k.prix).replace(',', '.')) || 0), 0);
  const expirent = fs.filter((f) => D.acces(f.id).bientot).length;
  const niveaux = ['PS', 'MS', 'GS', 'CP', 'CE1', 'CE2', 'CM1', 'CM2', '6e', '5e', '4e', '3e']; const prets = niveaux.filter((n) => D.etatNiveau(n).publie).length;
  const filleulsAn = fs.filter((f) => f.parrain && f.premiereActivation && f.premiereActivation >= p.debut && f.premiereActivation <= p.fin).length;
  const todo = aTraiter();
  const mois6 = Array.from({ length: 6 }, (_, i) => D.ajouterMois(mois + '-01', i - 5).slice(0, 7));
  const parMois = mois6.map((m) => fs.filter((f) => f.creeLe.slice(0, 7) <= m).length); const max = Math.max(1, ...parMois);
  const nomMois = (m) => ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'][Number(m.slice(5)) - 1];
  const kpi = (i, l, v, s) => `<div class="kpi">${ti(i, 18)}<span class="kpi-l">${l}</span><b>${v}</b><span class="kpi-s">${s}</span></div>`;
  return `<header class="entre tete"><div><span class="muted">${D.dateLongue(D.jour())}</span><h1>Bonjour</h1></div>
      <div class="ligne"><form class="recherche" data-form="chercher" role="search"><label>${ti('cherche', 17)}<input name="q" placeholder="Chercher une famille…" aria-label="Chercher une famille"></label></form><a class="btn" href="#/ventes">${ti('plus', 18)} Créer une clé</a></div></header>
    <div class="kpis">${kpi('familles', 'Familles actives', actives, nouvelles ? '+' + nouvelles + (nouvelles > 1 ? ' nouvelles' : ' nouvelle') + ' ce mois-ci' : 'sur ' + fs.length + (fs.length > 1 ? ' inscrites' : ' inscrite'))}${kpi('ventes', 'Ventes du mois', Math.round(euros) + ' €', ventes.length + (ventes.length > 1 ? ' clés vendues' : ' clé vendue'))}${kpi('horloge', 'Accès qui finissent', expirent, 'd’ici 30 jours')}${kpi('programme', 'Programmes prêts', prets + ' / ' + niveaux.length, prets ? 'classes prêtes pour les familles' : 'à préparer')}</div>
    <div class="deux-col">
      <section class="carte"><div class="entre"><h2>À traiter</h2><span class="small muted">${todo.length ? pl(todo.length, 'action') : ''}</span></div>
        ${todo.length ? todo.map((x, k) => `<div class="action-l"><span class="action-i">${ti(x.i, 20)}</span><span style="flex:1;min-width:0"><strong>${x.t}</strong><span class="small muted" style="display:block">${x.d}</span></span>${x.accorder ? `<span class="ligne" style="gap:6px;flex-wrap:nowrap"><button class="btn petit" type="button" data-act="accorder" data-id="${x.accorder}">Accorder</button><button class="btn blanc petit" type="button" data-act="refuser" data-id="${x.accorder}">Refuser</button></span>` : `<a class="btn blanc petit" href="${x.h}">${x.b}</a>`}</div>`).join('') : `<div class="vide-ok">${ti('coche', 26)}<strong>Tout est à jour</strong><span class="small muted">Rien n'attend votre action.</span></div>`}</section>
      <section class="carte"><div><h2>Familles inscrites</h2><span class="small muted">sur les 6 derniers mois</span></div>
        <div class="barres">${mois6.map((m, k) => `<div><span>${parMois[k]}</span><i style="height:${Math.round(parMois[k] / max * 120) + 4}px" class="${k === 5 ? 'on' : ''}"></i><span>${nomMois(m)}</span></div>`).join('')}</div>
        <div class="entre small" style="border-top:1px solid var(--bord);padding-top:10px"><span class="muted">Parrainage · ${esc(p.nom)}</span><strong>${filleulsAn + (filleulsAn > 1 ? ' filleuls validés' : ' filleul validé')}</strong></div></section>
    </div>`;
}

function familles(q) {
  const filtre = q.get('f') || 'toutes'; const cherche = (q.get('q') || '').toLowerCase().trim();
  const fs = D.familles().filter((f) => !cherche || (f.prenom + ' ' + f.nom + ' ' + f.id + ' ' + f.enfants.map((e) => e.prenom).join(' ')).toLowerCase().includes(cherche)).filter((f) => { const a = D.acces(f.id); return filtre === 'toutes' || (filtre === 'actives' && a.actif) || (filtre === 'attente' && a.jamais) || (filtre === 'expirees' && !a.actif && !a.jamais); });
  const n = (k) => D.familles().filter((f) => { const a = D.acces(f.id); return k === 'toutes' || (k === 'actives' && a.actif) || (k === 'attente' && a.jamais) || (k === 'expirees' && !a.actif && !a.jamais); }).length;
  return `<header class="entre tete"><div><span class="muted">${D.familles().length + (D.familles().length > 1 ? ' familles inscrites' : ' famille inscrite')}</span><h1>Familles</h1></div><form class="recherche" data-form="chercher" role="search"><label>${ti('cherche', 17)}<input name="q" value="${esc(q.get('q') || '')}" placeholder="Nom, identifiant, enfant…" aria-label="Chercher une famille"></label></form></header>
    ${cherche ? `<p class="small">Recherche « ${esc(q.get('q'))} » · <a class="lien" href="#/familles">tout afficher</a></p>` : ''}
    <div class="ligne">${[['toutes', 'Toutes'], ['actives', 'Actives'], ['attente', 'Attendent leur clé'], ['expirees', 'Expirées']].map(([k, l]) => `<a class="choix" href="#/familles?f=${k}" aria-pressed="${k === filtre}">${l} · ${n(k)}</a>`).join('')}</div>
    <div class="table"><table><thead><tr><th>Famille</th><th class="cache-tel">Enfants</th><th class="cache-tel">Accès jusqu'au</th><th class="cache-tel">Google Drive</th><th class="cache-tel">Parrain</th><th>État</th></tr></thead><tbody>
    ${fs.map((f) => { const a = D.acces(f.id); return `<tr class="clic" data-act="aller" data-h="#/famille/${f.id}"><td><strong>${esc(f.prenom)} ${esc(f.nom)}</strong><br><span class="small muted">${esc(f.id)}</span></td>
      <td class="cache-tel">${f.enfants.map((e) => esc(e.prenom) + ' (' + esc(e.niveau) + ')').join(', ')}</td><td class="cache-tel">${a.jusqu ? D.dateCourte(a.jusqu) : '—'}</td><td class="cache-tel">${puceDrive(f)}</td><td class="cache-tel muted">${esc(f.parrain || '—')}</td><td>${puceEtat(f)}</td></tr>`; }).join('') || '<tr><td colspan="6" class="muted">Aucune famille.</td></tr>'}
    </tbody></table></div>`;
}

function ficheFamille(id) {
  const f = D.famille(id); if (!f) return '<p>Famille introuvable.</p>';
  const a = D.acces(f.id); const ks = D.clesDe(f.id); const pr = D.parrainage(f.id);
  const parrainModifiable = !f.premiereActivation;
  return `<a class="retour" href="#/familles">${ic('retour', 18)} Familles</a>
    <div class="entre"><h1>${esc(f.prenom)} ${esc(f.nom)}</h1>${puceEtat(f)}</div>
    ${a.jamais ? `<div class="bandeau"><span><strong>Cette famille attend sa clé.</strong><br><span class="small">Quand elle vous a payé sur WhatsApp, générez sa clé et envoyez-la-lui.</span></span><a class="btn petit" href="#/ventes?famille=${f.id}">Créer la clé</a></div>` : ''}
    <div class="g2"><div class="pile">
      <section class="carte"><h2>Contact</h2><div class="kv"><span class="muted">Identifiant</span><span class="mono">${esc(f.id)}</span></div><div class="kv"><span class="muted">Téléphone</span><span>${esc(f.tel)}</span></div><div class="kv"><span class="muted">Inscrit le</span><span>${D.dateCourte(f.creeLe)}</span></div>
        <a class="btn blanc petit" href="https://wa.me/${esc(String(f.tel).replace(/\D/g, '').replace(/^0/, '33'))}" target="_blank" rel="noopener" style="align-self:flex-start">Écrire sur WhatsApp</a></section>
      <section class="carte"><h2>Gmail réservé à l'app</h2><div class="kv"><span class="muted">Adresse</span><span>${esc(f.gmail)}</span></div>
        <div class="kv"><span class="muted">Mot de passe</span><span class="ligne"><span data-mdp style="letter-spacing:.15em">••••••••</span><button class="lien" type="button" data-act="voir-mdp" data-m="${esc(f.mdp)}">Afficher</button></span></div>
        <p class="small muted">En vrai : gardé chiffré dans la tour. Démo : c'est le mot de passe de connexion de la démo.</p>
        <div class="bandeau ${f.drive ? 'vert' : 'orange'}" style="padding:12px 14px"><span><strong>${f.drive ? '✓ Google Drive connecté' : 'Google Drive non connecté'}</strong><br><span class="small">${f.drive ? 'La sauvegarde de la famille va sur son Drive.' : 'Connectez-vous avec ce Gmail, puis autorisez l\'app.'}</span></span>
          <button class="btn blanc petit" type="button" data-act="drive" data-id="${f.id}">${f.drive ? 'Déconnecter' : 'Connecter le Drive'}</button></div></section>
      <section class="carte"><h2>Enfants</h2>${f.enfants.length ? f.enfants.map((e) => `<div class="kv"><span>${esc(e.prenom)}</span><span class="muted">${esc(nomNiveau(e.niveau))} · ${e.programme === 'perso' ? 'objectifs perso' : 'programme officiel'}</span></div>`).join('') : '<p class="muted small">Pas encore d\'enfant : la famille les ajoute à la première installation, après sa clé.</p>'}</section>
    </div><div class="pile">
      <section class="carte"><div class="entre"><h2>Clés</h2><a class="lien" href="#/ventes?famille=${f.id}">Nouvelle clé</a></div>
        ${a.jusqu ? `<div class="kv"><span class="muted">Accès</span><span>${D.dateCourte(a.debut)} → ${D.dateCourte(a.jusqu)}</span></div>` : ''}
        ${ks.length ? ks.map((k) => `<div class="entre small" style="padding:6px 0;border-top:1px solid #EEF1F8"><span class="mono">${esc(k.code)}</span><span class="muted">${D.dateCourte(k.du)} → ${D.dateCourte(k.au)}</span><span>${esc(k.prix || '')}</span>${puceCle(k)}</div>`).join('') : '<p class="muted small">Aucune clé.</p>'}</section>
      <section class="carte"><h2>Parrain</h2>
        ${parrainModifiable ? `<form class="ligne" data-form="parrain" data-id="${f.id}" style="flex-wrap:nowrap"><select class="entree" name="parrain"><option value="">Aucun</option>${D.familles().filter((x) => x.id !== f.id).map((x) => `<option value="${x.id}" ${x.id === f.parrain ? 'selected' : ''}>${esc(x.prenom)} ${esc(x.nom)} · ${esc(x.id)}</option>`).join('')}</select><button class="btn petit" type="submit">Enregistrer</button></form><p class="small muted">Modifiable tant que la famille n'a pas activé sa première clé.</p>`
          : `<div class="kv"><span>${f.parrain ? esc(D.famille(f.parrain)?.prenom + ' ' + D.famille(f.parrain)?.nom) : 'Aucun'}</span><span class="small muted">Compté le ${D.dateCourte(f.premiereActivation)}</span></div>`}</section>
      <section class="carte"><div class="entre"><h2>Ses filleuls · ${esc(pr.periode.nom)}</h2><strong style="color:var(--bleu-f)">${pr.disponibles.length} sur ${pr.seuil}</strong></div>
        ${pr.filleuls.length ? pr.filleuls.map((x) => `<div class="kv"><span>${esc(x.nom)}</span><span class="puce ${x.etat === 'valide' ? 'ok' : x.etat === 'attente' ? 'warn' : 'off'}">${x.etat === 'valide' ? (x.utilise ? 'Utilisé' : 'Validé') : x.etat === 'attente' ? 'En attente' : 'Année précédente'}</span></div>`).join('') : '<p class="muted small">Aucun filleul.</p>'}</section>
    </div></div>`;
}
function puceCle(k) {
  const e = D.etatCle(k);
  return { libre: '<span class="puce info">Libre</span>', 'en-cours': '<span class="puce ok">En cours</span>', 'a-venir': '<span class="puce info">À venir</span>', expiree: '<span class="puce off">Expirée</span>', revoquee: '<span class="puce bad">Annulée</span>' }[e];
}

function dates(type, base = D.jour()) {
  if (type === 'scolaire') { const a = D.anneeScolaire(base); return [base > a.debut ? base : a.debut, a.fin]; }
  const m = { m1: 1, m2: 2, m3: 3, m6: 6, a1: 12 }[type];
  return m ? [base, D.ajouterMois(base, m)] : null;
}
function pageVentes(onglet, q) {
  const nb = D.reclamations().filter((x) => x.etat === 'demandee').length;
  const tabs = `<nav class="seg-tour" aria-label="Ventes"><a href="#/ventes" ${onglet !== 'parrainage' ? 'aria-current="page"' : ''}>${ti('cle', 17)} Clés</a><a href="#/ventes/parrainage" ${onglet === 'parrainage' ? 'aria-current="page"' : ''}>${ti('cadeau', 17)} Parrainage${nb ? ` <span class="pastille">${nb}</span>` : ''}</a></nav>`;
  return `<header class="tete"><span class="muted">Les clés que vous vendez et les années offertes par le parrainage</span><h1>Ventes</h1></header>${tabs}${onglet === 'parrainage' ? pageParrainage() : pageCles(q)}`;
}
function pageCles(q) {
  const r = D.reglages(); const fid = q.get('famille') || ''; const filtre = q.get('f') || 'toutes';
  const type = q.get('d') || r.dureeDefaut || 'scolaire';
  const [du, au] = dates(type) || [q.get('du') || D.jour(), q.get('au') || D.ajouterMois(D.jour(), 12)];
  const ks = D.cles().filter((k) => filtre === 'toutes' || D.etatCle(k) === filtre || (filtre === 'en-cours' && D.etatCle(k) === 'a-venir'));
  const durees = [['libre', 'Dates libres'], ['scolaire', 'Année scolaire'], ['m1', '1 mois'], ['m2', '2 mois'], ['m3', '3 mois'], ['m6', '6 mois'], ['a1', '1 an']];
  return `${derniersCodes.length ? `<div class="bandeau vert"><span><strong>${derniersCodes.length > 1 ? derniersCodes.length + ' clés créées' : 'Clé créée'}</strong><br>${derniersCodes.map((c) => `<span class="mono">${esc(c)}</span>`).join('<br>')}</span><button class="btn blanc petit" type="button" data-act="copier" data-t="${esc(derniersCodes.join('\n'))}">Copier</button></div>` : ''}
    <div class="pile" style="gap:18px">
      <form class="carte" data-form="cles" style="max-width:760px">
        <h2>Nouvelle clé</h2>
        <div class="ligne" style="gap:6px">${durees.map(([k, l]) => `<button class="choix" type="button" data-act="duree" data-d="${k}" aria-pressed="${k === type}" style="min-height:36px;font-size:13px">${l}</button>`).join('')}</div>
        <div class="g2" style="gap:10px"><label class="champ"><span>Du</span><input class="entree" type="date" name="du" value="${du}" required></label><label class="champ"><span>Au</span><input class="entree" type="date" name="au" value="${au}" required></label></div>
        <div class="g2" style="gap:10px"><label class="champ"><span>Prix</span><input class="entree" name="prix" value="${esc(r.prix)}"></label><label class="champ"><span>Nombre de clés</span><input class="entree" name="nombre" type="number" min="1" max="50" value="1"></label></div>
        <label class="champ"><span>Famille (facultatif : la clé ne marchera que pour elle)</span><select class="entree" name="famille"><option value="">Toute famille</option>${D.familles().map((f) => `<option value="${f.id}" ${f.id === fid ? 'selected' : ''}>${esc(f.prenom)} ${esc(f.nom)} · ${esc(f.id)}${D.acces(f.id).jamais ? ' (attend sa clé)' : ''}</option>`).join('')}</select></label>
        <label class="champ"><span>Note</span><input class="entree" name="note" placeholder="ex. payé par WhatsApp le ${D.dateCourte(D.jour())}"></label>
        <div class="erreur" data-erreur hidden></div>
        <button class="btn gros plein" type="submit">Générer</button>
      </form>
      <div class="pile">
        <div class="ligne">${[['toutes', 'Toutes'], ['libre', 'Libres'], ['en-cours', 'En cours'], ['expiree', 'Expirées'], ['revoquee', 'Annulées']].map(([k, l]) => `<a class="choix" href="#/ventes?f=${k}" aria-pressed="${k === filtre}" style="min-height:36px;font-size:13px">${l}</a>`).join('')}</div>
        <div class="table"><table><thead><tr><th>Clé</th><th>Famille</th><th class="cache-tel">Validité</th><th class="cache-tel">Prix</th><th>État</th><th></th></tr></thead><tbody>
        ${ks.map((k) => { const f = k.famille && D.famille(k.famille); return `<tr><td class="mono" style="font-size:13px;white-space:nowrap">${esc(k.code)}</td><td>${f ? esc(f.prenom + ' ' + f.nom) : '<span class="muted">—</span>'}</td><td class="cache-tel small" style="white-space:nowrap">${D.dateCourte(k.du)} → ${D.dateCourte(k.au)}</td><td class="cache-tel" style="white-space:nowrap">${esc(k.prix || '')}</td><td>${puceCle(k)}</td>
          <td><span class="ligne" style="flex-wrap:nowrap"><button class="lien" type="button" data-act="copier" data-t="${esc(k.code)}">Copier</button>${!k.revoquee ? `<button class="lien" type="button" data-act="revoquer" data-c="${esc(k.code)}" style="color:var(--rouge-t)">Annuler</button>` : ''}</span></td></tr>`; }).join('') || '<tr><td colspan="6" class="muted">Aucune clé.</td></tr>'}
        </tbody></table></div>
      </div>
    </div>`;
}

function pageParrainage() {
  const r = D.reglages(); const p = D.periode(r);
  const recl = D.reclamations();
  const parrains = [...new Set(D.familles().map((f) => f.parrain).filter(Boolean))].map((id) => ({ f: D.famille(id), pr: D.parrainage(id) })).filter((x) => x.f);
  return `<div class="bandeau bleu"><span><strong>Règle actuelle :</strong> ${r.seuil} nouveau${r.seuil > 1 ? 'x' : ''} filleul${r.seuil > 1 ? 's' : ''} sur la période (${esc(p.nom)}) = ${r.recompenseMois % 12 === 0 ? r.recompenseMois / 12 + ' an' + (r.recompenseMois > 12 ? 's' : '') : r.recompenseMois + ' mois'} offert · ${r.maxParPeriode ? r.maxParPeriode + ' récompense' + (r.maxParPeriode > 1 ? 's' : '') + ' max par période' : 'sans limite'} · validation ${r.validationManuelle ? 'par vous' : 'automatique'}${r.affiliationActive ? '' : ' · <b>parrainage désactivé</b>'}</span><a class="btn blanc petit" href="#/reglages">Modifier</a></div>
    <p class="small muted">Un filleul compte quand il active sa première clé achetée. Il ne compte qu'une fois : un renouvellement ne compte plus.</p>
    ${recl.filter((x) => x.etat === 'demandee').map((x) => { const f = D.famille(x.parrain); return `<section class="bandeau" style="flex-wrap:wrap"><span><span class="small" style="color:var(--jaune-t);font-weight:700">Réclamation à traiter</span><br><strong>${esc(f.prenom)} ${esc(f.nom)} demande sa récompense</strong><br><span class="small">Filleuls validés en ${esc(x.periode)} : ${x.filleuls.map((id) => esc(D.famille(id)?.prenom + ' ' + D.famille(id)?.nom)).join(', ')}</span></span>
      <span class="ligne"><button class="btn petit" type="button" data-act="accorder" data-id="${x.id}">Accorder</button><button class="btn blanc petit" type="button" data-act="refuser" data-id="${x.id}">Refuser</button></span></section>`; }).join('')}
    <div class="table"><table><thead><tr><th>Parrain</th><th>Cette période</th><th class="cache-tel">En attente de clé</th><th class="cache-tel">Depuis le début</th><th class="cache-tel">Récompenses</th></tr></thead><tbody>
      ${parrains.map(({ f, pr }) => `<tr class="clic" data-act="aller" data-h="#/famille/${f.id}"><td><strong>${esc(f.prenom)} ${esc(f.nom)}</strong></td>
        <td><span class="ligne" style="flex-wrap:nowrap"><span class="barre" style="width:90px"><i style="width:${Math.min(100, pr.disponibles.length / pr.seuil * 100)}%;background:${pr.disponibles.length >= pr.seuil ? 'var(--vert)' : 'var(--bleu)'}"></i></span>${pr.disponibles.length} sur ${pr.seuil}</span></td>
        <td class="cache-tel">${pr.attente.length}</td><td class="cache-tel">${pr.filleuls.filter((x) => x.etat !== 'attente').length}</td>
        <td class="cache-tel">${pr.reclamations.map((x) => `<span class="puce ${x.etat === 'accordee' ? 'ok' : x.etat === 'demandee' ? 'warn' : 'off'}">${x.etat === 'accordee' ? 'Accordée' : x.etat === 'demandee' ? 'Demandée' : 'Refusée'} · ${esc(x.periode)}</span>`).join(' ') || '—'}</td></tr>`).join('') || '<tr><td colspan="5" class="muted">Aucun parrain pour l\'instant.</td></tr>'}
    </tbody></table></div>`;
}

// ---------- Programme : les programmes par défaut, niveau par niveau (sans IA dans l'app) ----------
// États écrits en mots, avec une petite jauge : Prêt · En préparation · À démarrer
const etatNiv = (n) => { const st = D.etatNiveau(n); const src = D.sourceCycle(cycleDe(n).id);
  if (st.publie) return { k: 'pret', l: 'Prêt', p: 100 };
  if (src || (imp && imp.niveau === n)) return { k: 'prep', l: 'En préparation', p: 50 };
  return { k: 'demarrer', l: 'À démarrer', p: st.chap ? 12 : 4 }; };
const etatPuce = (st, n) => { const e = n ? etatNiv(n) : st.publie ? { k: 'pret', l: 'Prêt', p: 100 } : { k: 'demarrer', l: 'À démarrer', p: 8 }; return `<span class="etat-j ${e.k}"><i><i style="width:${e.p}%"></i></i>${e.l}</span>`; };
function pageProgrammes() {
  return `<header class="tete"><span class="muted">Le programme reçu par les familles, classe par classe</span><h1>Programme</h1></header>
    <a class="bandeau-tuto" href="#/programme/tuto"><span class="bt-i">${ti('doc', 26)}</span><span style="flex:1;min-width:0"><strong>Comment charger un programme ?</strong><span>Le tuto illustré en 8 étapes : du PDF Éducol à la publication pour les familles. Environ 15 minutes par classe.</span></span><span class="btn jaune">Voir le tuto ${ti('chev', 18)}</span></a>
    <div class="pile" style="gap:12px;max-width:920px">${CYCLES.map((c) => { const prets = c.niveaux.filter(([n]) => D.etatNiveau(n).publie).length;
      return `<details class="cycle" data-cycle="${c.id}" ${cyclesOuverts.has(c.id) ? 'open' : ''}><summary><span class="fleche" aria-hidden="true">${ti('chev', 16)}</span><span style="flex:1"><strong>${esc(c.nom)}</strong> <span class="muted">· ${esc(c.groupe)} (${c.niveaux.map((x) => x[0]).join(', ')})</span></span>
        <span class="small muted">${prets} prêt${prets > 1 ? 's' : ''} sur ${c.niveaux.length}</span></summary>
        <div class="classes">${c.niveaux.map(([n, nom]) => { const st = D.etatNiveau(n);
          return `<a class="classe" href="#/programme/${n}"><b>${esc(nom)}</b><span class="small muted">${pl(st.mats.length, 'matière')} · ${pl(st.chap, 'chapitre')}${st.ex ? ' · ' + pl(st.ex, 'exercice') : ''}</span>${etatPuce(st, n)}${ti('chev', 16)}</a>`; }).join('')}</div></details>`; }).join('')}</div>`;
}

// ---------- Tuto illustré : charger un programme de A à Z ----------
function pageTuto() {
  const doigt = '<i class="tu-doigt" aria-hidden="true"></i>';
  const fichier = (nom, cls = '') => `<span class="tu-fic ${cls}">${ic('doc', 14, 2)}${esc(nom)}</span>`;
  const E = [
    ['Ouvrez un cycle et choisissez la classe', 'Dans Programme, touchez la petite flèche d\'un cycle : ses classes apparaissent. Touchez la classe à remplir.',
      `<div class="tu-ecran"><div class="tu-ligne">${ic('suivant', 12, 3)} <b>Cycle 1</b> <i>(PS, MS, GS)</i></div><div class="tu-ligne on">${ic('suivant', 12, 3)} <b>Cycle 2</b> <i>(CP, CE1, CE2)</i></div>
        <div class="tu-cartes"><span class="tu-carte hl">CE1 <em>À compléter</em>${doigt}</span><span class="tu-carte">CE2 <em>À compléter</em></span></div><div class="tu-ligne">${ic('suivant', 12, 3)} <b>Cycle 3</b> <i>(CM1, CM2, 6e)</i></div></div>`],
    ['Récupérez le programme officiel', 'Sur eduscol.education.fr, cherchez « programme cycle 2 » (ou le cycle de la classe) et téléchargez le PDF. Un seul PDF sert aux 3 classes du cycle.',
      `<div class="tu-ecran"><div class="tu-nav"><span></span><b>eduscol.education.fr</b></div><div class="tu-l w8"></div><div class="tu-l w6"></div><div class="tu-pdf hl">${ic('doc', 22, 2)}<span>Programme du cycle 2<br><small>PDF</small></span>${doigt}</div></div>`],
    ['Étape 1 : chargez le PDF', 'Dans la classe, étape 1 : touchez la zone en pointillés et choisissez le PDF. L\'app lit le texte, sans IA.',
      `<div class="tu-ecran"><div class="tu-pas"><b class="on">1</b><b>2</b><b>3</b></div><div class="tu-depot hl">Toucher ici pour choisir le PDF${doigt}</div><span class="tu-btn">Charger le PDF</span></div>`],
    ['Vérifiez les matières trouvées', 'L\'app repère les matières du programme. Renommez, retirez, ou ajoutez une matière oubliée. Ça prend dix secondes.',
      `<div class="tu-ecran"><b class="tu-titre">Matières trouvées (5)</b>${['Français', 'Mathématiques', 'Questionner le monde', 'EPS'].map((m) => `<div class="tu-champ">${m}<em>Retirer</em></div>`).join('')}<div class="tu-champ vide hl">+ Ajouter une matière${doigt}</div></div>`],
    ['Étape 2 : téléchargez le dossier', 'Un fichier par matière, avec tout ce que l\'IA doit savoir : les règles, le format exact, un exemple et la partie du programme de la matière.',
      `<div class="tu-ecran"><div class="tu-pas"><b>1</b><b class="on">2</b><b>3</b></div><span class="tu-btn bleu hl">Télécharger le dossier (.zip)${doigt}</span><div class="tu-zip">${fichier('00-LISEZ-MOI.txt')}${fichier('01-CE1-francais-consigne.txt')}${fichier('02-CE1-maths-consigne.txt')}${fichier('03-CE1-qlm-consigne.txt')}</div></div>`],
    ['Donnez chaque fichier à une IA', 'Ouvrez ChatGPT, Claude ou Gemini. Une conversation par matière : joignez le fichier (ou collez son texte). L\'IA répond par un texte qui commence par { : copiez-le ou enregistrez-le en .json. Réponse trop longue ? Écrivez « continue » : la suite va dans un 2e fichier.',
      `<div class="tu-ecran tu-chat"><div class="tu-bulle moi">${fichier('02-CE1-maths-consigne.txt')}</div><div class="tu-bulle ia"><code>{ "format": "ecole-a-la-maison/programme",<br>&nbsp;&nbsp;"matiere": "maths",<br>&nbsp;&nbsp;"chapitres": [ … ] }</code></div><div class="tu-bulle moi hl">continue${doigt}</div></div>`],
    ['Étape 3 : importez les réponses', 'Déposez tous les fichiers d\'un coup (ou collez une réponse). La tour vérifie tout, assemble les morceaux et vous montre chaque chapitre. Décochez ce qui ne vous plaît pas.',
      `<div class="tu-ecran"><div class="tu-pas"><b>1</b><b>2</b><b class="on">3</b></div><div class="tu-depot">${fichier('francais.json')}${fichier('maths.json')}${fichier('maths-suite.json')}</div>${['Les nombres jusqu\'à 1000', 'Table de 2', 'Table de 5'].map((t, k) => `<div class="tu-coche"><i class="${k === 2 ? '' : 'on'}"></i>${t}</div>`).join('')}</div>`],
    ['Publiez pour les familles', 'Toutes les familles de cette classe reçoivent le programme. Republier plus tard ne fait rien perdre : leur progression et leurs propres chapitres sont gardés.',
      `<div class="tu-ecran"><span class="tu-btn bleu hl">Publier pour les familles${doigt}</span><div class="tu-tel"><b>Ma progression</b>${['Français', 'Mathématiques', 'Questionner le monde'].map((m, k) => `<span class="tu-mat"><i style="background:${['#2F5BEA', '#8B5CF6', '#16A34A'][k]}"></i>${m}</span>`).join('')}</div></div>`]
  ];
  return `<a class="retour" href="#/programme">${ic('retour', 18)} Programme</a>
    <h1>Charger un programme, de A à Z</h1>
    <p class="muted" style="max-width:760px">8 étapes, environ 15 minutes par classe. L'app n'a pas d'IA : c'est vous qui donnez les fichiers à l'IA de votre choix, puis vous rapportez ses réponses.</p>
    <ol class="tuto">${E.map(([t, d, img], i) => `<li class="tu-etape"><span class="tu-num">${i + 1}</span><div class="tu-texte"><h2>${t}</h2><p>${d}</p></div><div class="tu-image" aria-hidden="true">${img}</div></li>`).join('')}</ol>
    <section class="carte" style="max-width:980px"><h2>Bon à savoir</h2>
      <ul class="tu-savoir"><li><b>Une conversation par matière</b> : l'IA est plus précise et ses réponses ne sont pas coupées.</li>
        <li><b>Une réponse un peu abîmée passe quand même</b> (texte autour, balises de code, virgule en trop) : la tour la répare ou vous dit quoi corriger.</li>
        <li><b>Sans PDF</b>, ça marche aussi : les matières sont celles de l'app et l'IA s'appuie sur le programme officiel qu'elle connaît.</li>
        <li><b>Rien n'est jamais effacé chez les familles</b> : elles gardent leur progression et peuvent tout modifier à leur façon.</li>
        <li>Le CP est déjà rempli : vous pouvez regarder ce que ça donne avant de commencer.</li></ul></section>
    <a class="btn gros" href="#/programme" style="align-self:flex-start">C'est parti : choisir une classe</a>`;
}
function pageNiveau(n, q) {
  if (!cycleDe(n)) return '<p>Niveau inconnu.</p>';
  const e = Number(q.get('e')) || 1; const st = D.etatNiveau(n); const c = cycleDe(n); const src = D.sourceCycle(c.id);
  const M = (m) => D.matiere(m);
  const etapes = [[1, 'Le programme officiel'], [2, 'Préparer pour l\'IA'], [3, 'Importer le résultat']];
  const tete = `<a class="retour" href="#/programme">${ic('retour', 18)} Programme</a>
    <header class="entre tete"><div><span class="muted">${esc(c.groupe)} · ${esc(c.nom)}</span><h1>${esc(nomNiveau(n))}</h1></div><span class="ligne" style="gap:12px">${etatPuce(st, n)}<a class="lien" href="#/programme/tuto">Le tuto</a></span></header>
    <nav class="etapes-prog" aria-label="Étapes">${etapes.map(([k, l]) => { const fait = (k === 1 && !!src) || (k === 2 && !!src && e === 3) || (k === 3 && !!st.publie && !imp); return `<a href="#/programme/${n}?e=${k}" ${k === e ? 'aria-current="step"' : ''} class="${fait ? 'fait' : ''}"><b>${fait ? ti('coche', 15) : k}</b>${l}</a>`; }).join('')}</nav>`;
  if (e === 1) return tete + `<div class="g2">
    <section class="carte"><h2>Ce que l'app contient pour ${esc(nomNiveau(n))}</h2>
      <div class="pile" style="gap:6px">${st.mats.map((x) => `<div class="entre small"><span class="ligne" style="gap:8px"><i class="point" style="background:${M(x.m).couleur}"></i>${esc(M(x.m).nom)}</span><span class="muted">${pl(x.chap, 'chapitre')} · ${pl(x.ex, 'exercice')}</span></div>`).join('')}</div>
      <p class="small muted">${st.publie ? `Publié le ${D.dateCourte(st.publie.le)} (${st.publie.par === 'import' ? 'importé' : 'livré avec l\'app'}).` : 'Programme de démarrage (objectifs Éducation nationale, peu d\'exercices).'}</p></section>
    <section class="carte"><h2>Document officiel (facultatif)</h2>
      <p class="small muted">Le programme Éducol du ${esc(c.nom)} (${c.niveaux.map((x) => x[1]).join(', ')}), en PDF ou en texte. Il est mis dans le dossier de l'étape 2 pour que l'IA s'appuie dessus. Sans document, la consigne renvoie l'IA vers le programme officiel publié sur eduscol.education.fr.</p>
      ${src ? `<div class="bandeau vert"><span><strong>${esc(src.nom)}</strong><br><span class="small">${src.texte.length.toLocaleString('fr-FR')} caractères · chargé le ${D.dateCourte(src.le)} · sert à ${c.niveaux.map((x) => x[1]).join(', ')}</span></span><button class="lien" type="button" data-act="source-retirer" data-c="${c.id}">Retirer</button></div>
        <details><summary class="small" style="cursor:pointer;font-weight:600">Voir le début du texte</summary><pre class="extrait">${esc(src.texte.slice(0, 1500))}…</pre></details>` : ''}
      ${src ? `<div class="pile" style="gap:8px;border-top:1px solid #EEF1F8;padding-top:12px">
        <div class="entre"><h2>Matières trouvées (${(src.matieres || []).length})</h2><button class="lien" type="button" data-act="src-detecter" data-c="${c.id}">Relancer la détection</button></div>
        <p class="small muted">L'app a repéré les titres de matières du document. Vérifiez : renommez, retirez, ou ajoutez une matière oubliée. L'étape 2 fera un fichier par matière de cette liste.</p>
        ${(src.matieres || []).length ? '' : '<p class="small" style="color:var(--orange-t)">Aucun titre de matière trouvé dans ce document : ajoutez les matières à la main (chacune recevra alors le texte entier).</p>'}
        ${matieresSource(c.id).map((m, i) => `<div class="mat-trouvee"><input class="entree" value="${esc(m.nom)}" data-change="src-nom" data-c="${c.id}" data-i="${i}" aria-label="Nom de la matière">
          <span class="small muted">${m.texte.length > 200 ? m.texte.length.toLocaleString('fr-FR') + ' caractères' : 'texte entier'}${m.connue ? '' : ' · nouvelle'}</span>
          <button class="lien" type="button" data-act="src-retirer-m" data-c="${c.id}" data-i="${i}" style="color:var(--rouge-t)">Retirer</button>
          ${m.texte ? `<details style="grid-column:1/-1"><summary class="small" style="cursor:pointer">Voir le début</summary><pre class="extrait">${esc(m.texte.slice(0, 800))}…</pre></details>` : ''}</div>`).join('')}
        <form class="ligne" data-form="src-ajout" data-c="${c.id}" style="flex-wrap:nowrap"><input class="entree" name="nom" placeholder="Ajouter une matière (ex. Histoire des arts)" required><button class="btn blanc petit" type="submit">Ajouter</button></form>
      </div>` : ''}
      <form class="pile" data-form="source-pdf" data-c="${c.id}" style="gap:8px"><label class="depot"><input type="file" name="pdf" accept="application/pdf" required data-change="nom-fichier"><span data-nom>${src ? 'Remplacer par un autre PDF' : 'Toucher ici pour choisir le PDF Éducol'}</span></label><div class="erreur" data-erreur hidden></div><button class="btn blanc" type="submit">Charger le PDF</button></form>
      <details><summary class="small" style="cursor:pointer;font-weight:600">Ou coller le texte du programme</summary>
        <form class="pile" data-form="source-texte" data-c="${c.id}" style="gap:8px;margin-top:8px"><textarea class="entree" name="texte" rows="6" required placeholder="Collez ici le texte du programme officiel"></textarea><input class="entree" name="nom" placeholder="Nom (ex. Programme cycle 2, 2024)"><button class="btn blanc" type="submit">Enregistrer le texte</button></form></details></section></div>
    <a class="btn gros" href="#/programme/${n}?e=2" style="align-self:flex-start">Étape suivante : préparer pour l'IA</a>`;
  if (e === 2) return tete + `<section class="carte" style="max-width:820px"><h2>Le dossier à donner à une IA</h2>
      <p class="muted">Une consigne par matière : le programme officiel${src ? ' (votre document)' : ''}, les règles pour écrire des chapitres et des exercices adaptés à l'app, le format exact et un exemple. Donnez une consigne à l'IA de votre choix, gardez sa réponse dans un fichier, puis importez-la à l'étape 3.</p>
      <p class="small muted">${matieresSource(c.id).length ? `Matières trouvées dans le programme officiel (étape 1) : chaque fichier contient la partie du programme de sa matière.` : `Pas de document officiel chargé : les matières sont celles de l'app pour ${esc(nomNiveau(n))}. Chargez le programme Éducol à l'étape 1 pour prendre ses matières.`}</p>
      <button class="btn gros" type="button" data-act="dossier" data-n="${n}">${ti('dl', 20)} Télécharger le dossier (${matieresEtape2(n).length} matières, .zip)</button>
      <div class="pile" style="gap:8px">${matieresEtape2(n).map((x) => `<div class="entre" style="border-top:1px solid #EEF1F8;padding-top:8px"><span class="ligne" style="gap:8px"><i class="point" style="background:${x.couleur}"></i><strong>${esc(x.nom)}</strong></span>
        <span class="ligne" style="gap:6px"><button class="btn blanc petit" type="button" data-act="consigne-copier" data-n="${n}" data-m="${x.id}">Copier la consigne</button><button class="btn blanc petit" type="button" data-act="consigne-dl" data-n="${n}" data-m="${x.id}">Télécharger</button></span></div>`).join('')}</div></section>
    <a class="btn gros" href="#/programme/${n}?e=3" style="align-self:flex-start">Étape suivante : importer le résultat</a>`;
  // étape 3
  if (imp && imp.niveau === n) {
    const total = imp.blocs.reduce((t, b) => t + b.chapitres.filter((c) => !c.exclu).length, 0);
    return tete + `<div class="pile" style="max-width:860px">
      ${imp.erreurs.length ? `<section class="carte" style="border:1.5px solid #F59E0B"><h2>À corriger (${imp.erreurs.length})</h2><ul class="small">${imp.erreurs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p class="small muted">Ces parties ne seront pas importées. Le reste peut l'être.</p></section>` : ''}
      ${imp.avert.length ? `<details class="carte"><summary class="small" style="cursor:pointer;font-weight:600">${imp.avert.length} remarque(s)</summary><ul class="small">${imp.avert.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''}
      ${imp.blocs.map((b) => { const avant = st.mats.find((x) => x.m === b.matiere);
        return `<section class="carte"><div class="entre"><h2>${esc(b.nom)}${b.nouvelle ? ' <span class="puce info">nouvelle matière</span>' : ''}</h2><span class="small muted">${b.chapitres.length} chapitres · ${b.chapitres.reduce((t, x) => t + x.exercices.length, 0)} exercices${avant && avant.chap ? ` · remplace ${avant.chap} chapitres` : ''}</span></div>
          ${b.chapitres.map((ch) => `<details class="chap-apercu"><summary><label class="ligne" style="gap:8px" onclick="event.stopPropagation()"><input type="checkbox" data-change="imp-garder" data-m="${b.matiere}" data-c="${ch.id}" ${ch.exclu ? '' : 'checked'}><span>${esc(ch.titre)}</span></label><span class="small muted">${esc(ch.theme)} · période ${ch.periode} · ${ch.exercices.length} exercices</span></summary>${ch.description ? `<p class="desc-chap">${esc(ch.description)}</p>` : ''}<ol class="small">${ch.exercices.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></details>`).join('')}</section>`; }).join('')}
      <div class="ligne">${total ? `<button class="btn gros" type="button" data-act="publier" data-n="${n}">Publier pour les familles (${pl(total, 'chapitre')})</button>` : ''}<button class="btn blanc gros" type="button" data-act="imp-annuler">Recommencer</button></div>
      <p class="small muted">Décochez un chapitre pour ne pas l'importer ; ouvrez-le pour relire sa description et ses exercices. Publier remplace, pour ${esc(nomNiveau(n))}, les chapitres des matières importées. La progression des familles est gardée pour les chapitres qui gardent le même identifiant, et leurs propres chapitres ne sont jamais touchés.</p></div>`;
  }
  return tete + `<form class="carte" data-form="import" data-n="${n}" style="max-width:820px"><h2>Importer le fichier de l'IA</h2>
      <p class="muted">Déposez un ou plusieurs fichiers (un par matière, par exemple), ou collez la réponse de l'IA. La tour vérifie tout et vous montre le résultat avant de publier.</p>
      <label class="depot"><input type="file" name="fichiers" accept=".json,.txt,application/json,text/plain" multiple data-change="nom-fichier"><span data-nom>Toucher ici pour choisir les fichiers</span></label>
      <details><summary class="small" style="cursor:pointer;font-weight:600">Ou coller la réponse de l'IA</summary><textarea class="entree" name="texte" rows="8" placeholder='{ "format": "ecole-a-la-maison/programme", … }' style="margin-top:8px"></textarea></details>
      <div class="erreur" data-erreur hidden></div><button class="btn gros" type="submit">Vérifier</button></form>`;
}
// Les matières de l'étape 2 : celles trouvées dans le programme officiel (étape 1), sinon celles de l'app
// Le texte de chaque matière : recalculé depuis le document (rien n'est stocké en double)
function matieresSource(cid) {
  const src = D.sourceCycle(cid); if (!src) return [];
  const textes = Object.fromEntries(detecterMatieres(src.texte, D.matieresCatalogue()).map((m) => [m.id, m.texte]));
  return (src.matieres || []).map((m) => ({ ...m, texte: textes[m.id] || '' }));
}
function matieresEtape2(n) {
  const src = { matieres: matieresSource(cycleDe(n).id) };
  if (src && src.matieres && src.matieres.length) return src.matieres.map((m) => ({ id: m.id, nom: m.nom, texte: m.texte, couleur: D.matiere(m.id).couleur }));
  return D.matieresDuNiveau(n).map((id) => ({ id, nom: D.matiere(id).nom, texte: '', couleur: D.matiere(id).couleur }));
}
function telecharger(nom, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nom; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
function texteConsigne(n, m) {
  const src = D.sourceCycle(cycleDe(n).id); const x = matieresEtape2(n).find((y) => y.id === m) || { id: m, nom: D.matiere(m).nom, texte: '' };
  const connue = D.matieresCatalogue()[m];
  const partiel = !!(x.texte && x.texte.length > 200);
  return consigne({ niveau: n, matiere: m, nomMatiere: x.nom, description: connue ? connue.description : '', existants: D.objectifsCatalogue().filter((o) => o.niveau === n && o.matiere === m),
    source: partiel ? x.texte : src && src.texte, partiel });
}

function pageReglages() {
  const r = D.reglages();
  const inter = (k, l, aide) => `<div class="entre"><span>${l}${aide ? `<br><span class="small muted">${aide}</span>` : ''}</span><button class="interrupteur" type="button" role="switch" aria-checked="${!!r[k]}" aria-label="${l}" data-act="inter" data-k="${k}"></button></div>`;
  return `<h1>Réglages</h1>
    <form class="g2" data-form="reglages">
      <div class="pile">
        <section class="carte"><h2>Parrainage</h2>
          ${inter('affiliationActive', 'Parrainage actif', 'Sinon, le champ disparaît de l\'inscription.')}
          <label class="champ"><span>Nombre de nouveaux filleuls pour une récompense</span><input class="entree" type="number" min="1" max="20" name="seuil" value="${r.seuil}"></label>
          <label class="champ"><span>Récompense</span><select class="entree" name="recompenseMois">${[[1, '1 mois'], [3, '3 mois'], [6, '6 mois'], [12, '1 an'], [24, '2 ans']].map(([v, l]) => `<option value="${v}" ${Number(r.recompenseMois) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          <label class="champ"><span>Récompenses maximum par période</span><select class="entree" name="maxParPeriode">${[[1, '1'], [2, '2'], [3, '3'], [0, 'Illimité']].map(([v, l]) => `<option value="${v}" ${Number(r.maxParPeriode) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          <label class="champ"><span>Découpage de la période</span><select class="entree" name="decoupage">${[['scolaire', 'Année scolaire (1er sept. → 31 août)'], ['civile', 'Année civile'], ['glissante', '12 mois glissants']].map(([v, l]) => `<option value="${v}" ${r.decoupage === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          ${inter('validationManuelle', 'Je valide chaque récompense', 'Sinon, l\'année offerte est ajoutée tout de suite.')}
        </section>
      </div>
      <div class="pile">
        <section class="carte"><h2>Application et landing page</h2>
          <label class="champ"><span>Nom de l'app</span><input class="entree" name="nomApp" value="${esc(r.nomApp)}"></label>
          <div class="g2" style="gap:10px"><label class="champ"><span>Prix affiché</span><input class="entree" name="prix" value="${esc(r.prix)}"></label><label class="champ"><span>Sous le prix</span><input class="entree" name="prixDetail" value="${esc(r.prixDetail)}"></label></div>
          <label class="champ"><span>Numéro WhatsApp (format international, sans +)</span><input class="entree" name="whatsapp" value="${esc(r.whatsapp)}"></label>
        </section>
        <section class="carte"><h2>Clés</h2>
          <div class="g2" style="gap:10px"><label class="champ"><span>Préfixe</span><input class="entree" name="prefixe" value="${esc(r.prefixe)}" maxlength="5"></label>
          <label class="champ"><span>Durée proposée</span><select class="entree" name="dureeDefaut">${[['scolaire', 'Année scolaire'], ['m1', '1 mois'], ['m3', '3 mois'], ['m6', '6 mois'], ['a1', '1 an'], ['libre', 'Dates libres']].map(([v, l]) => `<option value="${v}" ${r.dureeDefaut === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
          <div class="g2" style="gap:10px"><label class="champ"><span>Délai de grâce (jours)</span><input class="entree" type="number" min="0" max="60" name="grace" value="${r.grace}"></label>
          <label class="champ"><span>Enfants max par famille (0 = illimité)</span><input class="entree" type="number" min="0" max="20" name="enfantsMax" value="${r.enfantsMax}"></label></div>
        </section>
        <section class="carte"><h2>Année scolaire</h2>
          <div class="entre"><span>Année en cours</span><strong>${esc(D.anneeEnCours())}</strong></div>
          <p class="small muted">Rien n'est jamais effacé. À la rentrée, passez à l'année suivante : chaque famille verra « Nouvelle année : passer en classe supérieure ? » pour chaque enfant, et l'année précédente reste dans son historique.</p>
          <button class="btn blanc" type="button" data-act="annee-suivante">Passer à l'année ${esc(D.anneeSuivante(D.anneeEnCours()))}</button></section>
        <button class="btn gros" type="submit">Enregistrer les réglages</button>
        <button class="btn blanc" type="button" data-act="reset">Remettre la démo à zéro</button>
      </div>
    </form>`;
}

const ACT = {
  aller(el) { aller(el.dataset.h); },
  fermer() { D.fermerTour(); rendre(); },
  reset() { if (confirm('Remettre toute la démo à zéro ?')) { D.toutEffacer(); D.ouvrirTour('demo'); derniersCodes = []; aller('#/'); } },
  'voir-mdp'(el) { const s = el.parentElement.querySelector('[data-mdp]'); const vis = el.textContent === 'Masquer'; s.textContent = vis ? '••••••••' : el.dataset.m; s.style.letterSpacing = vis ? '.15em' : '0'; el.textContent = vis ? 'Afficher' : 'Masquer'; },
  drive(el) { const f = D.famille(el.dataset.id); D.majFamille(f.id, { drive: !f.drive }); toast(f.drive ? 'Drive connecté (simulé)' : 'Drive déconnecté'); rendre(); },
  duree(el) { const { q } = route(); q.set('d', el.dataset.d); const form = el.closest('form'); if (form) { const fam = form.querySelector('[name=famille]').value; if (fam) q.set('famille', fam); } aller('#/ventes?' + q.toString()); },
  copier(el) { copier(el.dataset.t); },
  revoquer(el) { if (confirm('Annuler cette clé ? Elle ne pourra plus être utilisée.')) { D.revoquer(el.dataset.c); rendre(); } },
  accorder(el) { D.accorder(el.dataset.id); toast('Récompense accordée : la clé est ajoutée à son compte'); rendre(); },
  refuser(el) { if (confirm('Refuser cette récompense ?')) { D.refuser(el.dataset.id); toast('Récompense refusée'); rendre(); } },
  dossier(el) {
    const n = el.dataset.n; const mats = matieresEtape2(n).map((x) => x.id);
    const fichiers = mats.map((m, i) => ({ nom: `${String(i + 1).padStart(2, '0')}-${n}-${m}-consigne.txt`, texte: texteConsigne(n, m) }));
    telecharger(`programme-${n}-dossier-IA.zip`, zip([{ nom: '00-LISEZ-MOI.txt', texte: lisezMoi(n, fichiers.map((f) => f.nom)) }, ...fichiers]));
    toast('Dossier téléchargé');
  },
  'consigne-dl'(el) { telecharger(`${el.dataset.n}-${el.dataset.m}-consigne.txt`, new Blob([texteConsigne(el.dataset.n, el.dataset.m)], { type: 'text/plain;charset=utf-8' })); },
  'consigne-copier'(el) { copier(texteConsigne(el.dataset.n, el.dataset.m)); },
  'src-detecter'(el) { const src = D.sourceCycle(el.dataset.c); D.majMatieresSource(el.dataset.c, detecterMatieres(src.texte, D.matieresCatalogue())); toast('Détection relancée'); rendre(); },
  'src-retirer-m'(el) { const src = D.sourceCycle(el.dataset.c); const l = src.matieres.slice(); l.splice(Number(el.dataset.i), 1); D.majMatieresSource(el.dataset.c, l); rendre(); },
  'source-retirer'(el) { if (confirm('Retirer ce document ?')) { D.majSourceCycle(el.dataset.c, null); rendre(); } },
  publier(el) {
    const n = el.dataset.n; if (!imp || imp.niveau !== n) return;
    if (!confirm('Publier ce programme pour toutes les familles ? Les chapitres des matières importées seront remplacés pour ' + nomNiveau(n) + '.')) return;
    const blocs = imp.blocs.map((b) => ({ ...b, chapitres: b.chapitres.filter((c) => !c.exclu) })).filter((b) => b.chapitres.length);
    D.publierProgramme(n, blocs); imp = null; toast('Programme publié pour les familles'); aller('#/programme/' + n + '?e=1');
  },
  'imp-annuler'() { imp = null; rendre(); },
  'annee-suivante'() {
    const a = D.anneeSuivante(D.anneeEnCours());
    if (!confirm(`Passer à l'année ${a} ? Rien n'est effacé : chaque famille pourra faire passer ses enfants en classe supérieure.`)) return;
    D.majReglages({ annee: a }); toast('Année ' + a + ' ouverte'); rendre();
  },
  inter(el) { const k = el.dataset.k; D.majReglages({ [k]: !D.reglages()[k] }); rendre(); }
};
const FORMS = {
  ouvrir(fd) { if (!D.ouvrirTour(fd.get('cle'))) throw new Error('Clé incorrecte.'); rendre(); },
  cles(fd) {
    const du = fd.get('du'), au = fd.get('au');
    if (!du || !au || au < du) throw new Error('Vérifiez les dates.');
    const ks = D.genererCles({ du, au, prix: fd.get('prix'), nombre: fd.get('nombre'), famille: fd.get('famille'), note: fd.get('note') });
    derniersCodes = ks.map((k) => k.code); toast('Clé créée'); rendre();
  },
  reglages(fd) {
    const n = (k) => Math.max(0, Number(fd.get(k)) || 0);
    D.majReglages({ nomApp: fd.get('nomApp') || 'École à la maison', prix: fd.get('prix'), prixDetail: fd.get('prixDetail'), whatsapp: String(fd.get('whatsapp') || '').replace(/\D/g, ''),
      seuil: Math.max(1, n('seuil')), recompenseMois: n('recompenseMois') || 12, maxParPeriode: n('maxParPeriode'), decoupage: fd.get('decoupage'),
      prefixe: String(fd.get('prefixe') || 'EAM').toUpperCase().replace(/[^A-Z0-9]/g, '') || 'EAM', dureeDefaut: fd.get('dureeDefaut'), grace: n('grace'), enfantsMax: n('enfantsMax') });
    toast('Réglages enregistrés'); rendre();
  },
  async 'source-pdf'(fd, form) {
    const fi = fd.get('pdf'); if (!fi || !fi.size) throw new Error('Choisissez un PDF.');
    const lignes = await lignesDuPdf(fi, 400); const texte = lignes.join('\n').slice(0, 400000);
    if (texte.trim().length < 200) throw new Error('Ce PDF ne contient presque pas de texte (c\'est peut-être une image scannée).');
    D.majSourceCycle(form.dataset.c, { nom: fi.name, texte, matieres: detecterMatieres(texte, D.matieresCatalogue()) });
    const nb = D.sourceCycle(form.dataset.c).matieres.length; toast(nb ? nb + ' matières trouvées : vérifiez la liste' : 'Programme chargé : aucune matière trouvée, ajoutez-les'); rendre();
  },
  'source-texte'(fd, form) {
    const texte = String(fd.get('texte') || '').trim(); if (texte.length < 100) throw new Error('Le texte est trop court.');
    const t = texte.slice(0, 400000);
    D.majSourceCycle(form.dataset.c, { nom: String(fd.get('nom') || '').trim() || 'Texte collé', texte: t, matieres: detecterMatieres(t, D.matieresCatalogue()) });
    const nb = D.sourceCycle(form.dataset.c).matieres.length; toast(nb ? nb + ' matières trouvées : vérifiez la liste' : 'Texte enregistré : aucune matière trouvée, ajoutez-les'); rendre();
  },
  async import(fd, form) {
    const n = form.dataset.n; const textes = [];
    for (const fi of fd.getAll('fichiers')) if (fi && fi.size) textes.push(await fi.text());
    const colle = String(fd.get('texte') || '').trim(); if (colle) textes.push(colle);
    if (!textes.length) throw new Error('Choisissez un fichier ou collez la réponse de l\'IA.');
    const res = { niveau: n, blocs: [], erreurs: [], avert: [] };
    for (const t of textes) {
      const r = lireProgramme(t, n, D.matieresCatalogue()); res.erreurs.push(...r.erreurs); res.avert.push(...r.avert);
      for (const b of r.blocs) { const deja = res.blocs.find((x) => x.matiere === b.matiere); if (deja) deja.chapitres.push(...b.chapitres.filter((c) => !deja.chapitres.some((d) => d.id === c.id))); else res.blocs.push(b); }
    }
    if (!res.blocs.length && res.erreurs.length) throw new Error(res.erreurs[0]);
    imp = res; rendre();
  },
  'src-ajout'(fd, form) {
    const nom = String(fd.get('nom') || '').trim(); if (!nom) throw new Error('Donnez un nom.');
    const cat = D.matieresCatalogue(); const id = Object.keys(cat).find((k) => cat[k].nom.toLowerCase() === nom.toLowerCase() || (cat[k].long || '').toLowerCase() === nom.toLowerCase()) || slug(nom);
    const src = D.sourceCycle(form.dataset.c); D.majMatieresSource(form.dataset.c, (src.matieres || []).concat({ id, nom, connue: !!cat[id], texte: '' })); rendre();
  },
  chercher(fd) { aller('#/familles?q=' + encodeURIComponent(String(fd.get('q') || '').trim())); },
  parrain(fd, form) { D.majFamille(form.dataset.id, { parrain: fd.get('parrain') }); toast('Parrain enregistré'); rendre(); }
};
document.addEventListener('click', (ev) => { const el = ev.target.closest('[data-act]'); if (el && ACT[el.dataset.act]) ACT[el.dataset.act](el, ev); });
document.addEventListener('submit', (ev) => {
  const form = ev.target.closest('[data-form]'); if (!form) return; ev.preventDefault();
  const er = form.querySelector('[data-erreur]'); if (er) er.hidden = true;
  const montrer = (err) => { if (er) { er.textContent = err.message; er.hidden = false; } else toast(err.message); };
  try { const r = FORMS[form.dataset.form](new FormData(form), form); if (r && r.catch) r.catch(montrer); } catch (err) { montrer(err); }
});
document.addEventListener('change', (ev) => {
  if (ev.target.dataset.change === 'src-nom') { const src = D.sourceCycle(ev.target.dataset.c); const l = src.matieres.slice(); const v = ev.target.value.trim(); if (v) { l[Number(ev.target.dataset.i)] = { ...l[Number(ev.target.dataset.i)], nom: v }; D.majMatieresSource(ev.target.dataset.c, l); toast('Matière renommée'); } }
  if (ev.target.dataset.change === 'imp-garder' && imp) { const b = imp.blocs.find((x) => x.matiere === ev.target.dataset.m); const c = b && b.chapitres.find((x) => x.id === ev.target.dataset.c); if (c) { c.exclu = !ev.target.checked; rendre(); } }
  if (ev.target.dataset.change === 'nom-fichier') { const fs = [...ev.target.files].map((f) => f.name); const sp = ev.target.parentNode.querySelector('[data-nom]'); if (sp && fs.length) sp.textContent = fs.join(', '); }
});
document.addEventListener('toggle', (ev) => { const d = ev.target; if (d.matches && d.matches('details[data-cycle]')) { if (d.open) cyclesOuverts.add(d.dataset.cycle); else cyclesOuverts.delete(d.dataset.cycle); } }, true);
window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#/ventes') && !location.hash.startsWith('#/cles')) derniersCodes = []; rendre(); });
window.addEventListener('storage', () => { D.recharger(); rendre(); });
rendre();
