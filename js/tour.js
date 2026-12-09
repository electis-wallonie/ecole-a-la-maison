// Tour de contrôle (Ultra-Admin) : familles, clés, parrainage, réglages. Pour le créateur seul.
// Démo : même navigateur que l'app famille, donc mêmes données (localStorage).
import * as D from './store.js?v=8';
import { nomNiveau, CYCLES, cycleDe } from './programme.js?v=8';
import { esc, logo, ic, toast, copier, lignesDuPdf, nettoyer } from './ui.js?v=8';

const $app = document.getElementById('app');
let derniersCodes = [];
let importLignes = null;

function route() { const [c, qs] = location.hash.replace(/^#\/?/, '').split('?'); return { p: c.split('/').filter(Boolean), q: new URLSearchParams(qs || '') }; }
const aller = (h) => { if (location.hash === h) rendre(); else location.hash = h; };

function rendre() {
  const { p, q } = route();
  if (!D.tourOuverte()) { $app.innerHTML = barre() + connexion(); return; }
  let actif = p[0] || 'tableau', html;
  switch (actif) {
    case 'familles': html = familles(q); break;
    case 'famille': html = ficheFamille(p[1]); actif = 'familles'; break;
    case 'cles': html = pageCles(q); break;
    case 'parrainage': html = pageParrainage(); break;
    case 'reglages': html = pageReglages(); break;
    case 'programmes': html = pageProgrammes(q); break;
    case 'objectif': html = pageObjectif(p[1], q); actif = 'programmes'; break;
    case 'importer': html = pageImport(q); actif = 'programmes'; break;
    case 'matieres': html = pageMatieres(); actif = 'programmes'; break;
    default: html = tableau(); actif = 'tableau';
  }
  $app.innerHTML = barre() + coque(actif, html);
}
function barre() { return `<div class="demo-bar"><span>Démo de la tour · en vrai, elle est sur votre Cloudflare, à une adresse secrète.</span><a href="../">Ouvrir l'app des familles</a></div>`; }

function connexion() {
  return `<div class="page"><div class="col"><div class="center">${logo(64)}</div><h1 class="center">Tour de contrôle</h1><p class="muted center">Réservé au créateur de l'app.</p>
    <form class="pile" data-form="ouvrir"><label class="champ"><span>Clé du créateur</span><input class="entree" name="cle" type="password" autofocus required></label><div class="erreur" data-erreur hidden></div><button class="btn gros plein" type="submit">Entrer</button></form>
    <div class="encart-demo"><strong>Démo</strong><span>Clé du créateur : <b>demo</b></span></div></div></div>`;
}

function coque(actif, contenu) {
  const nb = D.reclamations().filter((x) => x.etat === 'demandee').length;
  const items = [['tableau', 'Tableau de bord', 'Accueil', '#/', 'tableau'], ['familles', 'Familles', 'Familles', '#/familles', 'familles'], ['cles', 'Clés', 'Clés', '#/cles', 'cle'], ['parrainage', 'Parrainage', 'Parrains', '#/parrainage', 'coeur', nb], ['programmes', 'Programmes', 'Contenus', '#/programmes', 'progres'], ['reglages', 'Réglages', 'Réglages', '#/reglages', 'reglages']];
  return `<div class="shell"><nav class="side sombre" aria-label="Navigation"><div class="marque">${logo(34)}<span>Tour de contrôle<small>${esc(D.reglages().nomApp)}</small></span></div>
    ${items.map(([id, l, , h, i, n]) => `<a class="nav" href="${h}" ${id === actif ? 'aria-current="page"' : ''}>${ic(i)}<span>${l}</span>${n ? `<span class="pastille">${n}</span>` : ''}</a>`).join('')}
    <div class="side-bas"><button class="nav" type="button" data-act="fermer">${ic('sortir')} Fermer la tour</button><div class="small" style="padding:12px;border-radius:10px;background:rgba(255,255,255,.06);color:#C8D1E5">Vous seul avez accès à cet espace.</div></div></nav>
    <main class="main">${contenu}</main>
    <nav class="tabbar sombre" aria-label="Navigation">${items.map(([id, , c, h, i]) => `<a href="${h}" ${id === actif ? 'aria-current="page"' : ''}>${ic(i, 22)}<span>${c}</span></a>`).join('')}</nav></div>`;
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
  const fs = D.familles(); const r = D.reglages(); const p = D.periode(r);
  const actives = fs.filter((f) => D.acces(f.id).actif).length;
  const attente = fs.filter((f) => D.acces(f.id).jamais);
  const ventes = D.cles().filter((k) => k.origine === 'achat' && k.creeLe.slice(0, 7) === D.jour().slice(0, 7)).length;
  const filleulsAn = fs.filter((f) => f.parrain && f.premiereActivation && f.premiereActivation >= p.debut && f.premiereActivation <= p.fin).length;
  const recl = D.reclamations().filter((x) => x.etat === 'demandee');
  const drives = fs.filter((f) => !f.drive && !D.acces(f.id).jamais);
  const bientot = fs.filter((f) => D.acces(f.id).bientot);
  const todo = [
    ...recl.map((x) => [`Réclamation d'année offerte`, D.famille(x.parrain).prenom + ' ' + D.famille(x.parrain).nom + ' · ' + x.filleuls.length + ' filleuls validés', '#FFD43B', '#/parrainage']),
    ...attente.map((f) => [`${esc(f.prenom)} ${esc(f.nom)} attend sa clé`, 'Inscrit le ' + D.dateCourte(f.creeLe) + (f.parrain ? ' · parrain : ' + f.parrain : ''), '#2F5BEA', '#/famille/' + f.id]),
    ...drives.map((f) => [`Google Drive déconnecté`, esc(f.prenom) + ' ' + esc(f.nom) + ' · à reconnecter', '#E5484D', '#/famille/' + f.id]),
    ...bientot.map((f) => [`Accès qui se termine bientôt`, esc(f.prenom) + ' ' + esc(f.nom) + ' · le ' + D.dateCourte(D.acces(f.id).jusqu), '#F59E0B', '#/famille/' + f.id])
  ];
  return `<header><span class="muted">${D.dateLongue(D.jour())}</span><h1>Tableau de bord</h1></header>
    <div class="kpis">${[['Familles actives', actives, 'sur ' + fs.length + ' inscrites'], ['Attendent leur clé', attente.length, 'à contacter'], ['Clés vendues ce mois', ventes, 'générées en ' + D.jour().slice(0, 7)], ['Filleuls validés', filleulsAn, p.nom]].map(([l, v, s]) => `<div class="kpi"><span class="small muted" style="font-weight:600">${l}</span><b>${v}</b><span class="small muted">${s}</span></div>`).join('')}</div>
    <section class="carte"><h2>À traiter</h2>${todo.length ? todo.map(([t, d, c, h]) => `<a class="obj" href="${h}" style="border-top:1px solid #EEF1F8;border-radius:0;align-items:center"><i class="point" style="background:${c}"></i><span style="flex:1"><strong>${t}</strong><br><span class="small muted">${d}</span></span><span class="muted">›</span></a>`).join('') : '<p class="muted">Rien à traiter. 👌</p>'}</section>`;
}

function familles(q) {
  const filtre = q.get('f') || 'toutes';
  const fs = D.familles().filter((f) => { const a = D.acces(f.id); return filtre === 'toutes' || (filtre === 'actives' && a.actif) || (filtre === 'attente' && a.jamais) || (filtre === 'expirees' && !a.actif && !a.jamais); });
  const n = (k) => D.familles().filter((f) => { const a = D.acces(f.id); return k === 'toutes' || (k === 'actives' && a.actif) || (k === 'attente' && a.jamais) || (k === 'expirees' && !a.actif && !a.jamais); }).length;
  return `<header class="entre"><h1>Familles</h1></header>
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
    ${a.jamais ? `<div class="bandeau"><span><strong>Cette famille attend sa clé.</strong><br><span class="small">Quand elle vous a payé sur WhatsApp, générez sa clé et envoyez-la-lui.</span></span><a class="btn sombre petit" href="#/cles?famille=${f.id}">Générer une clé</a></div>` : ''}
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
      <section class="carte"><div class="entre"><h2>Clés</h2><a class="lien" href="#/cles?famille=${f.id}">Nouvelle clé</a></div>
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
function pageCles(q) {
  const r = D.reglages(); const fid = q.get('famille') || ''; const filtre = q.get('f') || 'toutes';
  const type = q.get('d') || r.dureeDefaut || 'scolaire';
  const [du, au] = dates(type) || [q.get('du') || D.jour(), q.get('au') || D.ajouterMois(D.jour(), 12)];
  const ks = D.cles().filter((k) => filtre === 'toutes' || D.etatCle(k) === filtre || (filtre === 'en-cours' && D.etatCle(k) === 'a-venir'));
  const durees = [['libre', 'Dates libres'], ['scolaire', 'Année scolaire'], ['m1', '1 mois'], ['m2', '2 mois'], ['m3', '3 mois'], ['m6', '6 mois'], ['a1', '1 an']];
  return `<header class="entre"><h1>Clés</h1></header>
    ${derniersCodes.length ? `<div class="bandeau vert"><span><strong>${derniersCodes.length > 1 ? derniersCodes.length + ' clés créées' : 'Clé créée'}</strong><br>${derniersCodes.map((c) => `<span class="mono">${esc(c)}</span>`).join('<br>')}</span><button class="btn blanc petit" type="button" data-act="copier" data-t="${esc(derniersCodes.join('\n'))}">Copier</button></div>` : ''}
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
        <div class="ligne">${[['toutes', 'Toutes'], ['libre', 'Libres'], ['en-cours', 'En cours'], ['expiree', 'Expirées'], ['revoquee', 'Annulées']].map(([k, l]) => `<a class="choix" href="#/cles?f=${k}" aria-pressed="${k === filtre}" style="min-height:36px;font-size:13px">${l}</a>`).join('')}</div>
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
  return `<h1>Parrainage</h1>
    <div class="bandeau bleu"><span><strong>Règle actuelle :</strong> ${r.seuil} nouveau${r.seuil > 1 ? 'x' : ''} filleul${r.seuil > 1 ? 's' : ''} sur la période (${esc(p.nom)}) = ${r.recompenseMois % 12 === 0 ? r.recompenseMois / 12 + ' an' + (r.recompenseMois > 12 ? 's' : '') : r.recompenseMois + ' mois'} offert · ${r.maxParPeriode ? r.maxParPeriode + ' récompense' + (r.maxParPeriode > 1 ? 's' : '') + ' max par période' : 'sans limite'} · validation ${r.validationManuelle ? 'par vous' : 'automatique'}${r.affiliationActive ? '' : ' · <b>parrainage désactivé</b>'}</span><a class="btn blanc petit" href="#/reglages">Modifier</a></div>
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
        <button class="btn gros" type="submit">Enregistrer les réglages</button>
        <button class="btn blanc" type="button" data-act="reset">Remettre la démo à zéro</button>
      </div>
    </form>`;
}

// ---------- programmes (pour toutes les familles) ----------
const tousNiveaux = (sel) => CYCLES.map((c) => `<optgroup label="${c.nom}">${c.niveaux.map(([n, l]) => `<option value="${n}" ${n === sel ? 'selected' : ''}>${l}</option>`).join('')}</optgroup>`).join('');
function choixMatiere(niveau, m) {
  const mats = D.matieresDuNiveau(niveau);
  return mats.includes(m) ? m : mats[0];
}
function pageProgrammes(q) {
  const n = q.get('n') || 'PS'; const mats = D.matieresDuNiveau(n); const m = choixMatiere(n, q.get('m'));
  const os = D.objectifsCatalogue().filter((o) => o.niveau === n && o.matiere === m);
  const themes = [...new Set(os.map((o) => o.theme))];
  const M = D.matieresCatalogue();
  return `<header class="entre"><div><span class="muted">Le programme proposé à toutes les familles</span><h1>Programmes</h1></div><a class="btn blanc petit" href="#/matieres">Matières</a></header>
    <div class="ligne"><select class="entree" data-change="niveau" style="max-width:240px">${tousNiveaux(n)}</select>
      ${mats.map((x) => `<a class="choix" href="#/programmes?n=${n}&m=${x}" aria-pressed="${x === m}"><i class="point" style="background:${M[x].couleur}"></i>${esc(M[x].nom)}</a>`).join('') || '<span class="muted">Aucune matière pour ce cycle. Ajoutez-en dans « Matières ».</span>'}</div>
    ${m ? `<div class="ligne"><a class="btn petit" href="#/objectif/nouveau?n=${n}&m=${m}">${ic('plus', 18)} Ajouter un objectif</a><a class="btn blanc petit" href="#/importer?n=${n}&m=${m}">Importer un PDF ou une liste</a><span class="small muted">${os.length} objectif${os.length > 1 ? 's' : ''} en ${esc(M[m].nom)}, ${esc(nomNiveau(n))}</span></div>
    <section class="carte" style="gap:4px">${themes.length ? themes.map((t) => `<div class="theme">${esc(t)}</div>${os.filter((o) => o.theme === t).map((o) => `<div class="entre" style="padding:10px 12px;border-radius:12px;background:var(--fond)"><span><strong>${esc(o.titre)}</strong><br><span class="small muted">${o.exos.length} exercice${o.exos.length > 1 ? 's' : ''}</span></span><span class="ligne" style="flex-wrap:nowrap"><a class="lien" href="#/objectif/${o.id}">Modifier</a><button class="lien" type="button" data-act="suppr-obj" data-id="${o.id}" style="color:var(--rouge-t)">Supprimer</button></span></div>`).join('')}`).join('') : '<p class="muted">Pas encore d\'objectif ici. Ajoutez-en un ou importez un PDF Eduscol.</p>'}</section>` : ''}`;
}
function pageObjectif(id, q) {
  const o = id === 'nouveau' ? null : D.objectifsCatalogue().find((x) => x.id === id);
  const n = o ? o.niveau : (q.get('n') || 'PS'); const m = o ? o.matiere : choixMatiere(n, q.get('m'));
  const M = D.matieresCatalogue();
  const themes = [...new Set(D.objectifsCatalogue().filter((x) => x.matiere === m).map((x) => x.theme))];
  return `<a class="retour" href="#/programmes?n=${n}&m=${m}">${ic('retour', 18)} Programmes</a><h1>${o ? 'Modifier l\'objectif' : 'Nouvel objectif'}</h1>
    <form class="carte" data-form="objectif" data-id="${o ? o.id : ''}" style="max-width:760px">
      <div class="g2" style="gap:10px"><label class="champ"><span>Niveau</span><select class="entree" name="niveau">${tousNiveaux(n)}</select></label>
        <label class="champ"><span>Matière</span><select class="entree" name="matiere">${Object.keys(M).map((x) => `<option value="${x}" ${x === m ? 'selected' : ''}>${esc(M[x].long)}</option>`).join('')}</select></label></div>
      <label class="champ"><span>Thème (pour regrouper)</span><input class="entree" name="theme" list="themes" value="${esc(o ? o.theme : '')}" placeholder="ex. Enrichir son vocabulaire"><datalist id="themes">${themes.map((t) => `<option value="${esc(t)}">`).join('')}</datalist></label>
      <label class="champ"><span>Objectif</span><input class="entree" name="titre" value="${esc(o ? o.titre : '')}" required></label>
      <label class="champ"><span>Les cartes : une ligne = une carte d'exercice (ex. « 2 × 7 », ou une consigne)</span><textarea class="entree" name="exos" rows="8" required>${esc(o ? o.exos.map((x) => x.t).join('\n') : '')}</textarea></label>
      <button class="lien" type="button" data-act="remplir-table" style="align-self:flex-start">Remplir avec une table (× ou +)</button>
      <div class="erreur" data-erreur hidden></div>
      <button class="btn" type="submit">${o ? 'Enregistrer' : 'Ajouter'}</button></form>`;
}
function pageImport(q) {
  const n = q.get('n') || 'PS'; const m = choixMatiere(n, q.get('m')); const M = D.matieresCatalogue();
  const tete = `<a class="retour" href="#/programmes?n=${n}&m=${m}">${ic('retour', 18)} Programmes</a><h1>Importer un PDF ou une liste</h1>
    <p class="muted">Pour toutes les familles. Un PDF Eduscol avec du texte, ou une liste collée. Chaque ligne gardée devient un objectif ; ajoutez ensuite ses exercices dans « Modifier ».</p>`;
  if (importLignes) return tete + `<form class="carte" data-form="import-valider" style="max-width:900px">
      <div class="entre"><h2>${importLignes.length} lignes trouvées</h2><span class="ligne"><button class="lien" type="button" data-act="import-tout" data-v="1">Tout cocher</button><button class="lien" type="button" data-act="import-tout" data-v="0">Tout décocher</button></span></div>
      <div class="g2" style="gap:10px;grid-template-columns:repeat(3,minmax(0,1fr))"><label class="champ"><span>Niveau</span><select class="entree" name="niveau">${tousNiveaux(n)}</select></label>
        <label class="champ"><span>Matière</span><select class="entree" name="matiere">${Object.keys(M).map((x) => `<option value="${x}" ${x === m ? 'selected' : ''}>${esc(M[x].long)}</option>`).join('')}</select></label>
        <label class="champ"><span>Thème</span><input class="entree" name="theme" placeholder="ex. Articuler distinctement"></label></div>
      <div class="pile" style="gap:6px">${importLignes.map((l, i) => `<label class="ligne" style="flex-wrap:nowrap;align-items:flex-start;padding:6px 8px;border-radius:10px;background:${l.ok ? 'var(--fond)' : 'transparent'}"><input type="checkbox" name="ok" value="${i}" ${l.ok ? 'checked' : ''} style="width:20px;height:20px;margin-top:10px"><textarea class="entree" name="t${i}" rows="2" style="min-height:0;font-size:14px">${esc(l.t)}</textarea></label>`).join('')}</div>
      <div class="erreur" data-erreur hidden></div>
      <div class="ligne"><button class="btn" type="submit">Ajouter les lignes cochées</button><button class="btn blanc" type="button" data-act="import-annuler">Recommencer</button></div></form>`;
  return tete + `<div class="g2" style="max-width:900px">
    <form class="carte" data-form="import-pdf"><h2>Un PDF</h2><p class="small muted">Par exemple une annexe du programme sur Eduscol.</p><input class="entree" type="file" name="pdf" accept="application/pdf" required style="padding:10px;height:auto"><div class="erreur" data-erreur hidden></div><button class="btn" type="submit">Lire le PDF</button></form>
    <form class="carte" data-form="import-texte"><h2>Une liste collée</h2><p class="small muted">Un objectif par ligne.</p><textarea class="entree" name="texte" rows="6" required></textarea><div class="erreur" data-erreur hidden></div><button class="btn" type="submit">Lire la liste</button></form></div>`;
}
function pageMatieres() {
  const M = D.matieresCatalogue();
  const cyc = (id, sel) => CYCLES.map((c) => `<label class="ligne" style="gap:4px;font-size:13px"><input type="checkbox" name="cycles" value="${c.id}" ${sel.includes(c.id) ? 'checked' : ''}>${c.nom.replace('Cycle ', 'C')}</label>`).join('');
  return `<a class="retour" href="#/programmes">${ic('retour', 18)} Programmes</a><h1>Matières</h1>
    <p class="muted">Les matières proposées aux familles, et les cycles où elles apparaissent. Les familles peuvent aussi créer leurs propres matières chez elles.</p>
    <div class="pile">${Object.entries(M).map(([id, m]) => `<form class="carte" data-form="matiere" data-id="${id}" style="padding:14px 16px"><div class="ligne" style="flex-wrap:wrap;gap:12px">
      <input type="color" name="couleur" value="${esc(m.couleur)}" aria-label="Couleur" style="width:42px;height:42px;border:1px solid var(--bord-f);border-radius:10px;padding:3px;background:#fff">
      <input class="entree" name="nom" value="${esc(m.long)}" style="flex:1;min-width:200px">
      <input class="entree" name="description" value="${esc(m.description || '')}" placeholder="Présentation courte (affichée aux parents)" style="flex-basis:100%">
      <span class="ligne" style="gap:10px">${cyc(id, m.cycles)}</span>
      <span class="small muted">${D.objectifsCatalogue().filter((o) => o.matiere === id).length} objectifs</span>
      <button class="btn blanc petit" type="submit">Enregistrer</button><button class="lien" type="button" data-act="suppr-matiere" data-id="${id}" style="color:var(--rouge-t)">Supprimer</button></div></form>`).join('')}</div>
    <form class="carte" data-form="nouvelle-matiere" style="max-width:760px"><h2>Ajouter une matière</h2>
      <div class="ligne" style="gap:12px"><input type="color" name="couleur" value="#0EA5E9" aria-label="Couleur" style="width:46px;height:46px;border:1px solid var(--bord-f);border-radius:12px;padding:4px;background:#fff"><input class="entree" name="nom" required placeholder="ex. Anglais, Arabe, Sciences" style="flex:1;min-width:200px"></div>
      <div class="ligne" style="gap:14px"><span class="small muted">Cycles :</span>${cyc('', ['c1', 'c2', 'c3', 'c4'])}</div>
      <button class="btn" type="submit">Ajouter</button></form>`;
}

const ACT = {
  'remplir-table'(el) {
    const n = Number(prompt('Table de combien ? (ex. 7)')); if (!n) return;
    const op = confirm('OK = multiplication (×), Annuler = addition (+)') ? '×' : '+';
    const ta = el.closest('form').querySelector('[name=exos]');
    const l = Array.from({ length: 10 }, (_, i) => n + ' ' + op + ' ' + (i + 1)).join('\n');
    ta.value = ta.value.trim() ? ta.value.trim() + '\n' + l : l;
  },
  aller(el) { aller(el.dataset.h); },
  fermer() { D.fermerTour(); rendre(); },
  reset() { if (confirm('Remettre toute la démo à zéro ?')) { D.toutEffacer(); D.ouvrirTour('demo'); derniersCodes = []; aller('#/'); } },
  'voir-mdp'(el) { const s = el.parentElement.querySelector('[data-mdp]'); const vis = el.textContent === 'Masquer'; s.textContent = vis ? '••••••••' : el.dataset.m; s.style.letterSpacing = vis ? '.15em' : '0'; el.textContent = vis ? 'Afficher' : 'Masquer'; },
  drive(el) { const f = D.famille(el.dataset.id); D.majFamille(f.id, { drive: !f.drive }); toast(f.drive ? 'Drive connecté (simulé)' : 'Drive déconnecté'); rendre(); },
  duree(el) { const { q } = route(); q.set('d', el.dataset.d); const form = el.closest('form'); if (form) { const fam = form.querySelector('[name=famille]').value; if (fam) q.set('famille', fam); } aller('#/cles?' + q.toString()); },
  copier(el) { copier(el.dataset.t); },
  revoquer(el) { if (confirm('Annuler cette clé ? Elle ne pourra plus être utilisée.')) { D.revoquer(el.dataset.c); rendre(); } },
  accorder(el) { D.accorder(el.dataset.id); toast('Récompense accordée : la clé est ajoutée à son compte'); rendre(); },
  refuser(el) { D.refuser(el.dataset.id); rendre(); },
  'suppr-obj'(el) { if (confirm('Supprimer cet objectif pour toutes les familles ?')) { D.supprimerObjectifCatalogue(el.dataset.id); rendre(); } },
  'suppr-matiere'(el) { if (confirm('Supprimer cette matière et tous ses objectifs, pour toutes les familles ?')) { D.supprimerMatiere(el.dataset.id); rendre(); } },
  'import-tout'(el) { importLignes.forEach((l) => { l.ok = el.dataset.v === '1'; }); rendre(); },
  'import-annuler'() { importLignes = null; rendre(); },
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
  objectif(fd, form) {
    const exos = String(fd.get('exos') || '').split('\n').map((x) => x.trim()).filter(Boolean);
    if (!exos.length) throw new Error('Ajoutez au moins un exercice.');
    const d = { niveau: fd.get('niveau'), matiere: fd.get('matiere'), theme: String(fd.get('theme') || '').trim() || 'Général', titre: String(fd.get('titre') || '').trim(), exos };
    if (form.dataset.id) D.majObjectifCatalogue(form.dataset.id, d); else D.ajouterObjectifCatalogue(d);
    toast('Objectif enregistré'); aller('#/programmes?n=' + d.niveau + '&m=' + d.matiere);
  },
  async 'import-pdf'(fd, form) {
    const fichier = fd.get('pdf'); if (!fichier || !fichier.size) throw new Error('Choisissez un fichier PDF.');
    const bt = form.querySelector('button[type=submit]'); bt.disabled = true; bt.textContent = 'Lecture en cours…';
    try { const l = nettoyer(await lignesDuPdf(fichier)); if (!l.length) throw new Error('Aucun texte trouvé dans ce PDF.'); importLignes = l.slice(0, 300).map((t) => ({ t, ok: t.length <= 160 })); rendre(); }
    catch (err) { bt.disabled = false; bt.textContent = 'Lire le PDF'; throw err; }
  },
  'import-texte'(fd) { const l = nettoyer(String(fd.get('texte') || '').split('\n')); if (!l.length) throw new Error('Aucune ligne utilisable.'); importLignes = l.map((t) => ({ t, ok: true })); rendre(); },
  'import-valider'(fd) {
    const garder = fd.getAll('ok').map(Number).map((i) => String(fd.get('t' + i) || '').trim()).filter(Boolean);
    if (!garder.length) throw new Error('Cochez au moins une ligne.');
    const n = fd.get('niveau'), m = fd.get('matiere'), th = String(fd.get('theme') || '').trim() || 'Importé';
    for (const t of garder) D.ajouterObjectifCatalogue({ niveau: n, matiere: m, theme: th, titre: t, exos: ['Vérifiez ensemble : ' + t] });
    importLignes = null; toast(garder.length + ' objectifs ajoutés'); aller('#/programmes?n=' + n + '&m=' + m);
  },
  matiere(fd, form) { D.majMatiere(form.dataset.id, { nom: String(fd.get('nom') || '').trim(), couleur: fd.get('couleur'), cycles: fd.getAll('cycles'), description: String(fd.get('description') || '').trim() }); toast('Matière enregistrée'); rendre(); },
  'nouvelle-matiere'(fd) { const nom = String(fd.get('nom') || '').trim(); if (!nom) throw new Error('Nom ?'); D.ajouterMatiere({ nom, couleur: fd.get('couleur'), cycles: fd.getAll('cycles') }); toast('Matière ajoutée'); rendre(); },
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
  if (ev.target.dataset.change === 'niveau') aller('#/programmes?n=' + ev.target.value);
  if (importLignes && ev.target.name === 'ok') { importLignes[Number(ev.target.value)].ok = ev.target.checked; ev.target.closest('label').style.background = ev.target.checked ? 'var(--fond)' : 'transparent'; }
});
window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#/cles')) derniersCodes = []; rendre(); });
window.addEventListener('storage', () => { D.recharger(); rendre(); });
rendre();
