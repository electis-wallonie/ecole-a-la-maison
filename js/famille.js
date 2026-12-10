// App de la famille : landing, inscription, clé, connexion, choix Parent / Enfant,
// espace enfant, espace parent et vue spectateur. Routage par « # ».
import * as D from './store.js?v=18';
import { CYCLES, nomNiveau, cycleDe } from './programme.js?v=18';
import { esc, logo, ic, etoile, toast, copier, lireAVoixHaute, avatar, lignesDuPdf, nettoyer } from './ui.js?v=18';

const M = (id) => D.matiere(id, D.session() ? D.famille(D.session().fid) : null);

const $app = document.getElementById('app');
let pin = '';
let recents = [];
let carteOuverte = null; // { o, x } : carte d'exercice ouverte dans la fenêtre
let nbEnfants = 0; // nombre d'enfants choisi à l'installation
let importLignes = null; // lignes lues dans un PDF ou une liste collée, en attente de relecture

// ---------- routage ----------
function route() {
  const [chemin, qs] = location.hash.replace(/^#\/?/, '').split('?');
  return { p: chemin.split('/').filter(Boolean), q: new URLSearchParams(qs || '') };
}
const aller = (h) => { if (location.hash === h) rendre(); else location.hash = h; };
const sess = () => D.session();
const fam = () => { const s = sess(); return s ? D.famille(s.fid) : null; };
function enfantCourant() {
  const f = fam(); if (!f) return null; const s = sess();
  return f.enfants.find((e) => e.id === s.eid) || f.enfants[0];
}
function majSession(champs) { D.ouvrirSession({ ...(sess() || {}), ...champs }); }

function rendre() {
  const { p, q } = route();
  const r = D.reglages();
  document.title = r.nomApp;
  const f = fam();
  const publique = ['', 'inscription', 'connexion', 's'];
  const tete = p[0] || '';
  if (!publique.includes(tete) && !f) return aller('#/connexion');
  if (['profil', 'qui', 'e', 'pin', 'p', 'installation'].includes(tete) && !D.acces(f.id).actif) return aller('#/cle');
  if (['profil', 'qui', 'e', 'pin', 'p'].includes(tete) && (!f.installe || !f.enfants.length)) return aller('#/installation');
  if (tete === 'p' && sess().profil !== 'parent') return aller('#/pin');
  if (tete === 'e' && sess().profil !== 'enfant') return aller('#/qui');
  let html;
  switch (tete) {
    case '': html = landing(); break;
    case 'inscription': html = inscription(q); break;
    case 'connexion': html = connexion(); break;
    case 'cle': html = pageCle(q); break;
    case 'installation': html = installation(Number(q.get('etape') || 1)); break;
    case 'profil': html = profil(); break;
    case 'qui': html = qui(); break;
    case 'pin': html = pagePin(); break;
    case 'e': html = espaceEnfant(p, q); break;
    case 'p': html = espaceParent(p, q); break;
    case 's': html = spectateur(p[1]); break;
    default: html = landing();
  }
  $app.innerHTML = barreDemo() + html;
  window.scrollTo(0, 0);
  const auto = $app.querySelector('[autofocus]'); if (auto) auto.focus({ preventScroll: true });
  $app.querySelectorAll('.onglets a[aria-current=page]').forEach((x) => { const n = x.parentNode; n.scrollLeft = x.offsetLeft - n.offsetLeft - 90; });
}

function barreDemo() {
  return `<div class="demo-bar"><span>Démo (version 18) : les données restent sur cet appareil.</span><a href="tour/">Ouvrir la tour</a><button type="button" data-act="exporter">Sauvegarder</button><button type="button" data-act="reset">Tout remettre à zéro</button></div>`;
}

// ---------- public ----------
function landing() {
  const r = D.reglages();
  return `<div class="landing">
    <div class="entre"><div class="ligne">${logo(36)}<strong>${esc(r.nomApp)}</strong></div>
      <div class="ligne"><a class="btn blanc petit" href="#/connexion">Se connecter</a><a class="btn jaune petit cache-tel" href="#/inscription">Créer mon compte</a></div></div>
    <div class="g2-12" style="align-items:center;gap:48px">
      <div class="pile" style="gap:20px">
        <span class="tag">Programmes officiels · de la petite section à la 3e</span>
        <h1 class="accroche">10 minutes par jour pour suivre votre enfant, pas à pas.</h1>
        <p class="lead">Chaque jour, un exercice tiré du programme de l'Éducation nationale. Votre enfant le fait dans son espace, vous vérifiez dans le vôtre, et vous voyez tout de suite ce qui coince.</p>
        <div class="ligne"><a class="btn jaune gros" href="#/inscription">Créer mon compte</a><a class="btn blanc gros" href="#comment">Comment ça marche</a></div>
      </div>
      <div class="tarif">
        <span class="small" style="color:#EEF2FF;font-weight:600">Abonnement famille</span>
        <div class="ligne" style="align-items:baseline"><span class="prix">${esc(r.prix)}</span><span style="color:#EEF2FF">${esc(r.prixDetail)}</span></div>
        <div class="pile" style="gap:8px"><span>✓ Tous vos enfants, tous les niveaux</span><span>✓ Un espace parent et un espace enfant</span><span>✓ Sauvegarde sur votre Google Drive</span></div>
        ${r.affiliationActive ? `<div class="bandeau" style="color:var(--encre)"><strong>Parrainez ${r.seuil} famille${r.seuil > 1 ? 's' : ''} : ${Number(r.recompenseMois) === 12 ? 'l\'année suivante est offerte' : offert(Number(r.recompenseMois))}.</strong></div>` : ''}
      </div>
    </div>
    <div id="comment" class="g3">
      ${[['1', 'Un défi par jour', 'Tiré au hasard dans le niveau de votre enfant, ou choisi par vous.'], ['2', 'L\'enfant le fait, vous vérifiez', 'Il appuie sur « J\'ai fini », vous dites « Réussi » ou « Pas encore ».'], ['3', 'Les lacunes ressortent', 'Ce qui coince remonte tout seul. Tout l\'historique est gardé.']]
        .map(([n, t, d]) => `<div class="ligne" style="align-items:flex-start;flex-wrap:nowrap"><span class="num">${n}</span><div><strong>${t}</strong><p class="muted small">${d}</p></div></div>`).join('')}
    </div>
    <div class="encart-demo">
      <strong>Pour tester la démo</strong>
      <span>Parent déjà inscrit : identifiant <b>karim</b>, mot de passe <b>demo</b>, code parent <b>1234</b>.</span>
      <span>Nouvelle inscription parrainée par Karim : <a href="#/inscription?parrain=karim">lien d'invitation de Karim</a>.</span>
      <span>La tour : <a href="tour/">tour/</a>, clé d'administration <b>demo</b>. C'est là qu'on génère les clés.</span>
      <span>Vue spectateur (lecture seule) : <a href="#/s/mamie-k7p2">lien de Mamie</a>.</span>
    </div>
  </div>`;
}
const heureTexte = (h) => { const [a, b] = String(h || '18:00').split(':'); return Number(a) + ' h' + (b && b !== '00' ? ' ' + b : ''); };
const offert = (m) => (m === 12 ? 'année offerte' : m % 12 === 0 ? (m / 12) + ' ans offerts' : m + ' mois offerts');
const dureeTexte = (m) => (m % 12 === 0 ? (m / 12 === 1 ? '1 an' : m / 12 + ' ans') : m + ' mois');

function optionsNiveaux(sel) {
  return CYCLES.map((c) => `<optgroup label="${c.nom} · ${c.groupe}">${c.niveaux.map(([n, l]) => `<option value="${n}" ${n === sel ? 'selected' : ''}>${l}</option>`).join('')}</optgroup>`).join('');
}

function inscription(q) {
  const r = D.reglages();
  const parrain = (q.get('parrain') || '').toLowerCase();
  const pf = parrain && D.famille(parrain);
  return `<div class="page"><div class="col large">
    <a class="retour" href="#/">${ic('retour', 18)} Retour</a>
    <span class="small" style="color:var(--bleu-f);font-weight:700">Étape 1 sur 2</span>
    <h1>Créer votre compte</h1>
    ${pf ? `<div class="bandeau bleu"><span><strong>${esc(pf.prenom)}</strong> vous invite. Son code est déjà rempli en bas.</span></div>` : ''}
    <form class="pile" data-form="inscription" novalidate>
      <div class="g2"><label class="champ"><span>Prénom</span><input class="entree" name="prenom" required autocomplete="given-name"></label>
        <label class="champ"><span>Nom</span><input class="entree" name="nom" required autocomplete="family-name"></label></div>
      <label class="champ"><span>Téléphone (WhatsApp)</span><input class="entree" name="tel" type="tel" required></label>
      <label class="champ"><span>Gmail réservé à l'app (pour la sauvegarde)</span><input class="entree" name="gmail" type="email" required placeholder="famille.nom.ecole@gmail.com"></label>
      <div class="g2"><label class="champ"><span>Identifiant (c'est aussi votre code de parrainage)</span><input class="entree" name="id" data-check="id" required autocapitalize="none" placeholder="ex. karim"><span class="aide" data-aide="id"></span></label>
        <label class="champ"><span>Mot de passe</span><input class="entree" name="mdp" type="password" required minlength="4"></label></div>
      ${r.affiliationActive ? `<label class="champ"><span>Code de parrainage (facultatif)</span><input class="entree ${pf ? 'ok' : ''}" name="parrain" data-check="parrain" value="${esc(parrain)}" autocapitalize="none"><span class="aide ${pf ? 'ok' : ''}" data-aide="parrain">${pf ? '✓ Parrain trouvé : ' + esc(pf.prenom) : ''}</span></label>` : ''}
      <div class="erreur" data-erreur hidden></div>
      <button class="btn gros plein" type="submit">Créer mon compte</button>
      <p class="small muted center">Ensuite, vous nous écrivez sur WhatsApp pour régler l'abonnement et recevoir votre clé. Vos enfants, vous les ajoutez juste après, à la première installation.</p>
    </form>
  </div></div>`;
}

function connexion() {
  return `<div class="page"><div class="col">
    <div class="center" style="padding-top:12px">${logo(72)}</div>
    <h1 class="center">Bon retour !</h1>
    <p class="muted center">Connectez-vous avec l'identifiant de la famille.</p>
    <form class="pile" data-form="connexion">
      <label class="champ"><span>Identifiant</span><input class="entree" name="id" autocapitalize="none" autocomplete="username" required autofocus></label>
      <label class="champ"><span>Mot de passe</span><input class="entree" name="mdp" type="password" autocomplete="current-password" required></label>
      <div class="erreur" data-erreur hidden></div>
      <button class="btn gros plein" type="submit">Se connecter</button>
    </form>
    <p class="small muted center">Pas encore de compte ? <a href="#/inscription">Créer un compte</a></p>
    <div class="encart-demo"><strong>Démo</strong><button class="btn blanc petit" type="button" data-act="demo-karim">Se connecter comme Karim (code parent 1234)</button></div>
  </div></div>`;
}

function pageCle(q) {
  const f = fam(); const r = D.reglages(); const a = D.acces(f.id);
  const nouveau = q.get('nouveau') === '1';
  const ok = q.get('ok');
  if (ok) {
    const k = D.cles().find((x) => x.code === ok);
    return `<div class="page"><div class="col">
      <div class="center" style="padding-top:20px"><span class="rondicone" style="background:var(--vert);color:#fff;margin:0 auto">${ic('coche', 44, 2.6)}</span></div>
      <h1 class="center">C'est activé !</h1>
      <div class="bandeau vert"><span><strong>Clé valide</strong><br>Du ${D.dateLongue(k.du)} au ${D.dateLongue(k.au)}</span></div>
      <a class="btn gros plein" href="${fam().installe ? '#/profil' : '#/installation'}">${fam().installe ? 'Continuer' : 'Installer mon espace'}</a>
    </div></div>`;
  }
  const msg = encodeURIComponent(`Bonjour, je viens de m'inscrire sur ${r.nomApp} (identifiant : ${f.id}). Je souhaite recevoir ma clé d'accès.`);
  return `<div class="page"><div class="col">
    ${a.actif ? `<a class="retour" href="#/p/compte">${ic('retour', 18)} Compte</a>` : `<span class="small" style="color:var(--bleu-f);font-weight:700">Étape 2 sur 2</span>`}
    ${nouveau ? `<div class="bandeau vert"><span><strong>Votre compte est créé, ${esc(f.prenom)}.</strong><br>Écrivez-nous sur WhatsApp pour régler l'abonnement : on vous envoie votre clé.</span></div>` : ''}
    ${!a.actif && !a.jamais ? `<div class="bandeau orange"><span>Votre accès s'est terminé le ${D.dateLongue(a.jusqu)}. Entrez une nouvelle clé pour continuer.</span></div>` : ''}
    <h1>Entrez votre clé d'accès</h1>
    <p class="muted">Vous la recevez sur WhatsApp après votre paiement.</p>
    <form class="pile" data-form="cle">
      <label class="champ"><span>Clé</span><input class="entree cle" name="cle" placeholder="${esc(r.prefixe)}-XXXX-XXXX-XXXX" autocapitalize="characters" autocomplete="off" required autofocus></label>
      <div class="erreur" data-erreur hidden></div>
      <button class="btn gros plein" type="submit">Activer</button>
    </form>
    <a class="btn blanc plein" href="https://wa.me/${esc(r.whatsapp)}?text=${msg}" target="_blank" rel="noopener">Pas encore de clé ? Écrivez-nous sur WhatsApp</a>
    <div class="encart-demo"><strong>Démo</strong><span>Ouvrez <a href="tour/" target="_blank">la tour</a> (clé <b>demo</b>), allez dans Familles, ouvrez « ${esc(f.prenom)} ${esc(f.nom)} » puis « Générer une clé ». Collez-la ici.</span></div>
    <button class="lien" type="button" data-act="deconnexion">Se déconnecter</button>
  </div></div>`;
}

// ---------- première installation ----------
function etapes(n) { return `<div class="etapes">${[1, 2, 3, 4].map((k) => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</div><span class="small" style="color:var(--bleu-f);font-weight:700">Étape ${n} sur 4</span>`; }
function installation(n) {
  const f = fam();
  if (n === 1) return `<div class="page"><div class="col">${etapes(1)}
    <h1>Bienvenue, ${esc(f.prenom)} !</h1><p class="muted">Quatre petites étapes et votre espace est prêt.</p>
    <form class="pile" data-form="inst-pin">
      <label class="champ"><span>Choisissez un code parent à 4 chiffres</span><input class="entree cle" name="pin" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" value="${esc(f.pin)}" required autofocus placeholder="••••"></label>
      <p class="small muted">Il sert à revenir dans l'espace parent quand l'enfant a fini. Votre enfant ne doit pas le connaître.</p>
      <div class="erreur" data-erreur hidden></div>
      <button class="btn gros plein" type="submit">Continuer</button></form></div></div>`;
  if (n === 2) {
    const nb = nbEnfants || Math.max(1, f.enfants.length);
    const lignes = Array.from({ length: nb }, (_, i) => f.enfants[i] || { id: '', prenom: '', niveau: 'CP', age: '' });
    return `<div class="page"><div class="col large">${etapes(2)}
    <a class="retour" href="#/installation?etape=1">${ic('retour', 18)} Retour</a>
    <h1>Vos enfants</h1><p class="muted">Combien d'enfants, leur prénom, leur âge et leur classe. Vous pourrez en ajouter ou en retirer à tout moment.</p>
    <div class="ligne" role="group" aria-label="Nombre d'enfants">${[1, 2, 3, 4, 5, 6, 7, 8].map((k) => `<button class="choix" type="button" data-act="nb-enfants" data-n="${k}" aria-pressed="${k === nb}" style="min-width:48px;justify-content:center">${k}</button>`).join('')}<button class="choix" type="button" data-act="nb-enfants" data-n="${nb + 1}" aria-label="Un de plus">+</button></div>
    <form class="pile" data-form="inst-enfants">
      ${lignes.map((e, i) => `<section class="carte"><div class="entre"><strong>Enfant ${i + 1}</strong>${nb > 1 ? `<button class="lien" type="button" data-act="nb-moins" data-i="${i}" style="color:var(--rouge-t)">Retirer</button>` : ''}</div>
        <input type="hidden" name="id" value="${esc(e.id)}">
        <div class="trois-champs"><label class="champ"><span>Prénom</span><input class="entree" name="prenom" value="${esc(e.prenom)}" required ${i === 0 && !e.prenom ? 'autofocus' : ''}></label>
          <label class="champ"><span>Âge</span><input class="entree" name="age" type="number" min="2" max="18" inputmode="numeric" value="${esc(e.age || '')}" data-change="age" placeholder="ans"></label>
          <label class="champ"><span>Classe</span><select class="entree" name="niveau">${optionsNiveaux(e.niveau)}</select></label></div></section>`).join('')}
      <div class="erreur" data-erreur hidden></div>
      <button class="btn gros plein" type="submit">Continuer</button></form>
  </div></div>`;
  }
  if (n === 4) return `<div class="page"><div class="col large">${etapes(4)}
    <h1>C'est prêt !</h1>
    <div class="pile" style="gap:10px">${f.enfants.map((e) => { const st = D.objectifsDe(e); const ex = st.reduce((t, o) => t + o.exos.length, 0);
      return `<section class="carte" style="flex-direction:row;align-items:center;gap:12px">${avatar(e.prenom, 42)}<div><strong>${esc(e.prenom)} · ${esc(nomNiveau(e.niveau))}</strong><div class="small muted">${e.programme === 'perso' ? 'Partir de zéro : vous créez vos matières et vos chapitres dans « Ma progression ».' : `Programme de l'Éducation nationale : ${e.matieres.length} matières, ${st.length} chapitres, ${ex} exercices.`}</div></div></section>`; }).join('')}</div>
    <section class="bandeau bleu"><span><strong>L'app est entièrement modulable</strong><br><span class="small">Vous pourrez à tout moment ajouter, renommer ou supprimer des matières, des chapitres et des exercices, importer un document, ou changer de classe : dans « Ma progression » et dans « Modifier » sur la carte de l'enfant.</span></span></section>
    <a class="btn gros plein" href="#/profil">Commencer</a>
  </div></div>`;
  const options = (e) => { const os = D.objectifsCatalogue().filter((o) => o.niveau === e.niveau); const ex = os.reduce((t, o) => t + o.exos.length, 0);
    return [['officiel', 'Le programme de l\'Éducation nationale', `Tout le programme de ${nomNiveau(e.niveau)}, prêt à l'emploi : ${D.matieresDuNiveau(e.niveau).length} matières, ${os.length} chapitres, ${ex} exercices. Conseillé.`],
      ['perso', 'Partir de zéro', 'Vous créez vous-même vos matières, vos chapitres et vos exercices.'], ['import', 'Importer un document', 'Un PDF ou une liste : la progression de l\'école, une fiche…']]; };
  return `<div class="page"><div class="col large">${etapes(3)}
    <a class="retour" href="#/installation?etape=2">${ic('retour', 18)} Retour</a>
    <h1>Le programme de chaque enfant</h1><p class="muted">Avec notre programme, tout le programme de l'Éducation nationale de cette année est déjà là. Vous pourrez toujours ajouter ou modifier des matières à votre façon.</p>
    <form class="pile" data-form="inst-programme">
    ${f.enfants.map((e) => `<section class="carte"><div class="ligne">${avatar(e.prenom, 36)}<div><strong>${esc(e.prenom)}</strong><div class="small muted">${esc(nomNiveau(e.niveau))}</div></div></div>
      <div class="pile" style="gap:8px">${options(e).map(([v, t, d]) => `<label class="choix-prog"><input type="radio" name="prog-${e.id}" value="${v}" ${(e.programme || 'officiel') === v ? 'checked' : ''}><span><strong>${t}</strong><br><span class="small muted">${d}</span></span></label>`).join('')}</div>
    </section>`).join('')}
    <button class="btn gros plein" type="submit">Terminer</button></form>
  </div></div>`;
}

// ---------- import d'un document (PDF ou liste) ----------
function importer(q) {
  const f = fam(); const e = f.enfants.find((x) => x.id === q.get('e')) || enfantCourant();
  const m = q.get('m') && e.matieres.includes(q.get('m')) ? q.get('m') : e.matieres[0] || '';
  const tete = `<a class="retour" href="#/p/progres${m ? '?m=' + m : ''}">${ic('retour', 18)} Programme</a><h1>Importer un programme</h1>
    <ol class="etapes-imp"><li ${!importLignes ? 'class="ici"' : ''}>Le document</li><li ${importLignes ? 'class="ici"' : ''}>Vous relisez</li><li>Vous rangez</li></ol>`;
  if (importLignes) {
    const n = importLignes.filter((l) => l.ok).length;
    const chap = m ? D.objectifsDe(e).filter((o) => o.matiere === m && D.statut(e, o) !== 'masque') : [];
    return tete + `<form class="pile" data-form="import-valider" data-e="${e.id}" style="max-width:820px">
      <section class="carte"><div class="entre"><h2>1. Gardez les bonnes lignes</h2><span class="ligne"><button class="lien" type="button" data-act="import-tout" data-v="1">Tout cocher</button><button class="lien" type="button" data-act="import-tout" data-v="0">Tout décocher</button></span></div>
      <p class="small muted">${importLignes.length} ligne(s) trouvée(s). Décochez ce qui ne sert pas, corrigez le texte si besoin.</p>
      <div class="pile" style="gap:6px;max-height:46vh;overflow:auto">${importLignes.map((l, i) => `<label class="ligne" style="flex-wrap:nowrap;align-items:flex-start;padding:8px 10px;border-radius:10px;background:${l.ok ? 'var(--fond)' : 'transparent'}"><input type="checkbox" name="ok" value="${i}" ${l.ok ? 'checked' : ''} style="width:20px;height:20px;margin-top:10px"><textarea class="entree" name="t${i}" rows="2" style="min-height:0;font-size:14px">${esc(l.t)}</textarea></label>`).join('')}</div></section>
      <section class="carte"><h2>2. Dans quelle matière ?</h2>
        <div class="ligne">${e.matieres.map((x) => `<label class="choix-radio"><input type="radio" name="matiere" value="${x}" ${x === m ? 'checked' : ''} data-change="imp-mat"><span><i class="point" style="background:${M(x).couleur}"></i>${esc(M(x).nom)}</span></label>`).join('')}
        <label class="choix-radio"><input type="radio" name="matiere" value="__nouvelle" ${!m ? 'checked' : ''}><span>+ Nouvelle matière</span></label></div>
        <input class="entree" name="nouvelle" placeholder="Nom de la nouvelle matière (ex. Coran)"></section>
      <section class="carte"><h2>3. Comment les ranger ?</h2>
        <label class="choix-radio large"><input type="radio" name="mode" value="chapitres" checked><span><strong>Chaque ligne devient un chapitre</strong><small>Idéal pour une liste d'objectifs du programme. Vous ajouterez les cartes ensuite.</small></span></label>
        <label class="choix-radio large"><input type="radio" name="mode" value="un"><span><strong>Toutes les lignes deviennent les cartes d'un nouveau chapitre</strong><small>Idéal pour une liste d'exercices.</small></span></label>
        <input class="entree" name="titre" placeholder="Nom du nouveau chapitre (ex. Les tables)">
        ${chap.length ? `<label class="choix-radio large"><input type="radio" name="mode" value="existant"><span><strong>Les ajouter comme cartes à un chapitre existant</strong><small>Pour compléter ce que vous avez déjà.</small></span></label>
        <select class="entree" name="chapitre">${chap.map((o) => `<option value="${o.id}">${esc(o.titre)}</option>`).join('')}</select>` : ''}</section>
      <div class="erreur" data-erreur hidden></div>
      <div class="ligne"><button class="btn" type="submit">Ajouter (${n} ligne${n > 1 ? 's' : ''})</button><button class="btn blanc" type="button" data-act="import-annuler">Recommencer</button></div></form>`;
  }
  return tete + `<p class="muted" style="max-width:760px">Pour ${esc(e.prenom)}. Donnez le programme de l'école, une liste d'objectifs ou d'exercices : l'app en fait une liste, vous gardez ce qui compte. Vous pourrez toujours compléter à la main.</p>
    <div class="g2" style="max-width:900px">
    <form class="carte" data-form="import-pdf" data-e="${e.id}"><h2>${ic('partager', 20, 2)} Un PDF</h2><p class="small muted">Programme officiel, fiche de l'école, cahier… (un document avec du texte, pas une photo).</p>
      <label class="depot"><input type="file" name="pdf" accept="application/pdf" required data-change="nom-fichier"><span data-nom>Toucher ici pour choisir le PDF</span></label>
      <div class="erreur" data-erreur hidden></div><button class="btn" type="submit">Lire le PDF</button></form>
    <form class="carte" data-form="import-texte" data-e="${e.id}"><h2>${ic('crayon', 20, 2)} Une liste collée</h2><p class="small muted">Copiée d'un mail, d'un site ou tapée : une ligne = un élément.</p>
      <textarea class="entree" name="texte" rows="6" required placeholder="Connaître les jours de la semaine&#10;Compter jusqu'à 20&#10;Écrire son prénom en attaché"></textarea>
      <div class="erreur" data-erreur hidden></div><button class="btn" type="submit">Lire la liste</button></form></div>`;
}

function profil() {
  const f = fam();
  return `<div class="page"><div class="col large" style="padding-top:24px">
    <h1 class="center">Qui utilise l'app ?</h1>
    <p class="muted center">Famille ${esc(f.nom)} · vous pourrez changer à tout moment.</p>
    <div class="tuiles">
      <button class="tuile" type="button" data-act="profil-parent"><span class="rondicone" style="background:var(--doux);color:var(--bleu)">${ic('enfant', 40, 1.8)}</span>Parent<small>Suivre et vérifier</small></button>
      <button class="tuile jaune" type="button" data-act="profil-enfant"><span class="rondicone" style="background:var(--jaune);color:var(--encre)">${etoile(44)}</span>Enfant<small>Faire mes défis</small></button>
    </div>
    <button class="lien" type="button" data-act="deconnexion" style="align-self:center">Se déconnecter</button>
  </div></div>`;
}

function qui() {
  const f = fam();
  return `<div class="page"><div class="col large" style="padding-top:24px">
    <a class="retour" href="#/profil">${ic('retour', 18)} Retour</a>
    <h1 class="center">Qui travaille aujourd'hui ?</h1>
    <div class="tuiles">${f.enfants.map((e) => `<button class="tuile" type="button" data-act="choisir-enfant" data-id="${e.id}">${avatar(e.prenom, 96)}${esc(e.prenom)}<small>${esc(nomNiveau(e.niveau))}</small></button>`).join('')}</div>
  </div></div>`;
}

function pagePin() {
  return `<div class="page"><div class="col">
    <a class="retour" href="${sess()?.profil === 'enfant' ? '#/e' : '#/profil'}">${ic('retour', 18)} Retour</a>
    <div class="center">${ic('cadenas', 36)}</div>
    <h1 class="center">Espace parent</h1>
    <p class="muted center">Tapez le code parent à 4 chiffres.</p>
    <div class="pins" aria-label="${pin.length} chiffres saisis">${[0, 1, 2, 3].map((i) => `<i class="${i < pin.length ? 'on' : ''}"></i>`).join('')}</div>
    <div class="erreur center" data-erreur hidden>Ce n'est pas le bon code.</div>
    <div class="pave">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((k) => k === '' ? '<span></span>' : `<button type="button" data-act="pin" data-k="${k}" aria-label="${k === '⌫' ? 'Effacer' : k}">${k}</button>`).join('')}</div>
  </div></div>`;
}

// ---------- espace enfant ----------
function espaceEnfant(p, q) {
  const f = fam(); const e = enfantCourant(); const sv = D.suivi(e.id);
  const tete = `<header class="enfant-haut"><div class="ligne">${avatar(e.prenom, 52)}<div><div style="font-size:20px;font-weight:800">Salut ${esc(e.prenom)} !</div><div class="muted small">${esc(nomNiveau(e.niveau))}</div></div></div>
    <div class="ligne">${D.prefs(f).enfantEtoiles !== false ? `<span class="etoiles">${etoile(20)} ${sv.etoiles}</span>` : ''}<a class="rond" href="#/pin" aria-label="Espace parent">${ic('cadenas')}</a></div></header>`;
  if (p[1] === 'mission') return tete + mission(e, p[2], Number(q.get('i') || -1));
  if (p[1] === 'bravo') return tete + bravo(e, Number(q.get('n') || 1));
  if (p[1] === 'matiere') return tete + matiereEnfant(e, p[2]);
  const o = D.epreuveDuJour(f, e);
  const debut = lundi();
  const jours = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((l, i) => { const d = D.ajouterJours(debut, i); const fait = D.joursTravailles(e.id).has(d); return `<div class="center" style="display:flex;flex-direction:column;align-items:center;gap:2px">${etoile(30, fait)}<span class="small muted">${l}</span></div>`; }).join('');
  const tuiles = e.matieres.map((m) => { const mm = M(m); const n = D.objectifsDe(e).filter((x) => x.matiere === m).reduce((a, x) => a + x.exos.filter((y) => sv.exos[y.id]?.etat === 'ok').length, 0);
    return `<button type="button" data-act="aller" data-h="#/e/matiere/${m}" style="background:${mm.couleur};${mm.couleur === '#F59E0B' ? 'color:var(--encre)' : ''}">${esc(mm.nom)}<small>${n} étoile${n > 1 ? 's' : ''}</small></button>`; }).join('');
  let carte;
  if (!o) carte = `<section class="mission"><h1>Tout est fait, bravo !</h1><p>Demande à papa ou maman une nouvelle mission.</p></section>`;
  else {
    const faits = o.exos.filter((x) => sv.exos[x.id]?.etat === 'ok' || sv.aVerifier.some((y) => y.exo === x.id)).length;
    carte = `<section class="mission"><span style="font-weight:600;color:#EEF2FF">Ta mission du jour</span><h1>${esc(o.titre)}</h1>
      <div class="ligne">${o.exos.map((x, i) => `<i style="width:14px;height:14px;border-radius:50%;display:inline-block;background:${i < faits ? 'var(--jaune)' : 'rgba(255,255,255,.35)'}"></i>`).join('')}<span class="small" style="color:#EEF2FF">${o.exos.length} petit${o.exos.length > 1 ? 's' : ''} défi${o.exos.length > 1 ? 's' : ''}</span></div>
      <button class="btn-go" type="button" data-act="aller" data-h="#/e/mission/${o.id}">${faits >= o.exos.length ? 'Recommencer' : 'C\'est parti !'}</button></section>`;
  }
  return tete + `<main class="page" style="min-height:0"><div class="col xl"><div class="g2">${carte}
    <div class="pile">${D.prefs(f).enfantEtoiles !== false ? `<section class="carte"><h2>Mes étoiles cette semaine</h2><div class="jours">${jours}</div></section>` : ''}${D.prefs(f).enfantChoixLibre !== false ? `<div class="tuiles-mat">${tuiles}</div>` : ''}</div></div></div></main>`;
}
function lundi() { const d = new Date(); const j = (d.getDay() + 6) % 7; d.setDate(d.getDate() - j); return D.jour(d); }

function matiereEnfant(e, m) {
  const liste = D.objectifsDe(e).filter((o) => o.matiere === m && !['valide', 'masque'].includes(D.statut(e, o)));
  return `<main class="page"><div class="col large"><a class="retour" href="#/e">${ic('retour', 18)} Retour</a><h1>${esc(M(m).nom)}</h1>
    ${liste.length ? liste.map((o) => `<button class="btn blanc gros plein" style="justify-content:flex-start;text-align:left;white-space:normal;line-height:1.3;height:auto;min-height:56px;padding-top:12px;padding-bottom:12px" type="button" data-act="aller" data-h="#/e/mission/${o.id}">${etoile(24)} ${esc(o.titre)}</button>`).join('') : '<p class="muted">Tout est fait ici, bravo !</p>'}
  </div></main>`;
}

function mission(e, oid, i) {
  const o = D.objectif(e, oid); const sv = D.suivi(e.id);
  if (!o) return '<main class="page"><p>Mission introuvable.</p></main>';
  if (i < 0) { i = o.exos.findIndex((x) => sv.exos[x.id]?.etat !== 'ok' && !sv.aVerifier.some((y) => y.exo === x.id)); if (i < 0) i = 0; }
  const ex = o.exos[i];
  return `<main class="page"><div class="col large" style="gap:20px">
    <div class="entre"><a class="retour" href="#/e">${ic('retour', 18)} Retour</a>
      <div class="ligne">${o.exos.map((x, k) => `<i style="width:14px;height:14px;border-radius:50%;display:inline-block;background:${k < i ? 'var(--jaune)' : k === i ? 'var(--bleu)' : 'var(--bord-f)'}"></i>`).join('')}</div></div>
    <p class="center muted" style="font-weight:600">${esc(o.titre)} · défi ${i + 1} sur ${o.exos.length}</p>
    <p class="consigne">${esc(ex.t)}</p>
    ${D.prefs(fam()).enfantLecture === false ? '' : `<button class="btn blanc gros" type="button" data-act="lire" data-t="${esc(ex.t)}" style="align-self:center;border:2px solid var(--bleu);color:var(--bleu-f);border-radius:999px">${ic('son', 22, 2)} Écouter la consigne</button>`}
    <button class="btn-go" type="button" data-act="fini" data-o="${o.id}" data-i="${i}">J'ai fini !</button>
    <button class="lien" type="button" data-act="aide" data-o="${o.id}" data-i="${i}" style="align-self:center;color:var(--gris);font-size:16px">Je n'y arrive pas</button>
  </div></main>`;
}
function bravo(e, n) {
  return `<main class="page"><div class="col center" style="align-items:center;gap:18px;padding-top:20px">
    ${etoile(140)}<h1 style="font-size:38px;font-weight:800">Bravo ${esc(e.prenom)} !</h1>
    ${D.prefs(fam()).enfantEtoiles !== false ? `<span class="etoiles" style="font-size:18px">+ ${n} étoile${n > 1 ? 's' : ''}</span>` : ''}
    <p class="muted" style="font-size:17px">Papa ou maman va regarder ton travail.</p>
    <a class="btn gros plein" href="#/e">Retour à mes missions</a></div></main>`;
}

// ---------- espace parent ----------
function coque(actif, contenu) {
  const f = fam(); const e = enfantCourant();
  const nb = f.enfants.reduce((a, x) => a + D.suivi(x.id).aVerifier.length, 0);
  // Deux onglets (choix d'Oss) : École (les enfants, et dans chaque enfant Aujourd'hui / Progrès) et Compte.
  // Une autre brique (ex. « Religion et Coran ») viendrait ici comme un onglet de plus.
  const items = [['ecole', 'École', '#/p', 'ecole', nb], ['compte', 'Compte', '#/p/compte', 'compte']];
  const nav = (cls) => items.map(([id, l, h, icn, n]) => `<a class="${cls}" href="${h}" ${id === actif ? 'aria-current="page"' : ''}>${ic(icn, cls === 'nav' ? 20 : 22)}<span>${esc(l)}</span>${n && cls === 'nav' ? `<span class="pastille">${n}</span>` : ''}</a>`).join('');
  const a = D.acces(f.id);
  return `<div class="shell"><nav class="side" aria-label="Navigation"><div class="marque">${logo(34)}<span>${esc(D.reglages().nomApp)}</span></div>${nav('nav')}
    <div class="side-bas"><a class="nav" href="#/qui" data-act="vers-enfant" style="border:1px dashed var(--bord-f);color:var(--bleu-f)">${ic('bascule')} Passer en mode enfant</a>
      <div class="ligne" style="padding:12px;border:1px solid var(--bord);border-radius:10px">${avatar(f.prenom, 32)}<div><div style="font-weight:600;font-size:14px">${esc(f.prenom)} · parent</div><div class="small muted">${a.actif ? 'Actif · ' + a.jours + ' jours' : 'Accès terminé'}</div></div></div></div></nav>
    <main class="main">${contenu}</main><nav class="tabbar" aria-label="Navigation">${nav('')}</nav></div>${fenetre()}`;
}
// En-tête des pages d'un enfant : retour École, l'enfant (Modifier), puis Aujourd'hui | Progrès
function teteEnfant() {
  const e = enfantCourant();
  return `<a class="retour" href="#/p">${ic('retour', 18)} École</a>
    <header class="entre"><div class="ligne" style="flex-wrap:nowrap">${avatar(e.prenom, 46)}<div><h1>${esc(e.prenom)}</h1><span class="small muted">${esc(nomNiveau(e.niveau))}</span></div></div>
      <button class="btn blanc petit" type="button" data-act="feuille" data-type="enfant" data-id="${e.id}">Modifier</button></header>`;
}

// Onglet École : les enfants en haut, chacun avec Session du jour, Aujourd'hui et Progrès
function ecole() {
  const f = fam();
  const cartes = f.enfants.map((e) => {
    const sv = D.suivi(e.id); const n = sv.aVerifier.length; const fait = !!D.seanceDuJour(e.id);
    const os = D.objectifsDe(e).filter((o) => e.matieres.includes(o.matiere) && D.statut(e, o) !== 'masque'); const v = os.filter((o) => D.statut(e, o) === 'valide').length;
    return `<section class="carte carte-enfant">
      <div class="entre"><div class="ligne" style="flex-wrap:nowrap">${avatar(e.prenom, 48)}<div><strong style="font-size:19px">${esc(e.prenom)}</strong><br><span class="small muted">${esc(nomNiveau(e.niveau))} · ${e.matieres.length} matière${e.matieres.length > 1 ? 's' : ''}</span></div></div>
        <button class="btn blanc petit" type="button" data-act="feuille" data-type="enfant" data-id="${e.id}">Modifier</button></div>
      ${e.annee && e.annee !== D.anneeEnCours() ? (() => { const suiv = D.niveauSuivant(e.niveau); return `<div class="bandeau-annee"><strong>Nouvelle année ${esc(D.anneeEnCours())}</strong><span class="small">${suiv ? `${esc(e.prenom)} passe en ${esc(nomNiveau(suiv))} ? Son programme sera celui de ${esc(nomNiveau(suiv))}. L'année ${esc(e.annee)} reste dans l'historique.` : `L'année ${esc(e.annee)} reste dans l'historique.`}</span>
        <span class="ligne" style="gap:8px">${suiv ? `<button class="btn petit" type="button" data-act="annee-monter" data-id="${e.id}">Passer en ${esc(nomNiveau(suiv))}</button>` : ''}<button class="btn blanc petit" type="button" data-act="annee-rester" data-id="${e.id}">${suiv ? 'Rester en ' + esc(nomNiveau(e.niveau)) : 'Continuer'}</button></span></div>`; })() : ''}
      <a class="bandeau-action jaune" href="#/p/seance?e=${e.id}"><span class="rond-i" style="background:var(--encre);color:var(--jaune)">${ic('coche', 22, 2.6)}</span><span style="flex:1"><strong>${fait ? 'Session du jour · continuer' : 'Faire la session du jour'}</strong><small>L'app vous propose un exercice dans la matière choisie</small></span>${CHEVRON}</a>
      ${n ? `<a class="puce-verif" href="#/p/verifier?e=${e.id}">${n} défi${n > 1 ? 's' : ''} à vérifier</a>` : ''}
      <a class="bandeau-action blanc" href="#/p/progres?e=${e.id}"><span class="rond-i" style="background:var(--doux);color:var(--bleu)">${ic('progres', 24)}</span><span style="flex:1"><strong>Ma progression</strong><small class="muted">${v} chapitre${v > 1 ? 's' : ''} validé${v > 1 ? 's' : ''} sur ${os.length} · vous choisissez matière, chapitre et exercice</small></span>${CHEVRON}</a>
      </section>`;
  }).join('');
  return `<header class="entre"><div><span class="muted">Bonjour ${esc(f.prenom)}</span><h1>École</h1></div><a class="rond cache-ordi" href="#/qui" data-act="vers-enfant" aria-label="Passer en mode enfant">${ic('bascule')}</a></header>
    <div class="grille-enfants">${cartes}<button class="carte carte-ajout" type="button" data-act="feuille" data-type="enfant-nouveau">${ic('plus', 22)} Ajouter un enfant</button></div>`;
}

function espaceParent(p, q) {
  const qe = q.get('e'); if (qe && qe !== sess().eid && fam().enfants.some((x) => x.id === qe)) majSession({ eid: qe });
  switch (p[1]) {
    case 'jour': case 'seance': return coque('ecole', seance());
    case 'proposer': return coque('ecole', proposer(p[2], q));
    case 'exo': return coque('ecole', exercice(p[2], p[3], q));
    case 'verifier': return coque('ecole', verifier());
    case 'faire': { const e = enfantCourant(); const o = D.objectif(e, p[2]); const sv = D.suivi(e.id); const x = o && (o.exos.find((y) => etatExo(sv, y) !== 'ok') || o.exos[0]); return coque('ecole', x ? exercice(o.id, x.id, q) : '<p>Ce chapitre n\'a pas encore d\'exercice.</p>'); }
    case 'enfant': return coque('ecole', p[2] === 'reglages' ? reglagesEnfant() : ficheEnfant());
    case 'historique': return coque('ecole', historique());
    case 'acquis': return coque('ecole', acquis());
    case 'programme': return coque('compte', programmeNiveaux(q));
    case 'matieres': case 'progres': return coque('ecole', progres(q));
    case 'objectif': return coque('ecole', detailObjectif(p[2]));
    case 'ajouter': return coque('ecole', ajouterObjectif(q));
    case 'importer': return coque('ecole', importer(q));
    case 'compte': return coque('compte', compte());
    case 'reglages': return coque('compte', reglagesParent());
    default: return coque('ecole', ecole());
  }
}

function rappelRdv(f, e) {
  // Le rendez-vous choisi par le parent (objectif : « passer du temps avec son enfant suivant un planning choisi »)
  const pf = f.preferences; const j = ((new Date().getDay() + 6) % 7) + 1;
  if (!pf.jours.includes(j)) return '';
  const fait = !!D.seanceDuJour(e.id) || D.joursTravailles(e.id).has(D.jour());
  if (fait) return `<div class="bandeau vert"><span>✓ Session du jour faite avec ${esc(e.prenom)}.</span><a class="lien" href="#/p/seance">Modifier</a></div>`;
  const h = new Date(); const [hh, mm] = pf.heure.split(':').map(Number); const passe = h.getHours() * 60 + h.getMinutes() >= hh * 60 + mm;
  return `<div class="bandeau${passe ? '' : ' bleu'}"><span><strong>${passe ? 'C\'est l\'heure du rendez-vous' : 'Rendez-vous aujourd\'hui à ' + esc(heureTexte(pf.heure))}</strong><br><span class="small">Session du jour avec ${esc(e.prenom)}</span></span><a class="btn sombre petit" href="#/p/seance">Commencer</a></div>`;
}
function verifier() {
  const f = fam(); const e = enfantCourant(); const sv = D.suivi(e.id);
  const x = sv.aVerifier[0];
  if (!x) {
    const v = recents.splice(0);
    return `<div class="pile" style="max-width:600px;margin:0 auto;width:100%;align-items:center;text-align:center;padding-top:40px">
      <span class="rondicone" style="background:var(--vert);color:#fff">${ic('coche', 44, 2.6)}</span>
      <h1>${v.length ? 'Objectif validé' + (v.length > 1 ? 's' : '') : 'Tout est vérifié'}</h1>
      ${v.map((t) => `<span class="puce info" style="font-size:14px">${esc(t)}</span>`).join('')}
      <p class="muted">${v.length ? esc(e.prenom) + ' a réussi tous les exercices. Bravo à vous deux.' : 'Les exercices « Pas encore » seront reproposés.'}</p>
      <a class="btn gros plein" href="#/p/seance">Retour à la session du jour</a></div>`;
  }
  const o = D.objectif(e, x.objectif); const ex = o.exos.find((y) => y.id === x.exo);
  const h = new Date(x.le); const heure = h.getHours() + ' h ' + String(h.getMinutes()).padStart(2, '0');
  return `<div class="pile" style="max-width:600px;margin:0 auto;width:100%">
    <div class="entre"><a class="retour" href="#/p/seance">${ic('retour', 18)} Session du jour</a><span class="muted">${sv.aVerifier.length} à vérifier</span></div>
    <span class="small muted" style="font-weight:600">${esc(M(o.matiere).nom)} · ${esc(nomNiveau(o.niveau))}</span>
    <h1>${esc(o.titre)}</h1>
    <section class="carte"><span class="small" style="color:var(--bleu-f);font-weight:700">Exercice ${o.exos.indexOf(ex) + 1} sur ${o.exos.length}</span>
      <p style="font-size:19px;font-weight:500">${esc(ex.t)}</p>
      <div class="bandeau" style="padding:10px 12px"><span class="small" style="color:var(--jaune-t)">${esc(e.prenom)} a terminé le ${D.dateCourte(x.le)} à ${heure}.</span></div></section>
    <p class="small muted center">Refaites-le ensemble si besoin. « Pas encore » le fera revenir plus tard.</p>
    <div class="ligne" style="flex-wrap:nowrap"><button class="btn blanc gros" style="flex:1" type="button" data-act="verif" data-ok="0">Pas encore</button><button class="btn gros" style="flex:1.4" type="button" data-act="verif" data-ok="1">Réussi</button></div>
  </div>`;
}

function ficheEnfant() {
  // Même chemin que la page d'une classe dans l'app mosquée : ① infos + session ② 4 boutons ③ Axe de travail / Remarques
  const e = enfantCourant(); const sv = D.suivi(e.id); const f = fam();
  const der = (sv.seances || [])[0]; const auj = D.seanceDuJour(e.id);
  const enCours = D.objectifsDe(e).filter((o) => D.statut(e, o) === 'encours').slice(0, 3);
  return `<a class="retour" href="#/p/seance">${ic('retour', 18)} Session du jour</a>
    <section class="hero" style="background:var(--encre)"><div class="entre" style="align-items:flex-start"><div class="ligne" style="flex-wrap:nowrap">${avatar(e.prenom, 56)}<div><h1 style="color:#fff">${esc(e.prenom)}</h1><span class="small">${esc(nomNiveau(e.niveau))} · ${esc(cycleDe(e.niveau).nom)} · ${e.matieres.length} matière${e.matieres.length > 1 ? 's' : ''}</span></div></div></div>
      <span class="small">${der ? 'Dernière session : ' + D.dateCourte(der.le) + (der.duree ? ' · ' + der.duree + ' min' : '') : 'Aucune session pour l\'instant'}</span>
      <a class="btn jaune gros" href="#/p/seance">${ic('coche', 22, 2.4)} ${auj ? 'Reprendre la session du jour' : 'Faire la session du jour'}</a></section>
    <div class="g2" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:10px">
      <a class="btn blanc" href="#/p/enfant/reglages" style="white-space:normal;text-align:center;font-size:14px;padding:6px 10px;line-height:1.25">Changer de niveau scolaire</a>
      <a class="btn blanc" href="#/p/enfant/reglages#matieres" style="white-space:normal;text-align:center;font-size:14px;padding:6px 10px;line-height:1.25">Modifier la liste des matières</a>
      <a class="btn blanc" href="#/p/historique" style="white-space:normal;text-align:center;font-size:14px;padding:6px 10px;line-height:1.25">Historique des sessions</a>
      <a class="btn blanc" href="#/p/acquis" style="white-space:normal;text-align:center;font-size:14px;padding:6px 10px;line-height:1.25">Validation des acquis</a>
    </div>
    <div class="g2"><div class="pile">
      <section class="carte" style="background:var(--jaune-d);border-color:var(--jaune-d)"><form class="pile" data-form="axe"><label class="champ"><span style="color:var(--jaune-t)">Axe de travail</span><textarea class="entree" name="axe">${esc(sv.axe)}</textarea></label><label class="champ"><span style="color:var(--jaune-t)">Remarques</span><textarea class="entree" name="remarques">${esc(sv.remarques)}</textarea></label><button class="btn blanc petit" type="submit" style="align-self:flex-start">Enregistrer</button></form></section>
      ${enCours.length ? `<section class="carte"><h2>En cours</h2>${enCours.map((o) => `<a class="obj" href="#/p/progres?m=${o.matiere}&o=${o.id}"><span class="statut encours">•</span><span><strong>${esc(o.titre)}</strong><br><span class="small muted">${esc(M(o.matiere).nom)}</span></span></a>`).join('')}</section>` : ''}
    </div><div class="pile">
      <section class="carte"><div class="entre"><h2>Ses matières</h2><a class="lien" href="#/p/enfant/reglages#matieres">Modifier</a></div>
        ${e.matieres.map((m) => { const os = D.objectifsDe(e).filter((x) => x.matiere === m && D.statut(e, x) !== 'masque'); const v = os.filter((x) => D.statut(e, x) === 'valide').length;
          return `<a class="obj" href="#/p/progres?m=${m}" style="align-items:center"><i class="point" style="background:${M(m).couleur};width:14px;height:14px"></i><span style="flex:1"><strong>${esc(M(m).nom)}</strong><br><span class="small muted">${v} chapitre${v > 1 ? 's' : ''} validé${v > 1 ? 's' : ''} sur ${os.length}</span></span><span class="muted">›</span></a>`; }).join('')}</section>
    </div></div>`;
}
function reglagesEnfant() {
  const e = enfantCourant(); const f = fam();
  const possibles = D.matieresPossibles(e, f);
  return `<a class="retour" href="#/p/seance">${ic('retour', 18)} ${esc(e.prenom)}</a><h1>Niveau, programme et matières</h1>
    <div class="g2"><div class="pile">
      <section class="carte"><h2>Niveau scolaire</h2><form class="ligne" data-form="niveau" style="flex-wrap:nowrap"><select class="entree" name="niveau">${optionsNiveaux(e.niveau)}</select><button class="btn petit" type="submit">Changer</button></form></section>
      <section class="carte"><h2>Programme</h2>
        <div class="seg" role="group" aria-label="Programme">${[['officiel', 'Programme officiel'], ['perso', 'Mes objectifs seulement']].map(([v, l]) => `<button type="button" data-act="programme" data-v="${v}" aria-pressed="${(e.programme || 'officiel') === v}">${l}</button>`).join('')}</div>
        <p class="small muted">${(e.programme || 'officiel') === 'officiel' ? 'Les objectifs officiels de son niveau, plus ceux que vous ajoutez.' : 'Seulement les objectifs que vous avez ajoutés ou importés.'}</p>
        <div class="ligne"><a class="btn blanc petit" href="#/p/progres">${ic('crayon', 18)} Gérer le programme</a><a class="btn blanc petit" href="#/p/importer?e=${e.id}">Importer un document</a></div></section>
      <section class="carte" id="matieres"><h2>Matières suivies</h2><form class="pile" data-form="matieres" style="gap:8px">${possibles.map((m) => `<label class="entre" style="font-size:15px"><span class="ligne"><input type="checkbox" name="m" value="${m}" ${e.matieres.includes(m) ? 'checked' : ''} style="width:20px;height:20px"><i class="point" style="background:${M(m).couleur}"></i>${esc(M(m).long)}${M(m).perso ? ' <span class="puce jaune">À vous</span>' : ''}</span>${M(m).perso ? `<button class="lien" type="button" data-act="suppr-matiere" data-id="${m}" style="color:var(--rouge-t)">Supprimer</button>` : ''}</label>`).join('')}<button class="btn blanc petit" type="submit" style="align-self:flex-start">Enregistrer la liste</button></form>
        <form class="ligne" data-form="matiere-perso" style="flex-wrap:nowrap;border-top:1px solid #EEF1F8;padding-top:12px"><input class="entree" name="nom" placeholder="Créer une matière (ex. Arabe, Anglais, Piano)" required><input type="color" name="couleur" value="#0EA5E9" aria-label="Couleur" style="width:46px;height:46px;border:1px solid var(--bord-f);border-radius:12px;padding:4px;background:#fff;flex-shrink:0"><button class="btn petit" type="submit">Créer</button></form>
        <p class="small muted">Une matière que vous créez sert à tous vos enfants. Ajoutez-y vos objectifs avec « Ajouter un objectif » ou « Importer un document ».</p></section>
    </div></div>`;
}
function historique() {
  const e = enfantCourant(); const sv = D.suivi(e.id);
  const jours = [...new Set([...(sv.seances || []).map((x) => x.le), ...sv.sessions.map((x) => x.le)])].sort().reverse();
  return `<a class="retour" href="#/p/seance">${ic('retour', 18)} ${esc(e.prenom)}</a><h1>Historique des sessions</h1>
    ${(e.archives || []).length ? `<section class="carte"><h2>Années précédentes</h2>${e.archives.slice().reverse().map((x) => `<div class="entre small"><strong>${esc(x.annee)} · ${esc(nomNiveau(x.niveau))}</strong><span class="muted">${x.valides} chapitre${x.valides > 1 ? 's' : ''} validé${x.valides > 1 ? 's' : ''} sur ${x.chapitres} · ${x.exos} exercices · ${x.seances} sessions</span></div>`).join('')}</section>` : ''}
    ${jours.length ? jours.map((d) => { const se = (sv.seances || []).find((x) => x.le === d); const ex = sv.sessions.filter((x) => x.le === d);
      const ok = ex.reduce((a, x) => a + x.ok, 0), non = ex.reduce((a, x) => a + x.non, 0);
      const mats = se ? Object.entries(se.matieres).filter(([, v]) => v === 'oui').map(([m]) => M(m).nom) : [];
      return `<section class="carte" style="gap:8px"><div class="entre"><strong>${D.dateLongue(d)}</strong>${se && se.duree ? `<span class="puce info">${se.duree} min${se.prevu ? ' / ' + se.prevu + ' prévues' : ''}</span>` : ''}</div>
        ${mats.length ? `<div class="ligne" style="gap:6px">${mats.map((n) => `<span class="puce ok">✓ ${esc(n)}</span>`).join('')}</div>` : ''}
        ${ex.length ? `<span class="small muted">${ex.map((x) => esc(D.objectif(e, x.objectif)?.titre || '')).join(' · ')} — ${ok} réussi${ok > 1 ? 's' : ''}${non ? ', ' + non + ' pas encore' : ''}</span>` : ''}
        ${se && se.note ? `<p class="small">${esc(se.note)}</p>` : ''}</section>`; }).join('') : '<p class="muted">Aucune session pour l\'instant.</p>'}`;
}
function acquis() {
  const e = enfantCourant(); const sv = D.suivi(e.id);
  const fin = (o) => o.exos.map((x) => sv.exos[x.id]?.fin || sv.exos[x.id]?.le || '').sort().slice(-1)[0];
  return `<a class="retour" href="#/p/seance">${ic('retour', 18)} ${esc(e.prenom)}</a><h1>Validation des acquis</h1>
    <div class="g2">${e.matieres.map((m) => { const os = D.objectifsDe(e).filter((x) => x.matiere === m && D.statut(e, x) !== 'masque'); const v = os.filter((x) => D.statut(e, x) === 'valide');
      const cartes = os.reduce((a, o) => a + o.exos.length, 0), cok = os.reduce((a, o) => a + o.exos.filter((x) => sv.exos[x.id]?.etat === 'ok').length, 0);
      return `<section class="carte"><div class="entre"><h2 class="ligne" style="gap:8px"><i class="point" style="background:${M(m).couleur}"></i>${esc(M(m).nom)}</h2><a class="lien" href="#/p/progres?m=${m}">Ouvrir</a></div>
        <div class="kv"><span class="muted">Chapitres validés</span><strong>${v.length} / ${os.length}</strong></div><div class="kv"><span class="muted">Cartes validées</span><strong>${cok} / ${cartes}</strong></div>
        <div class="barre"><i style="width:${cartes ? Math.round(cok / cartes * 100) : 0}%;background:${M(m).couleur}"></i></div>
        ${v.map((o) => `<div class="entre small"><span>✓ ${esc(o.titre)}</span><span class="muted">${D.dateCourte(fin(o))}</span></div>`).join('')}</section>`; }).join('')}</div>`;
}
const prevuDefaut = (e) => ((D.suivi(e.id).seances || []).find((y) => y.prevu) || {}).prevu || 10;
function seance() {
  // Chemin aidé par l'app (choix d'Oss) : on choisit la matière, l'app propose tout de suite un exercice.
  const f = fam(); const e = enfantCourant(); const sv = D.suivi(e.id); const a = D.acces(f.id);
  const d = D.seanceDuJour(e.id) || { matieres: {}, duree: '', note: '' };
  const debut = lundi();
  const jours = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((l, i) => { const j = D.ajouterJours(debut, i); const fait = D.joursTravailles(e.id).has(j); return `<span class="${fait ? 'fait' : j === D.jour() ? 'auj' : ''}">${l}</span>`; }).join('');
  return `<a class="retour" href="#/p">${ic('retour', 18)} École</a>
    <div><span class="muted">${D.dateLongue(D.jour())} · ${esc(e.prenom)}</span><h1>Session du jour</h1></div>
    ${rappelRdv(f, e)}
    ${a.bientot ? `<a class="bandeau orange" href="#/p/compte" style="text-decoration:none"><span>Votre accès se termine dans ${a.jours} jour${a.jours > 1 ? 's' : ''}.</span><strong>Voir</strong></a>` : ''}
    ${sv.aVerifier.length ? `<a class="bandeau-verif" href="#/p/verifier"><span><strong>${esc(e.prenom)} a fini ${sv.aVerifier.length} défi${sv.aVerifier.length > 1 ? 's' : ''}</strong><small>À vérifier ensemble</small></span><span class="btn jaune petit">Vérifier</span></a>` : ''}
    ${minuteur(e)}
    ${!d.depart && d.cumul ? `<div class="bilan-temps">${ic('horloge', 22, 2.2)}<span>Aujourd'hui : ${Math.max(1, Math.round(d.cumul / 60))} min passée${Math.round(d.cumul / 60) > 1 ? 's' : ''}<small>${d.prevu || 10} min prévues · gardé dans l'historique</small></span></div>` : ''}
    <section class="carte" style="max-width:760px;gap:10px"><div class="ligne" style="gap:8px">${ic('horloge', 20, 2.2)}<h2>Combien de temps aujourd'hui ?</h2></div>
      <div class="choix-duree">${[5, 10, 15, 20].map((v) => `<button type="button" data-act="prevu" data-v="${v}" aria-pressed="${(d.prevu || prevuDefaut(e)) === v}">${v} min</button>`).join('')}</div>
      <span class="small muted">Le minuteur démarre quand vous touchez une matière. Modifiable à chaque session.</span></section>
    <form class="pile" data-form="seance" style="max-width:760px">
      <h2>Quelle matière aujourd'hui ?</h2>
      <div class="pile" style="gap:10px">${e.matieres.map((m) => { const v = d.matieres[m] || '';
        const enC = D.objectifsDe(e).find((o) => o.matiere === m && D.statut(e, o) === 'encours');
        return `<div class="rang carte-pile" style="flex-direction:row;align-items:center;gap:10px;padding:10px 10px 10px 14px"><a href="#/p/proposer/${m}" style="display:flex;align-items:center;gap:10px;flex:1;min-width:0;text-decoration:none;color:inherit"><i class="point" style="background:${M(m).couleur};width:14px;height:14px"></i><span style="min-width:0"><strong style="font-size:16px">${esc(M(m).nom)}</strong><br><span class="small muted">${enC ? 'En cours : ' + esc(enC.titre) : 'Toucher pour un exercice'}</span></span></a>
          <span class="seg" role="group" aria-label="${esc(M(m).nom)}" style="flex-shrink:0"><button type="button" data-act="seance-m" data-m="${m}" data-v="oui" aria-pressed="${v === 'oui'}" aria-label="Travaillée aujourd'hui">✓</button><button type="button" data-act="seance-m" data-m="${m}" data-v="non" aria-pressed="${v === 'non'}" aria-label="Pas aujourd'hui">—</button></span>
          <input type="hidden" name="m-${m}" value="${v}"></div>`; }).join('')}</div>
      <p class="small muted">Touchez une matière : l'app vous propose tout de suite un exercice. ✓ travaillée aujourd'hui · — pas aujourd'hui.</p>
      <div><label class="champ"><span>Note</span><input class="entree" name="note" value="${esc(d.note)}" placeholder="ex. très concentré"></label></div>
      <button class="btn gros plein" type="submit">Enregistrer la session</button></form>
    <section class="carte" style="max-width:760px"><div class="entre"><h2>Cette semaine</h2><span class="small muted">Rendez-vous à ${esc(heureTexte(f.preferences.heure))}</span></div><div class="jours">${jours}</div></section>
    <p class="ligne small" style="gap:8px;font-weight:600"><a class="lien" href="#/p/historique">Historique</a><span class="muted">·</span><a class="lien" href="#/p/acquis">Acquis</a><span class="muted">·</span><a class="lien" href="#/p/enfant">Axe de travail</a></p>`;
}

// Minuteur (choix d'Oss) : décompte à partir de la durée choisie, purement informatif
const mmss = (sec) => { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
function minuteur(e) {
  const d = D.seanceDuJour(e.id); if (!d || !d.depart) return '';
  const total = (d.prevu || 10) * 60; const fin = d.depart + (total - (d.cumul || 0)) * 1000;
  return `<div class="minuteur" role="timer" data-minuteur data-fin="${fin}" data-total="${total}" data-prevu="${d.prevu || 10}">${ic('horloge', 22, 2.2)}<span style="flex:1;min-width:0"><span class="m-t">Session du jour · ${d.prevu || 10} min</span><span class="m-b"><i></i></span></span><strong class="m-r">${mmss((fin - Date.now()) / 1000)}</strong></div>`;
}
function tictac() {
  document.querySelectorAll('[data-minuteur]').forEach((el) => {
    const reste = (Number(el.dataset.fin) - Date.now()) / 1000; const total = Number(el.dataset.total);
    el.querySelector('.m-r').textContent = mmss(reste);
    el.querySelector('.m-b i').style.width = Math.max(0, Math.min(100, reste / total * 100)) + '%';
    const fini = reste <= 0; el.classList.toggle('fini', fini);
    el.querySelector('.m-t').textContent = fini ? `Les ${el.dataset.prevu} minutes sont passées` : `Session du jour · ${el.dataset.prevu} min`;
  });
}
setInterval(tictac, 1000);

// L'app tire au hasard un exercice pas encore validé dans la matière (de préférence dans un chapitre en cours)
function tirer(e, m, sauf) {
  const sv = D.suivi(e.id); const cands = [];
  for (const o of chapitresDe(e, m)) for (const x of o.exos) if (etatExo(sv, x) !== 'ok' && x.id !== sauf) cands.push([o, x]);
  const enCours = cands.filter(([o]) => etatChapitre(e, o) === 'c');
  const pool = enCours.length ? enCours : cands;
  return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
}
function proposer(m, q) {
  const e = enfantCourant(); if (!e.matieres.includes(m)) return seance();
  D.demarrerMinuteur(e.id);
  let o = q.get('o') && D.objectif(e, q.get('o')); let x = o && o.exos.find((y) => y.id === q.get('x'));
  if (!x) { const t = tirer(e, m); if (t) { [o, x] = t; history.replaceState(null, '', `#/p/proposer/${m}?o=${o.id}&x=${x.id}`); } }
  const mm = M(m);
  const tete = `<a class="retour" href="#/p/seance">${ic('retour', 18)} Session du jour</a>
    ${minuteur(e)}
    <header class="ligne" style="gap:10px"><i class="point" style="background:${mm.couleur};width:16px;height:16px"></i><h1>${esc(mm.long || mm.nom)}</h1></header>`;
  if (!x) return tete + `<section class="carte center" style="max-width:600px;align-items:center;padding:28px"><h2>Tout est validé ou vide dans ${esc(mm.nom)}</h2><p class="muted">Ajoutez des chapitres et des exercices dans Ma progression.</p><a class="btn" href="#/p/progres?m=${m}">Ma progression</a></section>`;
  const court = x.t.length <= 20;
  return tete + `<div class="pile" style="max-width:600px">
    <section class="hero" style="background:var(--bleu);gap:12px"><span class="small" style="font-weight:600;opacity:.9">Épreuve du jour · tirée au hasard</span>
      <div><div class="small" style="opacity:.9">${esc(o.titre)}</div><p style="font-size:${court ? 38 : 21}px;font-weight:${court ? 800 : 600};line-height:1.2;margin-top:4px">${esc(x.t)}</p></div>
      <span class="small" style="opacity:.9">Exercice ${o.exos.indexOf(x) + 1} sur ${o.exos.length}</span>
      <a class="btn jaune gros plein" href="#/p/exo/${o.id}/${x.id}">Commencer</a></section>
    <button class="btn blanc plein" type="button" data-act="autre-exo" data-m="${m}" data-x="${x.id}">Un autre exercice</button>
    <p class="small muted center">L'app choisit un exercice pas encore validé dans un chapitre de la matière.<br>Envie de choisir vous-même ? <a class="lien" href="#/p/progres?m=${m}">Ma progression</a></p></div>`;
}
function exercice(oid, xid, q) {
  const e = enfantCourant(); const o = D.objectif(e, oid); const x = o && o.exos.find((y) => y.id === xid);
  if (!x) return '<p>Exercice introuvable.</p>';
  const sv = D.suivi(e.id); const r = q.get('r'); const i = o.exos.indexOf(x);
  const court = x.t.length <= 20;
  if (r) {
    const ok = r === 'ok'; const nb = o.exos.filter((y) => etatExo(sv, y) === 'ok').length;
    return `<div class="pile" style="max-width:520px;margin:0 auto;width:100%;align-items:center;text-align:center;padding-top:8px">
      ${minuteur(e) ? `<div style="width:100%;text-align:left;margin-bottom:20px">${minuteur(e)}</div>` : '<div style="height:28px"></div>'}
      <span class="rondicone" style="background:${ok ? 'var(--vert)' : 'var(--orange-d)'};color:${ok ? '#fff' : 'var(--orange-t)'}">${ok ? ic('coche', 44, 2.6) : '<b style="font-size:40px">…</b>'}</span>
      <h1>${ok ? 'Bravo ' + esc(e.prenom) + ' !' : 'Pas encore, ce n\'est pas grave'}</h1>
      <p class="muted">« ${esc(x.t)} » ${ok ? 'est validé.' : 'sera reproposé dans quelques jours.'}<br>${esc(o.titre)} : ${nb} exercice${nb > 1 ? 's' : ''} sur ${o.exos.length}.</p>
      ${carres(o.exos.map((y) => etatExo(sv, y)), true)}
      <button class="btn gros plein" type="button" data-act="exo-suivant" data-o="${o.id}" data-x="${x.id}" style="margin-top:8px">Exercice suivant</button>
      <button class="btn blanc gros plein" type="button" data-act="arreter">M'arrêter là</button>
      <p class="small muted">Vous décidez : un seul exercice suffit.</p></div>`;
  }
  return `<div class="pile" style="max-width:600px;margin:0 auto;width:100%">
    <div class="entre"><a class="retour" href="#/p/proposer/${o.matiere}?o=${o.id}&x=${x.id}">${ic('retour', 18)} ${esc(M(o.matiere).nom)}</a><span class="muted">Exercice ${i + 1} sur ${o.exos.length}</span></div>
    ${minuteur(e)}
    <div class="etapes" style="grid-template-columns:repeat(${o.exos.length},minmax(0,1fr))">${o.exos.map((y, k) => `<i class="${etatExo(sv, y) === 'ok' ? 'on' : k === i ? 'ici' : ''}"></i>`).join('')}</div>
    <div><span class="small muted" style="font-weight:600">${esc(M(o.matiere).nom)} · ${esc(nomNiveau(e.niveau))}</span><h1>${esc(o.titre)}</h1></div>
    ${descChapitre(o)}
    <section class="carte center" style="align-items:center;padding:28px 18px"><span class="small" style="color:var(--bleu-f);font-weight:700">Exercice ${i + 1}</span><p style="font-size:${court ? 46 : 20}px;font-weight:${court ? 800 : 500};line-height:1.25">${esc(x.t)}</p></section>
    <p class="small muted center">Pas encore ? Aucun souci, on le reproposera dans quelques jours.</p>
    <div class="ligne" style="flex-wrap:nowrap"><button class="btn blanc gros" style="flex:1" type="button" data-act="exo-res" data-o="${o.id}" data-x="${x.id}" data-ok="0">Pas encore</button><button class="btn gros vert" style="flex:1.4" type="button" data-act="exo-res" data-o="${o.id}" data-x="${x.id}" data-ok="1">Réussi</button></div>
  </div>`;
}

function pageMatieres(q) {
  // « Matières » : Toutes les matières / Cycle 1 à 4, et dans chaque cycle un onglet par niveau
  const f = fam(); const c = q.get('c') || 'toutes'; const cyc = CYCLES.find((x) => x.id === c);
  const n = cyc ? (q.get('n') && cyc.niveaux.some(([k]) => k === q.get('n')) ? q.get('n') : cyc.niveaux[0][0]) : null;
  const cat = D.matieresCatalogue();
  const ids = cyc ? D.matieresDuNiveau(n) : Object.keys(cat);
  const ligne = (id) => { const m = cat[id]; const nb = D.objectifsCatalogue().filter((o) => o.matiere === id && (!n || o.niveau === n)).length;
    const qui = f.enfants.filter((e) => e.matieres.includes(id)).map((e) => esc(e.prenom)).join(', ');
    return `<div class="rang"><span class="ligne" style="flex-wrap:nowrap;min-width:0"><i class="point" style="background:${m.couleur};width:14px;height:14px"></i><span style="min-width:0"><strong>${esc(m.long)}</strong><br><span class="small muted">${nb} objectif${nb > 1 ? 's' : ''}${cyc ? '' : ' · ' + m.cycles.map((x) => x.replace('c', 'C')).join(', ')}${qui ? ' · suivie par ' + qui : ''}</span></span></span>${n ? `<a class="lien" href="#/p/programme?n=${n}&m=${id}">Objectifs</a>` : ''}</div>`; };
  return `<a class="retour" href="#/p/reglages">${ic('retour', 18)} Réglages</a><h1>Matières</h1>
    <nav class="onglets" aria-label="Cycles"><a href="#/p/matieres" ${c === 'toutes' ? 'aria-current="page"' : ''}>Toutes les matières</a>${CYCLES.map((x) => `<a href="#/p/matieres?c=${x.id}" ${x.id === c ? 'aria-current="page"' : ''}>${x.nom}</a>`).join('')}</nav>
    ${cyc ? `<div class="seg" role="group" aria-label="Niveau">${cyc.niveaux.map(([k]) => `<button type="button" data-act="aller" data-h="#/p/matieres?c=${c}&n=${k}" aria-pressed="${k === n}">${k}</button>`).join('')}</div>` : ''}
    <div class="g2"><div class="pile"><div class="liste">${ids.map(ligne).join('') || '<div class="rang muted">Aucune matière.</div>'}</div>
      <p class="small muted">Ces matières sont proposées à toutes les familles. Vous en choisissez la liste pour chaque enfant dans sa fiche.</p></div>
    <div class="pile"><section class="carte"><h2>Vos matières à vous</h2>
      ${(f.matieresPerso || []).map((m) => `<form class="ligne" data-form="maj-matiere-perso" data-id="${m.id}" style="flex-wrap:nowrap"><input type="color" name="couleur" value="${esc(m.couleur)}" aria-label="Couleur" style="width:44px;height:44px;border:1px solid var(--bord-f);border-radius:10px;padding:3px;background:#fff;flex-shrink:0"><input class="entree" name="nom" value="${esc(m.nom)}" required><button class="btn blanc petit" type="submit">OK</button><button class="lien" type="button" data-act="suppr-matiere" data-id="${m.id}" style="color:var(--rouge-t)">Supprimer</button></form>`).join('') || '<p class="small muted">Aucune pour l\'instant.</p>'}
      <form class="ligne" data-form="nouvelle-matiere-perso" style="flex-wrap:nowrap;border-top:1px solid #EEF1F8;padding-top:12px"><input type="color" name="couleur" value="#0EA5E9" aria-label="Couleur" style="width:44px;height:44px;border:1px solid var(--bord-f);border-radius:10px;padding:3px;background:#fff;flex-shrink:0"><input class="entree" name="nom" placeholder="ex. Arabe, Coran, Piano, Anglais" required><button class="btn petit" type="submit">Créer</button></form>
      <div class="pile" style="gap:6px"><span class="small muted" style="font-weight:600">À cocher pour :</span><div class="ligne">${f.enfants.map((e) => `<label class="ligne" style="gap:6px;font-size:14px"><input type="checkbox" form="" name="pour" value="${e.id}" checked data-pour>${esc(e.prenom)}</label>`).join('')}</div></div>
      <p class="small muted">Une matière à vous sert à toute la famille : ajoutez-y des chapitres et des cartes dans Progrès (« Ajouter ») ou par import.</p></section></div></div>`;
}

function programmeNiveaux(q) {
  // Réglages : niveaux scolaires (Tous / Maternelle / Primaire / Collège) et objectifs par cycle, pour chaque niveau
  const f = fam(); const g = q.get('g') || 'tous'; const n = q.get('n');
  const groupes = { tous: null, maternelle: ['c1'], primaire: ['c2', 'c3'], college: ['c3', 'c4'] };
  const niveaux = CYCLES.filter((c) => !groupes[g] || groupes[g].includes(c.id)).flatMap((c) => c.niveaux.map(([id, l]) => ({ id, l, c })))
    .filter((x) => g !== 'primaire' || !['6e'].includes(x.id)).filter((x) => g !== 'college' || !['CM1', 'CM2'].includes(x.id));
  let detail = '';
  if (n) {
    const ms = D.matieresDuNiveau(n).concat((f.matieresPerso || []).map((x) => x.id)); const m = q.get('m') && ms.includes(q.get('m')) ? q.get('m') : ms[0];
    const os = D.objectifsCatalogue().filter((o) => o.niveau === n && o.matiere === m);
    const enfantsN = f.enfants.filter((x) => x.niveau === n);
    const persos = enfantsN.flatMap((x) => D.suivi(x.id).perso.filter((o) => o.niveau === n && o.matiere === m).map((o) => ({ ...o, de: x.prenom })));
    detail = `<section class="carte"><div class="entre"><h2>${esc(nomNiveau(n))}</h2><span class="small muted">${esc(cycleDe(n).nom)}</span></div>
      <nav class="onglets" aria-label="Enseignements">${ms.map((x) => `<a href="#/p/programme?g=${g}&n=${n}&m=${x}" ${x === m ? 'aria-current="page"' : ''}>${esc(M(x).nom)}</a>`).join('')}</nav>
      ${m ? `<p class="small muted">${esc(M(m).description || '')}</p>
      ${os.concat(persos).map((o) => `<div class="entre" style="padding:10px 12px;border-radius:12px;background:var(--fond)"><span><strong>${esc(o.titre)}</strong>${o.de ? ` <span class="puce jaune">Ajouté pour ${esc(o.de)}</span>` : ''}<br><span class="small muted">${esc(o.theme)} · ${o.exos.length} carte${o.exos.length > 1 ? 's' : ''}</span></span></div>`).join('') || '<p class="muted small">Pas encore d\'objectif dans cet enseignement.</p>'}` : ''}</section>`;
  }
  return `<a class="retour" href="#/p/reglages">${ic('retour', 18)} Réglages</a><h1>Niveaux scolaires et objectifs</h1>
    <div class="seg" role="group">${[['tous', 'Tous'], ['maternelle', 'Maternelle'], ['primaire', 'Primaire'], ['college', 'Collège']].map(([k, l]) => `<button type="button" data-act="aller" data-h="#/p/programme?g=${k}" aria-pressed="${k === g}">${l}</button>`).join('')}</div>
    <div class="g2"><div class="pile">${CYCLES.filter((c) => niveaux.some((x) => x.c.id === c.id)).map((c) => `<section class="carte" style="gap:6px"><div class="entre"><h2>${c.nom}</h2><span class="small muted">${c.groupe}</span></div>
      ${niveaux.filter((x) => x.c.id === c.id).map((x) => { const nb = D.objectifsCatalogue().filter((o) => o.niveau === x.id).length; const ks = f.enfants.filter((y) => y.niveau === x.id);
        return `<a class="obj" href="#/p/programme?g=${g}&n=${x.id}" style="align-items:center;${x.id === n ? 'background:var(--doux)' : ''}"><strong style="width:44px">${x.id}</strong><span style="flex:1">${esc(x.l)}<br><span class="small muted">${nb} objectif${nb > 1 ? 's' : ''}${ks.length ? ' · ' + ks.map((y) => esc(y.prenom)).join(', ') : ''}</span></span><span class="muted">›</span></a>`; }).join('')}</section>`).join('')}</div>
      <div class="pile">${detail || '<section class="carte"><p class="muted">Choisissez un niveau pour voir ses enseignements et ses objectifs.</p></section>'}</div></div>`;
}

// ---------- PROGRAMME : tout se gère ici, par le parent (matières, chapitres, cartes, import) ----------
const COULEURS = ['#2F5BEA', '#8B5CF6', '#16A34A', '#F59E0B', '#EC4899', '#0EA5E9', '#EF4444', '#14213D'];
let feuille = null; // fenêtre ouverte : { type: 'matiere' | 'matiere-edit' | 'chapitre' | 'chapitre-edit' | 'cartes', ... }
const nuancier = (sel) => `<div class="ligne" role="radiogroup" aria-label="Couleur">${COULEURS.map((c, i) => `<label style="cursor:pointer"><input type="radio" name="couleur" value="${c}" ${(sel ? c === sel : i === 0) ? 'checked' : ''} class="sr"><span class="pastille-c" style="background:${c}"></span></label>`).join('')}</div>`;
const boutonTable = '<button class="lien" type="button" data-act="remplir-table" style="align-self:flex-start">Remplir avec une table (× ou +)</button>';

// Progrès en 3 étapes (validé par Oss) : matières empilées → chapitres empilés → exercices du chapitre.
// Chaque étape n'affiche que ce qu'il faut, avec un retour « ‹ » en haut.
const CHEVRON = '<svg class="chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
const etatExo = (sv, x) => { const st = sv.exos[x.id]?.etat; return st === 'ok' ? 'ok' : st === 'c' ? 'c' : st === 'non' ? 'non' : 'n'; };
const carres = (liste, grand) => `<span class="carres${grand ? ' grand' : ''}" aria-hidden="true">${liste.map((k) => `<i class="k-${k}"></i>`).join('')}</span>`;
const pastilleEtat = (k) => k === 'ok' ? `<span class="etat-p ok">${ic('coche', 12, 3)} Validé</span>` : k === 'c' ? '<span class="etat-p c">En cours</span>' : '<span class="etat-p n">À commencer</span>';
const sp = (n, mot) => n + ' ' + mot + (n > 1 ? 's' : '');

function progres(q) {
  const e = enfantCourant();
  const m = q.get('m') && e.matieres.includes(q.get('m')) ? q.get('m') : '';
  if (!m) return progresMatieres(e);
  const tous = D.objectifsDe(e).filter((o) => o.matiere === m);
  const visibles = tous.filter((o) => D.statut(e, o) !== 'masque');
  const o = q.get('o') && visibles.find((x) => x.id === q.get('o'));
  return o ? progresChapitre(e, m, o, visibles) : progresChapitres(e, m, visibles, tous.filter((x) => D.statut(e, x) === 'masque'));
}
function chapitresDe(e, m) { return D.objectifsDe(e).filter((o) => o.matiere === m && D.statut(e, o) !== 'masque'); }
const etatChapitre = (e, o) => { const st = D.statut(e, o); return st === 'valide' ? 'ok' : st === 'afaire' ? 'n' : 'c'; };

// Étape 1 : les matières empilées (un petit carré par chapitre)
function progresMatieres(e) {
  const sv = D.suivi(e.id);
  const cartes = e.matieres.map((m) => {
    const mm = M(m); const ch = chapitresDe(e, m); const et = ch.map((o) => etatChapitre(e, o));
    const v = et.filter((k) => k === 'ok').length; const exos = ch.flatMap((o) => o.exos); const ok = exos.filter((x) => etatExo(sv, x) === 'ok').length;
    const g = ch.length && v === ch.length ? 'ok' : et.some((k) => k !== 'n') ? 'c' : 'n';
    return `<a class="carte-pile" href="#/p/progres?m=${m}">
      <span class="entre"><span class="ligne" style="flex-wrap:nowrap;gap:10px"><i class="point" style="background:${mm.couleur};width:14px;height:14px"></i><span><strong class="t">${esc(mm.nom)}</strong><span class="s">${ch.length ? `${v} chapitre${v > 1 ? 's' : ''} validé${v > 1 ? 's' : ''} sur ${ch.length}` : 'Aucun chapitre pour l\'instant'}</span></span></span><span class="ligne" style="flex-wrap:nowrap;gap:6px">${pastilleEtat(g)}${CHEVRON}</span></span>
      ${ch.length ? `<span class="entre" style="flex-wrap:nowrap">${carres(et, true)}<strong class="small" style="white-space:nowrap">${ok} / ${sp(exos.length, 'exercice')}</strong></span>` : ''}</a>`;
  }).join('');
  return `${teteEnfant()}
    <div class="pile-cartes">
      <div class="entre"><div><h2>Ma progression</h2><span class="small muted">${sp(e.matieres.length, 'matière')}</span></div><a class="btn jaune petit" href="#/p/importer">${ic('partager', 16, 2)} Importer</a></div>
      ${e.matieres.length ? cartes : `<p class="muted">Pas encore de matière pour ${esc(e.prenom)} : ajoutez-en une, ou importez un programme.</p>`}
      <button class="carte-pile ajout-pile" type="button" data-act="feuille" data-type="matiere">+ Matière</button>
    </div>`;
}

// Étape 2 : les chapitres de la matière empilés (rappel des exercices en petits carrés)
function progresChapitres(e, m, visibles, retires) {
  const mm = M(m); const sv = D.suivi(e.id);
  const v = visibles.filter((o) => etatChapitre(e, o) === 'ok').length;
  const cartes = visibles.map((o) => {
    const et = o.exos.map((x) => etatExo(sv, x)); const ok = et.filter((k) => k === 'ok').length;
    return `<a class="carte-pile" href="#/p/progres?m=${m}&o=${o.id}">
      <span class="entre"><span><span class="s" style="font-weight:600">${esc(o.theme)}</span><strong class="t" style="font-size:17px">${esc(o.titre)}</strong></span><span class="ligne" style="flex-wrap:nowrap;gap:6px">${pastilleEtat(etatChapitre(e, o))}${CHEVRON}</span></span>
      ${o.exos.length ? `<span class="entre" style="flex-wrap:nowrap;align-items:flex-start">${carres(et)}<strong class="small" style="white-space:nowrap">${ok} / ${o.exos.length}</strong></span>` : '<span class="s">Pas encore d\'exercice</span>'}</a>`;
  }).join('');
  return `<a class="retour" href="#/p/progres">${ic('retour', 18)} ${esc(e.prenom)} · Progrès</a>
    <header class="entre"><div class="ligne" style="flex-wrap:nowrap;gap:10px"><i class="point" style="background:${mm.couleur};width:16px;height:16px"></i><div><h1>${esc(mm.long || mm.nom)}</h1><span class="small muted">${visibles.length ? `${v} chapitre${v > 1 ? 's' : ''} validé${v > 1 ? 's' : ''} sur ${visibles.length}` : 'Aucun chapitre'}</span></div></div>
      <button class="btn blanc petit" type="button" data-act="feuille" data-type="matiere-edit" data-m="${m}">Modifier</button></header>
    <div class="pile-cartes">
      <div class="ligne"><a class="btn jaune petit" href="#/p/importer?m=${m}">${ic('partager', 16, 2)} Importer</a></div>
      ${cartes || '<p class="muted">Créez vos chapitres à la main ou importez un document : les deux se mélangent.</p>'}
      <button class="carte-pile ajout-pile" type="button" data-act="feuille" data-type="chapitre" data-m="${m}">+ Chapitre</button>
      ${blocRetires(retires)}
    </div>`;
}

// Étape 3 : seulement les exercices du chapitre
function progresChapitre(e, m, o, visibles) {
  const f = fam(); const sv = D.suivi(e.id);
  const nbOk = o.exos.filter((x) => etatExo(sv, x) === 'ok').length;
  const court = o.exos.length && o.exos.every((x) => x.t.length <= 14);
  const LIB = { n: 'Pas encore vu', c: 'En cours', non: 'À revoir', ok: 'Validé' };
  return `<a class="retour" href="#/p/progres?m=${m}">${ic('retour', 18)} ${esc(M(m).nom)}</a>
    <header class="entre" style="align-items:flex-start"><div><span class="small muted" style="font-weight:600">${esc(o.theme)} · chapitre ${visibles.indexOf(o) + 1} sur ${visibles.length}${o.officiel ? ' · programme officiel' : ''}</span><h1>${esc(o.titre)}</h1></div>
      <button class="btn blanc petit" type="button" data-act="feuille" data-type="chapitre-edit" data-o="${o.id}">Modifier</button></header>
    <section class="carte" style="max-width:760px">
      ${descChapitre(o)}
      <div class="entre" style="flex-wrap:nowrap"><div class="barre" style="flex:1"><i style="width:${o.exos.length ? Math.round(nbOk / o.exos.length * 100) : 0}%;background:var(--vert)"></i></div><strong style="white-space:nowrap">${nbOk} / ${o.exos.length}</strong></div>
      <div class="legende"><span><i class="k-ok"></i>Validé</span><span><i class="k-c"></i>En cours</span><span><i class="k-non"></i>À revoir</span><span><i class="k-n"></i>Pas encore vu</span></div>
      <div class="cartes ${court || !o.exos.length ? 'court' : ''}">${o.exos.map((x) => `<button type="button" class="carte-ex k-${etatExo(sv, x)}" data-act="carte" data-o="${o.id}" data-x="${x.id}" aria-label="${esc(x.t)} : ${LIB[etatExo(sv, x)]}"><span>${esc(x.t)}</span></button>`).join('')}<button type="button" class="carte-ex carte-plus" data-act="feuille" data-type="cartes" data-o="${o.id}" aria-label="Ajouter des cartes">+</button></div>
      <p class="small muted">Touchez une carte pour la passer en cours ou validée (avec ses dates), modifier son texte ou la supprimer. « + » ajoute des cartes.</p>
      <a class="btn plein" href="#/p/faire/${o.id}">Faire ensemble</a>
      <div class="ligne" style="gap:6px"><span class="small muted" style="font-weight:600">Tout le chapitre :</span><button class="choix" type="button" data-act="chapitre" data-o="${o.id}" data-v="ok" style="min-height:36px;font-size:13px">Tout valider</button><button class="choix" type="button" data-act="chapitre" data-o="${o.id}" data-v="c" style="min-height:36px;font-size:13px">Tout en cours</button><button class="choix" type="button" data-act="chapitre" data-o="${o.id}" data-v="n" style="min-height:36px;font-size:13px">Remettre à zéro</button></div>
    </section>`;
}
function descChapitre(o) {
  const d = (o.description || '').trim(); if (!d) return '';
  if (d.length <= 260) return `<div class="desc-chap">${esc(d)}</div>`;
  return `<details class="desc-chap"><summary>${esc(d.slice(0, 220).replace(/\s+\S*$/, ''))}… <span class="lien">Lire la suite</span></summary>${esc(d)}</details>`;
}
function blocRetires(retires0) {
  const e = enfantCourant(); const copies = new Set(D.suivi(e.id).perso.map((x) => x.source).filter(Boolean));
  const retires = retires0.filter((o) => !copies.has(o.id)); if (!retires.length) return '';
  return `<details class="carte" style="gap:6px"><summary class="small muted" style="cursor:pointer;font-weight:600">Chapitres retirés (${retires.length})</summary>${retires.map((o) => `<div class="entre small"><span>${esc(o.titre)}</span><button class="lien" type="button" data-act="masquer" data-o="${o.id}">Remettre</button></div>`).join('')}</details>`;
}

function fenetre() {
  if (carteOuverte) return fenetreCarte();
  if (!feuille) return '';
  const e = enfantCourant(); const f = fam(); let corps = '';
  const titre = { enfant: 'Modifier', 'enfant-nouveau': 'Ajouter un enfant', matiere: 'Ajouter une matière', 'matiere-edit': 'Modifier la matière', chapitre: 'Nouveau chapitre', 'chapitre-edit': 'Modifier le chapitre', cartes: 'Ajouter des cartes' }[feuille.type];
  if (feuille.type === 'enfant') {
    const x = f.enfants.find((y) => y.id === feuille.id) || e;
    corps = `<form class="pile" data-form="maj-enfant" data-id="${x.id}"><label class="champ"><span>Prénom</span><input class="entree" name="prenom" value="${esc(x.prenom)}" required></label>
      <label class="champ"><span>Niveau scolaire</span><select class="entree" name="niveau">${optionsNiveaux(x.niveau)}</select></label>
      <button class="btn plein" type="submit">Enregistrer</button></form>
      <a class="btn blanc plein" href="#/p/enfant/reglages?e=${x.id}">Matières et programme</a>
      ${f.enfants.length > 1 ? `<button class="lien" type="button" data-act="suppr-enfant" data-id="${x.id}" style="color:var(--rouge-t);align-self:center">Supprimer ${esc(x.prenom)} et son suivi</button>` : ''}`;
  }
  if (feuille.type === 'enfant-nouveau') {
    const opts = [['officiel', 'Programme officiel'], ['perso', 'Mes propres objectifs'], ['import', 'Importer un document']];
    corps = `<form class="pile" data-form="nouvel-enfant"><label class="champ"><span>Prénom</span><input class="entree" name="prenom" required autofocus></label>
      <label class="champ"><span>Niveau scolaire</span><select class="entree" name="niveau">${optionsNiveaux('CP')}</select></label>
      <div class="pile" style="gap:8px"><span class="small muted" style="font-weight:600">Son programme</span>${opts.map(([v, l], i) => `<label class="choix-prog"><input type="radio" name="programme" value="${v}" ${i === 0 ? 'checked' : ''}><span><strong>${l}</strong></span></label>`).join('')}</div>
      <div class="erreur" data-erreur hidden></div><button class="btn plein" type="submit">${ic('plus', 18)} Ajouter</button></form>`;
  }
  if (feuille.type === 'matiere') {
    const dispo = D.matieresDuNiveau(e.niveau).concat((f.matieresPerso || []).map((x) => x.id)).filter((x) => !e.matieres.includes(x));
    corps = `<form class="pile" data-form="f-matiere"><label class="champ"><span>Nom de la nouvelle matière</span><input class="entree" name="nom" required autofocus placeholder="ex. Coran, Arabe, Anglais, Piano"></label>
      <div class="champ"><span>Couleur</span>${nuancier()}</div>
      ${f.enfants.length > 1 ? `<div class="champ"><span>Pour</span><div class="ligne">${f.enfants.map((x) => `<label class="ligne" style="gap:6px"><input type="checkbox" name="pour" value="${x.id}" ${x.id === e.id ? 'checked' : ''}>${esc(x.prenom)}</label>`).join('')}</div></div>` : ''}
      <div class="erreur" data-erreur hidden></div><button class="btn plein" type="submit">Créer la matière</button></form>
      ${dispo.length ? `<div class="pile" style="gap:8px;border-top:1px solid #EEF1F8;padding-top:14px"><span class="small muted" style="font-weight:600">Ou remettre une matière du programme</span><div class="ligne">${dispo.map((x) => `<button class="choix" type="button" data-act="remettre-matiere" data-m="${x}"><i class="point" style="background:${M(x).couleur}"></i>${esc(M(x).nom)}</button>`).join('')}</div></div>` : ''}`;
  }
  if (feuille.type === 'matiere-edit') {
    const mm = M(feuille.m);
    corps = `<form class="pile" data-form="f-matiere-edit"><label class="champ"><span>Nom</span><input class="entree" name="nom" value="${esc(mm.nom)}" required></label>
      <div class="champ"><span>Couleur</span>${nuancier(mm.couleur)}</div><button class="btn plein" type="submit">Enregistrer</button></form>
      <div class="pile" style="gap:8px;border-top:1px solid #EEF1F8;padding-top:14px">
        <button class="btn blanc plein" type="button" data-act="retirer-matiere" data-m="${feuille.m}">Retirer « ${esc(mm.nom)} » de la liste de ${esc(e.prenom)}</button>
        ${mm.perso ? `<button class="lien" type="button" data-act="suppr-matiere" data-id="${feuille.m}" style="color:var(--rouge-t)">Supprimer définitivement cette matière (pour toute la famille)</button>` : ''}</div>`;
  }
  if (feuille.type === 'chapitre') corps = `<form class="pile" data-form="f-chapitre"><label class="champ"><span>Nom du chapitre</span><input class="entree" name="titre" required autofocus placeholder="ex. Multiplication, Les jours de la semaine"></label>
      <label class="champ"><span>Description du chapitre (facultatif)</span><textarea class="entree" name="description" rows="6" placeholder="Ce qu'on apprend, comment s'y prendre, le matériel, les pièges à éviter… (aussi long que vous voulez)"></textarea></label>
      <label class="champ"><span>Ses cartes (facultatif) : une ligne = une carte</span><textarea class="entree" name="exos" rows="5" placeholder="2 × 2&#10;2 × 3&#10;ou une consigne par ligne"></textarea></label>${boutonTable}
      <div class="erreur" data-erreur hidden></div><button class="btn plein" type="submit">Créer le chapitre</button>
      <a class="lien center" href="#/p/importer?m=${feuille.m}">Ou importer un PDF ou une liste</a></form>`;
  if (feuille.type === 'chapitre-edit') {
    const o = D.objectif(e, feuille.o);
    corps = `<form class="pile" data-form="f-chapitre-edit"><label class="champ"><span>Nom du chapitre</span><input class="entree" name="titre" value="${esc(o.titre)}" required></label>
      <label class="champ"><span>Description du chapitre (facultatif)</span><textarea class="entree" name="description" rows="6" placeholder="Ce qu'on apprend, comment s'y prendre, le matériel, les pièges à éviter… (aussi long que vous voulez)">${esc(o.description || '')}</textarea></label>
      ${o.officiel ? '<p class="small muted">C\'est un chapitre du programme officiel : vos changements font une copie pour vous, sans perdre les cartes déjà validées.</p>' : ''}
      <button class="btn plein" type="submit">Enregistrer</button></form>
      <button class="btn blanc plein" type="button" data-act="suppr-chapitre" data-o="${o.id}" style="color:var(--rouge-t)">${o.officiel ? 'Retirer ce chapitre' : 'Supprimer ce chapitre'}</button>`;
  }
  if (feuille.type === 'cartes') corps = `<form class="pile" data-form="f-cartes"><label class="champ"><span>Une ligne = une carte</span><textarea class="entree" name="exos" rows="6" required autofocus placeholder="7 × 8&#10;7 × 9&#10;ou une consigne par ligne"></textarea></label>${boutonTable}
      <div class="erreur" data-erreur hidden></div><button class="btn plein" type="submit">Ajouter</button></form>`;
  return `<div class="voile" data-act="fermer-feuille"><div class="feuille" role="dialog" aria-modal="true" aria-label="${titre}" data-stop>
    <div class="entre"><h2 style="font-size:20px;font-weight:700">${titre}</h2><button class="rond" type="button" data-act="fermer-feuille" aria-label="Fermer">✕</button></div>${corps}</div></div>`;
}
function fenetreCarte() {
  const e = enfantCourant(); const o = D.objectif(e, carteOuverte.o); if (!o) return '';
  const x = o.exos.find((y) => y.id === carteOuverte.x); if (!x) return '';
  const sv = D.suivi(e.id); const d = sv.exos[x.id] || { etat: 'n' };
  const st = d.etat === 'non' ? 'c' : d.etat;
  return `<div class="voile" data-act="fermer-carte"><div class="feuille" role="dialog" aria-modal="true" aria-label="${esc(x.t)}" data-stop>
    <div class="entre"><span class="small muted" style="font-weight:600">${esc(o.titre)} · carte ${o.exos.indexOf(x) + 1} sur ${o.exos.length}</span><button class="rond" type="button" data-act="fermer-carte" aria-label="Fermer">✕</button></div>
    <p style="font-size:${x.t.length <= 14 ? 34 : 19}px;font-weight:${x.t.length <= 14 ? 800 : 600};line-height:1.3">${esc(x.t)}</p>
    <div class="seg" role="group" aria-label="État" style="align-self:flex-start">${[['n', 'Pas encore vu'], ['c', 'En cours'], ['ok', 'Validé']].map(([v, l]) => `<button type="button" data-act="etat-carte" data-v="${v}" aria-pressed="${st === v}">${l}</button>`).join('')}</div>
    ${d.etat === 'non' ? '<span class="puce warn" style="align-self:flex-start">« Pas encore » à la dernière vérification</span>' : ''}
    ${st !== 'n' ? `<div class="g2" style="gap:10px"><label class="champ"><span>Début d'apprentissage</span><input class="entree" type="date" data-change="carte-date" data-k="debut" value="${esc(d.debut || '')}"></label>
      ${st === 'ok' ? `<label class="champ"><span>Validé le</span><input class="entree" type="date" data-change="carte-date" data-k="fin" value="${esc(d.fin || '')}"></label>` : '<div class="champ"><span class="small muted" style="font-weight:600">Validé le</span><span class="muted" style="padding-top:12px">pas encore</span></div>'}</div>` : ''}
    <label class="champ"><span>Note (facultatif)</span><textarea class="entree" data-change="carte-note" rows="2" placeholder="ex. bloque sur le 7">${esc(d.note || '')}</textarea></label>
    <details><summary class="small" style="cursor:pointer;font-weight:600;color:var(--bleu-f)">Modifier le texte ou supprimer la carte</summary>
      <form class="ligne" data-form="f-carte-texte" style="flex-wrap:nowrap;margin-top:10px"><input class="entree" name="t" value="${esc(x.t)}" required><button class="btn blanc petit" type="submit">OK</button></form>
      <button class="lien" type="button" data-act="suppr-carte" style="color:var(--rouge-t);margin-top:6px">Supprimer cette carte</button></details>
    <button class="btn plein" type="button" data-act="fermer-carte">Terminé</button>
  </div></div>`;
}

function detailObjectif(oid) {
  const e = enfantCourant(); const o = D.objectif(e, oid); if (!o) return '<p>Objectif introuvable.</p>';
  const vue = { ...e, niveau: o.niveau };
  const sv = D.suivi(e.id); const st = D.statut(vue, o); const f = fam();
  const lib = { valide: ['ok', 'Validé'], encours: ['info', 'En cours'], retravailler: ['warn', 'À retravailler'], afaire: ['off', 'À faire'], masque: ['off', 'Masqué pour ' + e.prenom] }[st];
  return `<a class="retour" href="#/p/progres?n=${o.niveau}&m=${o.matiere}">${ic('retour', 18)} Progrès</a>
    <div class="ligne"><span class="puce ${lib[0]}">${lib[1]}</span>${o.officiel ? '<span class="puce info">Programme officiel</span>' : '<span class="puce jaune">Ajouté par vous</span>'}</div>
    <h1>${esc(o.titre)}</h1><p class="muted">${esc(M(o.matiere).long)} · ${esc(o.theme)} · ${esc(nomNiveau(o.niveau))}</p>
    <div class="g2"><section class="carte"><h2>Exercices</h2>${o.exos.map((x, i) => { const s = sv.exos[x.id]?.etat; const av = sv.aVerifier.some((y) => y.exo === x.id);
      return `<div class="ligne" style="align-items:flex-start;flex-wrap:nowrap;padding:12px;border-radius:12px;background:var(--fond)"><span class="statut ${s === 'ok' ? 'valide' : s === 'non' ? 'retravailler' : ''}">${s === 'ok' ? '✓' : s === 'non' ? '×' : i + 1}</span><span>${esc(x.t)}${av ? '<br><span class="puce jaune">À vérifier</span>' : ''}</span></div>`; }).join('')}</section>
    <div class="pile">
      <a class="btn gros plein" href="#/p/faire/${o.id}">${st === 'valide' ? 'Refaire cet objectif' : 'Faire cet objectif ensemble'}</a>
      ${o.officiel ? `<button class="btn blanc plein" type="button" data-act="personnaliser" data-o="${o.id}">Personnaliser pour ${esc(e.prenom)} (copier et modifier)</button>` : ''}
      <button class="btn blanc plein" type="button" data-act="masquer" data-o="${o.id}">${st === 'masque' ? 'Afficher de nouveau pour ' + esc(e.prenom) : 'Masquer pour ' + esc(e.prenom)}</button>
      ${o.officiel ? '' : `<form class="carte" data-form="modif-perso" data-o="${o.id}"><h2>Modifier cet objectif</h2>
        <label class="champ"><span>Matière</span><select class="entree" name="matiere">${D.matieresPossibles(e, f).map((x) => `<option value="${x}" ${x === o.matiere ? 'selected' : ''}>${esc(M(x).long)}</option>`).join('')}</select></label>
        <label class="champ"><span>Objectif</span><input class="entree" name="titre" value="${esc(o.titre)}" required></label>
        <label class="champ"><span>Les cartes (une ligne = une carte)</span><textarea class="entree" name="exos" rows="${Math.max(3, o.exos.length + 1)}" required>${esc(o.exos.map((x) => x.t).join('\n'))}</textarea></label>
        <button class="lien" type="button" data-act="remplir-table" style="align-self:flex-start">Remplir avec une table (× ou +)</button>
        <button class="btn blanc petit" type="submit" style="align-self:flex-start">Enregistrer</button></form>
      <button class="lien" type="button" data-act="suppr-perso" data-o="${o.id}" style="color:var(--rouge-t)">Supprimer cet objectif</button>`}
    </div></div>`;
}

function ajouterObjectif(q) {
  const e = enfantCourant(); const m = q.get('m') || e.matieres[0];
  return `<a class="retour" href="#/p/progres?m=${m}">${ic('retour', 18)} Progrès</a><h1>Ajouter un objectif</h1>
    <p class="muted">Pour ${esc(e.prenom)}, niveau ${esc(nomNiveau(e.niveau))}. Il s'ajoute au programme officiel, seulement pour cet enfant.</p>
    <form class="carte" data-form="perso" style="max-width:640px">
      <label class="champ"><span>Matière</span><select class="entree" name="matiere">${D.matieresPossibles(e, fam()).map((x) => `<option value="${x}" ${x === m ? 'selected' : ''}>${esc(M(x).long)}</option>`).join('')}</select></label>
      <label class="champ"><span>Objectif</span><input class="entree" name="titre" required placeholder="ex. Connaître les jours de la semaine"></label>
      <label class="champ"><span>Les cartes : une ligne = une carte d'exercice</span><textarea class="entree" name="exos" required rows="5" placeholder="Il récite les jours dans l'ordre.&#10;Il dit quel jour on est aujourd'hui.&#10;ou des cartes courtes : 2 × 7"></textarea></label>
      <button class="lien" type="button" data-act="remplir-table" style="align-self:flex-start">Remplir avec une table (× ou +)</button>
      <button class="btn" type="submit">Ajouter</button></form>`;
}

function compte() {
  const f = fam(); const r = D.reglages(); const a = D.acces(f.id); const pr = D.parrainage(f.id);
  const ks = D.clesDe(f.id).filter((k) => k.utiliseeLe).sort((x, y) => (y.du > x.du ? 1 : -1));
  const lien = location.origin + location.pathname + '#/inscription?parrain=' + f.id;
  const manque = Math.max(0, pr.seuil - pr.disponibles.length);
  const slots = [];
  pr.disponibles.slice(0, pr.seuil).forEach((x) => slots.push(`<div class="ligne" style="flex-wrap:nowrap;padding:12px;border-radius:12px;background:#fff;color:var(--encre)"><span style="color:var(--vert);font-weight:800">✓</span><div><strong>${esc(x.prenom)}</strong><div class="small muted" style="color:var(--gris)">Validé</div></div></div>`));
  pr.attente.slice(0, Math.max(0, pr.seuil - slots.length)).forEach((x) => slots.push(`<div class="ligne" style="flex-wrap:nowrap;padding:11px;border-radius:12px;border:1.5px dashed #EEF2FF"><span>…</span><div><strong>${esc(x.prenom)}</strong><div class="small">En attente de sa clé</div></div></div>`));
  while (slots.length < pr.seuil) slots.push(`<div class="ligne" style="flex-wrap:nowrap;padding:11px;border-radius:12px;border:1.5px dashed #EEF2FF"><span style="font-size:22px;line-height:1">+</span><div><strong>Place libre</strong><div class="small">À inviter</div></div></div>`);
  const recompense = dureeTexte(pr.recompenseMois);
  let titre, texte, bouton;
  if (pr.enCours) { titre = 'Demande envoyée'; texte = 'Votre ' + offert(pr.recompenseMois) + ' est en cours de validation.'; bouton = ''; }
  else if (pr.peutReclamer) { titre = pr.recompenseMois === 12 ? 'Votre année offerte est prête !' : 'Vos ' + offert(pr.recompenseMois) + ' sont prêts !'; texte = pr.seuil > 1 ? pr.seuil + ' nouvelles familles ont rejoint l\'app grâce à vous.' : 'Une nouvelle famille a rejoint l\'app grâce à vous.'; bouton = `<button class="btn jaune gros" type="button" data-act="reclamer">Réclamer mon ${pr.recompenseMois === 12 ? 'année offerte' : recompense + ' offerts'}</button>`; }
  else if (pr.plafond) { titre = 'Récompense de l\'année obtenue'; texte = 'Merci ! Le compteur repart à zéro le ' + D.dateLongue(D.ajouterJours(pr.periode.fin, 1)) + '.'; bouton = ''; }
  else { titre = pr.recompenseMois === 12 ? 'Votre prochaine année offerte' : recompense + ' offerts pour vous'; texte = `Invitez ${pr.seuil} nouvelle${pr.seuil > 1 ? 's' : ''} famille${pr.seuil > 1 ? 's' : ''} avant le ${D.dateLongue(pr.periode.fin)}. ${manque ? 'Il en manque ' + manque + '.' : ''}`; bouton = ''; }
  const msg = encodeURIComponent(`J'utilise ${r.nomApp} avec mes enfants : 10 minutes par jour, sur le programme officiel. Inscris-toi avec mon lien : ${lien}`);
  return `<header class="entre"><h1>Compte</h1><a class="btn blanc petit" href="#/p/reglages">${ic('reglages', 18)} Réglages</a></header>
    <div class="g2">
      ${r.affiliationActive ? `<section class="hero" style="gap:14px"><span class="small" style="font-weight:600">Parrainage · ${esc(pr.periode.nom)}</span>
        <h2 style="font-size:26px;font-weight:700;letter-spacing:-.02em;line-height:1.15">${titre}</h2><p style="color:#EEF2FF">${texte}</p>
        ${pr.plafond || pr.enCours ? '' : `<div class="g2" style="gap:10px;grid-template-columns:repeat(${Math.min(pr.seuil, 3)},minmax(0,1fr))">${slots.join('')}</div>`}
        ${bouton}
        <a class="btn jaune" href="https://wa.me/?text=${msg}" target="_blank" rel="noopener">${ic('partager', 18, 2)} Inviter une famille</a>
        <div class="entre small" style="color:#EEF2FF"><span>Votre code : <strong style="color:#fff">${esc(f.id)}</strong></span><button class="lien" type="button" data-act="copier" data-t="${esc(lien)}" style="color:#fff">Copier le lien</button></div></section>` : ''}
      <div class="pile">
        <section class="carte"><div class="entre"><div><strong>${a.actif ? '● Abonnement actif' : '● Accès terminé'}</strong><div class="small muted">${a.jusqu ? 'Jusqu\'au ' + D.dateLongue(a.jusqu) + (a.actif ? ' · ' + a.jours + ' jours' : '') : ''}</div></div><a class="btn blanc petit" href="#/cle">J'ai une clé</a></div>
          <div class="barre"><i style="width:${Math.round((a.part || 0) * 100)}%"></i></div></section>
        <section class="carte"><h2>Mes clés</h2>${ks.map((k) => `<div class="entre small" style="padding:6px 0;border-top:1px solid #EEF1F8"><span class="mono">${esc(k.code.slice(0, 8))}…</span><span class="muted">${D.dateCourte(k.du)} → ${D.dateCourte(k.au)}</span><span class="puce ${k.origine === 'achat' ? 'info' : 'jaune'}">${k.origine === 'achat' ? 'Achat' : 'Offerte'}</span></div>`).join('')}</section>
        ${pr.filleuls.length ? `<section class="carte"><h2>Mes filleuls</h2>${pr.filleuls.map((x) => `<div class="entre small"><span>${esc(x.nom)}</span><span class="puce ${x.etat === 'valide' ? 'ok' : x.etat === 'attente' ? 'warn' : 'off'}">${x.etat === 'valide' ? 'Validé ' + esc(pr.periode.nom) : x.etat === 'attente' ? 'En attente de sa clé' : 'Année précédente'}</span></div>`).join('')}</section>` : ''}
      </div>
    </div>`;
}

function reglagesParent() {
  const f = fam(); const pf = f.preferences;
  const jours = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  return `<a class="retour" href="#/p/compte">${ic('retour', 18)} Compte</a><h1>Réglages</h1>
    <div class="g2"><div class="pile">
      <section class="carte"><h2>Épreuve du jour</h2>
        <p class="small muted">C'est toujours l'app qui la choisit : un exercice pas encore validé, différent chaque jour, dans la matière que vous touchez pendant la session du jour.</p>
        ${true ? `<span class="small muted" style="font-weight:600">Tirée parmi ces matières (rien de coché = toutes)</span><div class="ligne">${[...new Set(f.enfants.flatMap((e) => e.matieres))].map((m) => `<label class="ligne" style="gap:6px;font-size:14px;padding:6px 10px;border:1px solid var(--bord);border-radius:999px"><input type="checkbox" data-change="epreuve-mat" value="${m}" ${(D.prefs(f).epreuveMatieres || []).includes(m) ? 'checked' : ''}><i class="point" style="background:${M(m).couleur}"></i>${esc(M(m).nom)}</label>`).join('')}</div>` : ''}</section>
      <section class="carte"><div class="entre"><h2>Rendez-vous</h2><input class="entree" type="time" data-change="heure" value="${esc(pf.heure)}" style="width:130px"></div>
        <div class="jours">${jours.map((l, i) => `<button type="button" data-act="pref-jour" data-j="${i + 1}" class="${pf.jours.includes(i + 1) ? 'fait' : ''}" aria-pressed="${pf.jours.includes(i + 1)}">${l}</button>`).join('')}</div></section>
      <a class="bandeau bleu" href="#/p/progres" style="text-decoration:none;color:inherit"><span><strong>Programme : matières, chapitres, cartes</strong><br><span class="small">Créer, renommer, supprimer, importer un PDF : tout se fait dans l'onglet Programme</span></span><span>›</span></a>
      <a class="bandeau" href="#/p/programme" style="text-decoration:none;color:inherit"><span><strong>Programme officiel par niveau</strong><br><span class="small">Consulter les objectifs Eduscol, cycle par cycle</span></span><span>›</span></a>
      <section class="carte"><h2>Espace enfant</h2>
        ${[['enfantEtoiles', 'Étoiles à gagner'], ['enfantLecture', 'Bouton « Écouter la consigne »'], ['enfantChoixLibre', 'L\'enfant peut choisir une autre matière que la mission du jour']].map(([k, l]) => `<div class="entre"><span>${l}</span><button class="interrupteur" type="button" role="switch" aria-checked="${D.prefs(f)[k] !== false}" aria-label="${l}" data-act="pref-bool" data-k="${k}"></button></div>`).join('')}</section>
      <section class="carte"><div class="entre"><h2>Enfants</h2><a class="lien" href="#/p">Gérer</a></div>${f.enfants.map((e) => `<div class="entre"><span class="ligne">${avatar(e.prenom, 30)}${esc(e.prenom)}</span><span class="muted small">${esc(nomNiveau(e.niveau))}</span></div>`).join('')}
        <a class="btn blanc petit" href="#/p" style="align-self:flex-start">${ic('plus', 16)} Ajouter, modifier ou supprimer</a></section>
      <form class="carte" data-form="infos"><h2>Mes informations</h2>
        <div class="g2" style="gap:10px"><label class="champ"><span>Prénom</span><input class="entree" name="prenom" value="${esc(f.prenom)}" required></label><label class="champ"><span>Nom</span><input class="entree" name="nom" value="${esc(f.nom)}" required></label></div>
        <label class="champ"><span>Téléphone (WhatsApp)</span><input class="entree" name="tel" value="${esc(f.tel)}"></label>
        <label class="champ"><span>Gmail réservé à l'app</span><input class="entree" name="gmail" type="email" value="${esc(f.gmail)}"></label>
        <label class="champ"><span>Nouveau mot de passe (laisser vide pour garder l'actuel)</span><input class="entree" name="mdp" type="password" autocomplete="new-password"></label>
        <button class="btn blanc petit" type="submit" style="align-self:flex-start">Enregistrer</button></form>
    </div><div class="pile">
      <section class="carte"><h2>Code parent</h2><form class="ligne" data-form="pin" style="flex-wrap:nowrap"><input class="entree" name="pin" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" placeholder="Nouveau code (4 chiffres)" required><button class="btn petit" type="submit">Changer</button></form></section>
      <section class="carte"><h2>Accès spectateur</h2><p class="small muted">Un lien en lecture seule, pour un grand-parent ou l'autre parent.</p>
        ${f.spectateurs.map((s) => `<div class="entre"><span>${esc(s.nom)}</span><span class="ligne"><button class="lien" type="button" data-act="copier" data-t="${esc(location.origin + location.pathname + '#/s/' + s.code)}">Copier le lien</button><a class="lien" href="#/s/${esc(s.code)}">Voir</a><button class="lien" type="button" data-act="retirer-spect" data-c="${esc(s.code)}" style="color:var(--rouge-t)">Retirer</button></span></div>`).join('')}
        <form class="ligne" data-form="spect" style="flex-wrap:nowrap"><input class="entree" name="nom" placeholder="Nom (ex. Papy)" required><button class="btn petit" type="submit">Créer</button></form></section>
      <section class="carte" id="sauvegarde"><h2>Sauvegarde</h2><p class="small muted">Démo : tout est gardé dans ce navigateur, sur cet appareil. Téléchargez une sauvegarde pour la garder ou l'envoyer ; « Restaurer » la remet sur n'importe quel appareil. En vrai : sur le Google Drive de la famille.</p>
        <div class="ligne"><button class="btn petit" type="button" data-act="exporter">Télécharger une sauvegarde</button><label class="btn blanc petit" style="cursor:pointer">Restaurer une sauvegarde<input type="file" accept=".json,application/json" data-change="restaurer" hidden></label></div></section>
      <button class="btn blanc" type="button" data-act="deconnexion">${ic('sortir', 18)} Se déconnecter</button>
    </div></div>`;
}

// ---------- spectateur ----------
function spectateur(c) {
  const f = D.familleDuSpectateur(c);
  if (!f) return `<div class="page"><div class="col"><h1>Lien expiré</h1><p class="muted">Ce lien de lecture n'est plus valable.</p></div></div>`;
  const nom = f.spectateurs.find((s) => s.code === c).nom;
  return `<div class="page"><div class="col xl">
    <div class="bandeau bleu" style="justify-content:center"><span>Lecture seule · partagé par ${esc(f.prenom)} avec ${esc(nom)}</span></div>
    ${f.enfants.map((e) => { const sv = D.suivi(e.id); const valides = D.objectifsDe(e).filter((o) => D.statut(e, o) === 'valide');
      return `<header class="ligne">${avatar(e.prenom, 56)}<div><h1>${esc(e.prenom)}</h1><span class="muted">${esc(nomNiveau(e.niveau))} · ${sv.sessions.filter((s) => s.le >= lundi()).length} session(s) cette semaine</span></div></header>
      <div class="g2"><section class="carte"><h2>Où ${esc(e.prenom)} en est</h2>${e.matieres.map((m) => { const os = D.objectifsDe(e).filter((x) => x.matiere === m); const v = os.filter((x) => D.statut(e, x) === 'valide').length;
        return `<div class="pile" style="gap:6px"><div class="entre small"><span class="ligne" style="gap:8px"><i class="point" style="background:${M(m).couleur}"></i>${esc(M(m).nom)}</span><span class="muted">${v} sur ${os.length}</span></div><div class="barre"><i style="width:${os.length ? Math.round(v / os.length * 100) : 0}%;background:${M(m).couleur}"></i></div></div>`; }).join('')}</section>
      <section class="carte"><h2>Objectifs validés</h2>${valides.length ? valides.map((o) => `<div class="ligne" style="flex-wrap:nowrap"><span style="color:var(--vert);font-weight:800">✓</span>${esc(o.titre)}</div>`).join('') : '<p class="muted">Pas encore d\'objectif validé.</p>'}</section></div>`; }).join('')}
  </div></div>`;
}

// ---------- actions ----------
const ACT = {
  'remplir-table'(el) {
    const n = Number(prompt('Table de combien ? (ex. 7)')); if (!n) return;
    const op = confirm('OK = multiplication (×), Annuler = addition (+)') ? '×' : '+';
    const ta = el.closest('form').querySelector('[name=exos]');
    const l = Array.from({ length: 10 }, (_, i) => n + ' ' + op + ' ' + (i + 1)).join('\n');
    ta.value = ta.value.trim() ? ta.value.trim() + '\n' + l : l;
  },
  exporter() {
    const b = new Blob([D.exporter()], { type: 'application/json' }); const a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = 'ecole-a-la-maison-sauvegarde-' + D.jour() + '.json'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast('Sauvegarde téléchargée');
  },
  reset() { if (confirm('Remettre toute la démo à zéro (familles, clés, progrès) ?')) { D.toutEffacer(); recents = []; pin = ''; aller('#/'); } },
  aller(el) { aller(el.dataset.h); },
  'demo-karim'() { D.ouvrirSession({ fid: 'karim', profil: null }); aller('#/profil'); },
  deconnexion() { D.fermerSession(); aller('#/'); },
  'profil-parent'() { majSession({ profil: 'parent' }); aller('#/p'); },
  'profil-enfant'() { const f = fam(); if (f.enfants.length === 1) { majSession({ profil: 'enfant', eid: f.enfants[0].id }); aller('#/e'); } else aller('#/qui'); },
  'vers-enfant'(el, ev) { ev.preventDefault(); majSession({ profil: null }); aller('#/qui'); },
  'choisir-enfant'(el) { majSession({ profil: 'enfant', eid: el.dataset.id }); aller('#/e'); },
  'enfant-courant'(el) { majSession({ eid: el.dataset.id }); rendre(); },
  pin(el) {
    const k = el.dataset.k;
    if (k === '⌫') pin = pin.slice(0, -1); else if (pin.length < 4) pin += k;
    if (pin.length === 4) {
      if (pin === fam().pin) { pin = ''; majSession({ profil: 'parent' }); return aller('#/p'); }
      pin = ''; rendre(); const er = $app.querySelector('[data-erreur]'); if (er) er.hidden = false; return;
    }
    rendre();
  },
  lire(el) { lireAVoixHaute(el.dataset.t); },
  fini(el) {
    const e = enfantCourant(); const o = D.objectif(e, el.dataset.o); const i = Number(el.dataset.i);
    D.enfantAFini(e.id, o, o.exos[i].id);
    const suivant = o.exos.findIndex((x, k) => k > i);
    if (suivant >= 0) aller(`#/e/mission/${o.id}?i=${suivant}`); else aller(`#/e/bravo?n=${o.exos.length}`);
  },
  aide(el) {
    const e = enfantCourant(); const o = D.objectif(e, el.dataset.o); const i = Number(el.dataset.i);
    toast('Pas grave ! Demande de l\'aide à papa ou maman.');
    const suivant = o.exos.findIndex((x, k) => k > i);
    if (suivant >= 0) aller(`#/e/mission/${o.id}?i=${suivant}`); else aller('#/e');
  },
  verif(el) {
    const e = enfantCourant(); const sv = D.suivi(e.id); const x = sv.aVerifier[0]; if (!x) return;
    const o = D.objectif(e, x.objectif); const avant = D.statut(e, o);
    D.marquer(e.id, o, x.exo, el.dataset.ok === '1');
    if (avant !== 'valide' && D.statut(e, o) === 'valide') recents.push(o.titre);
    rendre();
  },
  masquer(el) { D.basculerMasque(enfantCourant().id, el.dataset.o); rendre(); },
  'suppr-perso'(el) { if (confirm('Supprimer cet objectif ?')) { D.supprimerObjectifPerso(enfantCourant().id, el.dataset.o); aller('#/p/progres'); } },
  reclamer() { try { D.reclamer(fam().id); toast(D.reglages().validationManuelle ? 'Demande envoyée' : 'Année offerte ajoutée'); } catch (err) { toast(err.message); } rendre(); },
  copier(el) { copier(el.dataset.t); },
  'pref-jour'(el) { const f = fam(); const j = Number(el.dataset.j); const js = f.preferences.jours.includes(j) ? f.preferences.jours.filter((x) => x !== j) : f.preferences.jours.concat(j); D.majFamille(f.id, { preferences: { ...f.preferences, jours: js } }); rendre(); },
  'nb-enfants'(el) { nbEnfants = Math.max(1, Math.min(20, Number(el.dataset.n))); rendre(); },
  'nb-moins'(el) {
    const f = fam(); const i = Number(el.dataset.i); const e = f.enfants[i];
    const form = el.closest('form'); const vals = [...form.querySelectorAll('section')].map((sec) => ({ id: sec.querySelector('[name=id]').value, prenom: sec.querySelector('[name=prenom]').value, niveau: sec.querySelector('[name=niveau]').value }));
    vals.forEach((v) => { if (v.id) D.majEnfant(f.id, v.id, { prenom: v.prenom || D.famille(f.id).enfants.find((x) => x.id === v.id).prenom, niveau: v.niveau }); });
    if (e) D.retirerEnfant(f.id, e.id);
    nbEnfants = Math.max(1, (nbEnfants || Math.max(1, f.enfants.length)) - 1); rendre();
  },
  'suppr-matiere'(el) { if (confirm('Supprimer cette matière et ses objectifs pour tous vos enfants ?')) { D.supprimerMatierePerso(fam().id, el.dataset.id); rendre(); } },
  'annee-monter'(el) { const e = D.passerAnnee(fam().id, el.dataset.id, true); toast(e.prenom + ' passe en ' + nomNiveau(e.niveau)); rendre(); },
  'annee-rester'(el) { const e = D.passerAnnee(fam().id, el.dataset.id, false); toast('Nouvelle année commencée pour ' + e.prenom); rendre(); },
  prevu(el) { const e = enfantCourant(); D.majSeance(e.id, { prevu: Number(el.dataset.v) }); rendre(); },
  arreter() { const e = enfantCourant(); const d = D.arreterMinuteur(e.id); if (d && d.cumul) toast(Math.max(1, Math.round(d.cumul / 60)) + ' min passées aujourd\'hui'); aller('#/p/seance'); },
  'autre-exo'(el) { const e = enfantCourant(); const t = tirer(e, el.dataset.m, el.dataset.x); if (!t) { toast('Pas d\'autre exercice à proposer'); return; } aller(`#/p/proposer/${el.dataset.m}?o=${t[0].id}&x=${t[1].id}`); },
  'exo-res'(el) {
    const e = enfantCourant(); const o = D.objectif(e, el.dataset.o); const ok = el.dataset.ok === '1';
    D.marquer(e.id, o, el.dataset.x, ok);
    const d = D.seanceDuJour(e.id) || { matieres: {}, duree: '', note: '' }; // la matière compte comme travaillée aujourd'hui
    D.majSeance(e.id, { matieres: { ...d.matieres, [o.matiere]: 'oui' } });
    aller(`#/p/exo/${o.id}/${el.dataset.x}?r=${ok ? 'ok' : 'non'}`);
  },
  'exo-suivant'(el) {
    const e = enfantCourant(); const o = D.objectif(e, el.dataset.o); const sv = D.suivi(e.id); const i = o.exos.findIndex((y) => y.id === el.dataset.x);
    const suite = o.exos.slice(i + 1).concat(o.exos.slice(0, i)).find((y) => etatExo(sv, y) !== 'ok');
    if (suite) return aller(`#/p/exo/${o.id}/${suite.id}`);
    const t = tirer(e, o.matiere, el.dataset.x); if (t) return aller(`#/p/exo/${t[0].id}/${t[1].id}`);
    toast('Tout est validé dans ' + M(o.matiere).nom); aller('#/p/seance');
  },
  'seance-m'(el) { const row = el.closest('.rang'); row.querySelector('input[type=hidden]').value = el.dataset.v; row.querySelectorAll('[data-act=seance-m]').forEach((b) => b.setAttribute('aria-pressed', b === el)); },
  chapitre(el) {
    const e = enfantCourant(); const o = D.objectif(e, el.dataset.o); const v = el.dataset.v;
    if (v === 'n' && !confirm('Remettre toutes les cartes de ce chapitre à « Pas encore vu » ?')) return;
    D.chapitreEntier(e.id, o, v); toast(v === 'ok' ? 'Chapitre validé' : v === 'c' ? 'Chapitre en cours' : 'Chapitre remis à zéro');
    const { q } = route(); q.set('o', o.id); q.set('m', o.matiere); aller('#/p/progres?' + q.toString());
  },
  personnaliser(el) { const id = D.personnaliser(enfantCourant(), el.dataset.o); toast('Copie créée : modifiez-la à votre façon'); aller('#/p/objectif/' + id); },
  'pref-bool'(el) { const f = fam(); const k = el.dataset.k; D.majFamille(f.id, { preferences: { ...D.prefs(f), [k]: D.prefs(f)[k] === false } }); rendre(); },
  carte(el) { carteOuverte = { o: el.dataset.o, x: el.dataset.x }; rendre(); },
  'fermer-carte'(el, ev) { if (ev.target.closest('[data-stop]') && el.classList.contains('voile')) return; carteOuverte = null; rendre(); },
  'etat-carte'(el) { D.majCarte(enfantCourant().id, carteOuverte.x, { etat: el.dataset.v }); rendre(); },
  'ouvrir-enfant'(el) { majSession({ eid: el.dataset.id }); aller('#/p/seance'); },
  'suppr-enfant'(el) {
    const f = fam(); if (f.enfants.length < 2) return toast('Il faut au moins un enfant. Modifiez plutôt son prénom ou son niveau.');
    const e = f.enfants.find((x) => x.id === el.dataset.id);
    if (confirm('Supprimer ' + e.prenom + ' et tout son suivi ?')) { D.retirerEnfant(f.id, e.id); if (sess().eid === e.id) majSession({ eid: '' }); feuille = null; toast(e.prenom + ' a été supprimé'); aller('#/p'); }
  },
  'inst-retirer'(el) { D.retirerEnfant(fam().id, el.dataset.id); rendre(); },
  programme(el) { const e = enfantCourant(); D.majEnfant(fam().id, e.id, { programme: el.dataset.v }); rendre(); },
  'import-tout'(el) { importLignes.forEach((l) => { l.ok = el.dataset.v === '1'; }); rendre(); },
  'import-annuler'() { importLignes = null; rendre(); },
  feuille(el, ev) { ev.preventDefault(); carteOuverte = null; feuille = { type: el.dataset.type, m: el.dataset.m || route().q.get('m') || enfantCourant().matieres[0], o: el.dataset.o, id: el.dataset.id }; rendre(); setTimeout(() => $app.querySelector('.feuille [autofocus]')?.focus(), 30); },
  'fermer-feuille'(el, ev) { if (ev.target.closest('[data-stop]') && el.classList.contains('voile')) return; feuille = null; rendre(); },
  'remettre-matiere'(el) { const f = fam(); const e = enfantCourant(); D.majEnfant(f.id, e.id, { matieres: e.matieres.concat(el.dataset.m) }); feuille = null; toast(M(el.dataset.m).nom + ' ajoutée'); aller('#/p/progres?m=' + el.dataset.m); },
  'retirer-matiere'(el) { const f = fam(); const e = enfantCourant(); if (!confirm('Retirer « ' + M(el.dataset.m).nom + ' » de la liste de ' + e.prenom + ' ? Le suivi est gardé : vous pourrez la remettre avec « + Matière ».')) return; D.majEnfant(f.id, e.id, { matieres: e.matieres.filter((x) => x !== el.dataset.m) }); feuille = null; aller('#/p/progres'); },
  'suppr-chapitre'(el) {
    const e = enfantCourant(); const o = D.objectif(e, el.dataset.o);
    if (!confirm(o.officiel ? 'Retirer ce chapitre ? Vous pourrez le remettre (« Chapitres retirés », en bas).' : 'Supprimer ce chapitre et ses cartes ?')) return;
    D.supprimerChapitre(e, o.id); feuille = null; toast(o.officiel ? 'Chapitre retiré' : 'Chapitre supprimé'); aller('#/p/progres?m=' + o.matiere);
  },
  'suppr-carte'() {
    if (!confirm('Supprimer cette carte ?')) return;
    const e = enfantCourant(); const o = D.supprimerCarte(e, carteOuverte.o, carteOuverte.x); carteOuverte = null; toast('Carte supprimée');
    aller('#/p/progres?' + new URLSearchParams({ m: D.objectif(e, o).matiere, o }).toString());
  },
  'retirer-spect'(el) { D.retirerSpectateur(fam().id, el.dataset.c); rendre(); }
};

const FORMS = {
  inscription(fd, form) {
    const d = Object.fromEntries(fd); d.id = (d.id || '').trim().toLowerCase(); d.parrain = (d.parrain || '').trim().toLowerCase();
    const manque = ['prenom', 'nom', 'tel', 'gmail', 'id', 'mdp'].filter((k) => !String(d[k] || '').trim());
    if (manque.length) throw new Error('Remplissez tous les champs.');
    if (d.parrain && !D.famille(d.parrain)) throw new Error('Ce code de parrainage n\'existe pas. Laissez-le vide ou corrigez-le.');
    const f = D.inscrire(d);
    D.ouvrirSession({ fid: f.id, profil: null });
    aller('#/cle?nouveau=1');
  },
  connexion(fd) {
    const f = D.connecter(fd.get('id'), fd.get('mdp'));
    if (!f) throw new Error('Identifiant ou mot de passe incorrect.');
    D.ouvrirSession({ fid: f.id, profil: null });
    aller(!D.acces(f.id).actif ? '#/cle' : f.installe ? '#/profil' : '#/installation');
  },
  cle(fd) { const k = D.activerCle(fam().id, fd.get('cle')); aller('#/cle?ok=' + encodeURIComponent(k.code)); },
  niveau(fd) { const e = enfantCourant(); const n = fd.get('niveau'); D.majEnfant(fam().id, e.id, { niveau: n, matieres: D.matieresDuNiveau(n) }); toast('Niveau changé'); rendre(); },
  matieres(fd) { const e = enfantCourant(); D.majEnfant(fam().id, e.id, { matieres: fd.getAll('m') }); toast('Liste des matières enregistrée'); rendre(); },
  axe(fd) { D.majSuivi(enfantCourant().id, { axe: fd.get('axe'), remarques: fd.get('remarques') }); toast('Enregistré'); },
  perso(fd) {
    const exos = String(fd.get('exos') || '').split('\n').map((s) => s.trim()).filter(Boolean);
    if (!exos.length) throw new Error('Ajoutez au moins un exercice.');
    const e = enfantCourant(); const m = fd.get('matiere');
    if (!e.matieres.includes(m)) D.majEnfant(fam().id, e.id, { matieres: e.matieres.concat(m) });
    const id = D.ajouterObjectifPerso(enfantCourant(), { matiere: m, titre: fd.get('titre'), exos });
    aller('#/p/objectif/' + id);
  },
  'inst-pin'(fd) { const p = String(fd.get('pin') || ''); if (!/^[0-9]{4}$/.test(p)) throw new Error('Le code doit faire exactement 4 chiffres.'); D.majFamille(fam().id, { pin: p }); aller('#/installation?etape=2'); },
  'inst-enfants'(fd) {
    const f = fam(); const ids = fd.getAll('id'), prenoms = fd.getAll('prenom').map((x) => String(x).trim()), niveaux = fd.getAll('niveau'), ages = fd.getAll('age').map((x) => Number(x) || '');
    if (prenoms.some((p) => !p)) throw new Error('Indiquez le prénom de chaque enfant.');
    const r = D.reglages(); if (r.enfantsMax && prenoms.length > r.enfantsMax) throw new Error('Maximum ' + r.enfantsMax + ' enfants.');
    const gardes = new Set();
    prenoms.forEach((p, i) => {
      const ex = ids[i] && f.enfants.find((x) => x.id === ids[i]);
      if (ex) { D.majEnfant(f.id, ex.id, { prenom: p, age: ages[i], niveau: niveaux[i], matieres: ex.niveau === niveaux[i] ? ex.matieres : D.matieresDuNiveau(niveaux[i]) }); gardes.add(ex.id); }
      else { const ne = D.ajouterEnfant(f.id, p, niveaux[i]); D.majEnfant(f.id, ne.id, { age: ages[i] }); gardes.add(ne.id); }
    });
    for (const e of [...D.famille(f.id).enfants]) if (!gardes.has(e.id)) D.retirerEnfant(f.id, e.id);
    nbEnfants = 0; aller('#/installation?etape=3');
  },
  'maj-enfant'(fd, form) {
    const f = fam(); const e = f.enfants.find((x) => x.id === form.dataset.id); const n = fd.get('niveau');
    D.majEnfant(f.id, e.id, { prenom: String(fd.get('prenom')).trim() || e.prenom, niveau: n, matieres: n === e.niveau ? e.matieres : D.matieresDuNiveau(n) }); feuille = null; toast('Enregistré'); rendre();
  },
  'nouvel-enfant'(fd) {
    const f = fam(); const r = D.reglages(); const p = String(fd.get('prenom') || '').trim(); if (!p) throw new Error('Indiquez le prénom.');
    if (r.enfantsMax && f.enfants.length >= r.enfantsMax) throw new Error('Nombre maximum d\'enfants atteint.');
    const choix = fd.get('programme'); const e = D.ajouterEnfant(f.id, p, fd.get('niveau'), choix === 'officiel' ? 'officiel' : 'perso');
    if (choix === 'import') D.majEnfant(f.id, e.id, { matieres: D.matieresDuNiveau(e.niveau) });
    majSession({ eid: e.id }); feuille = null; toast(p + ' a été ajouté');
    if (choix === 'import') { importLignes = null; aller('#/p/importer?e=' + e.id); } else aller('#/p');
  },
  'matiere-perso'(fd) {
    const nom = String(fd.get('nom') || '').trim(); if (!nom) throw new Error('Donnez un nom à la matière.');
    const f = fam(); const e = enfantCourant(); const id = D.ajouterMatierePerso(f.id, { nom, couleur: fd.get('couleur') });
    D.majEnfant(f.id, e.id, { matieres: e.matieres.concat(id) }); toast('Matière « ' + nom + ' » créée'); rendre();
  },
  'modif-perso'(fd, form) {
    const exos = String(fd.get('exos') || '').split('\n').map((x) => x.trim()).filter(Boolean); if (!exos.length) throw new Error('Au moins un exercice.');
    const e = enfantCourant(); const m = fd.get('matiere');
    if (!e.matieres.includes(m)) D.majEnfant(fam().id, e.id, { matieres: e.matieres.concat(m) });
    D.majObjectifPerso(e.id, form.dataset.o, { titre: String(fd.get('titre') || '').trim(), exos, matiere: m }); toast('Objectif modifié'); rendre();
  },
  seance(fd) {
    const e = enfantCourant(); const matieres = {};
    for (const m of e.matieres) { const v = fd.get('m-' + m); if (v) matieres[m] = v; }
    if (!Object.values(matieres).includes('oui')) throw new Error('Cochez au moins une matière travaillée (✓).');
    const t = D.arreterMinuteur(e.id) || D.seanceDuJour(e.id) || {};
    D.majSeance(e.id, { matieres, note: String(fd.get('note') || '').trim(), duree: t.cumul ? Math.max(1, Math.round(t.cumul / 60)) : (t.duree || 0) });
    toast('Session enregistrée'); aller('#/p');
  },
  'nouvelle-matiere-perso'(fd, form) {
    const nom = String(fd.get('nom') || '').trim(); if (!nom) throw new Error('Donnez un nom.');
    const f = fam(); const id = D.ajouterMatierePerso(f.id, { nom, couleur: fd.get('couleur') });
    const pour = [...document.querySelectorAll('[data-pour]:checked')].map((x) => x.value);
    for (const e of f.enfants) if (pour.includes(e.id)) D.majEnfant(f.id, e.id, { matieres: e.matieres.concat(id) });
    toast('Matière « ' + nom + ' » créée'); rendre();
  },
  'maj-matiere-perso'(fd, form) { D.majMatierePerso(fam().id, form.dataset.id, { nom: String(fd.get('nom')).trim(), couleur: fd.get('couleur') }); toast('Matière modifiée'); rendre(); },
  infos(fd) {
    const f = fam(); const ch = { prenom: fd.get('prenom'), nom: fd.get('nom'), tel: fd.get('tel'), gmail: fd.get('gmail') };
    const m = String(fd.get('mdp') || ''); if (m) { if (m.length < 4) throw new Error('Mot de passe : 4 caractères minimum.'); ch.mdp = m; }
    D.majFamille(f.id, ch); toast('Informations enregistrées'); rendre();
  },
  'inst-enfant'(fd) { const f = fam(); const r = D.reglages(); const p = String(fd.get('prenom') || '').trim(); if (!p) throw new Error('Indiquez le prénom.'); if (r.enfantsMax && f.enfants.length >= r.enfantsMax) throw new Error('Nombre maximum d\'enfants atteint.'); D.ajouterEnfant(f.id, p, fd.get('niveau')); rendre(); },
  'inst-programme'(fd) {
    const f = fam(); let aImporter = null;
    for (const e of f.enfants) {
      const choix = fd.get('prog-' + e.id) || 'officiel';
      D.majEnfant(f.id, e.id, { programme: choix === 'officiel' ? 'officiel' : 'perso', matieres: choix === 'perso' ? [] : D.matieresDuNiveau(e.niveau) });
      if (choix === 'import' && !aImporter) aImporter = e.id;
    }
    D.majFamille(f.id, { installe: true });
    if (aImporter) { majSession({ profil: 'parent', eid: aImporter }); importLignes = null; aller('#/p/importer?e=' + aImporter); }
    else aller('#/installation?etape=4');
  },
  async 'import-pdf'(fd, form) {
    const fichier = fd.get('pdf'); if (!fichier || !fichier.size) throw new Error('Choisissez un fichier PDF.');
    const bt = form.querySelector('button[type=submit]'); bt.disabled = true; bt.textContent = 'Lecture en cours…';
    try {
      const l = nettoyer(await lignesDuPdf(fichier));
      if (!l.length) throw new Error('Aucun texte trouvé. Si c\'est une photo scannée, collez plutôt la liste.');
      importLignes = l.slice(0, 150).map((t) => ({ t, ok: t.length <= 160 })); rendre();
    } catch (err) { bt.disabled = false; bt.textContent = 'Lire le PDF'; throw err; }
  },
  'import-texte'(fd) { const l = nettoyer(String(fd.get('texte') || '').split('\n')); if (!l.length) throw new Error('Aucune ligne utilisable (8 caractères minimum).'); importLignes = l.map((t) => ({ t, ok: true })); rendre(); },
  'import-valider'(fd, form) {
    const f = fam(); const e = f.enfants.find((x) => x.id === form.dataset.e);
    const garder = fd.getAll('ok').map(Number).map((i) => String(fd.get('t' + i) || '').trim()).filter(Boolean);
    if (!garder.length) throw new Error('Cochez au moins une ligne.');
    let m = fd.get('matiere');
    if (!m || m === '__nouvelle') {
      const nom = String(fd.get('nouvelle') || '').trim(); if (!nom) throw new Error('Choisissez une matière ou donnez le nom de la nouvelle.');
      m = D.ajouterMatierePerso(f.id, { nom, couleur: COULEURS[(f.matieresPerso || []).length % COULEURS.length] });
    }
    const ee = () => D.famille(f.id).enfants.find((x) => x.id === e.id);
    if (!ee().matieres.includes(m)) D.majEnfant(f.id, e.id, { matieres: ee().matieres.concat(m) });
    const mode = fd.get('mode'); let o = '';
    if (mode === 'un') { const t = String(fd.get('titre') || '').trim(); if (!t) throw new Error('Donnez un nom au nouveau chapitre.'); o = D.ajouterChapitre(ee(), { matiere: m, titre: t, cartes: garder }); }
    else if (mode === 'existant') { o = D.ajouterCartes(ee(), fd.get('chapitre'), garder); }
    else { for (const t of garder) { const id = D.ajouterChapitre(ee(), { matiere: m, titre: t, theme: 'Importé', cartes: [] }); o = o || id; } }
    importLignes = null; majSession({ eid: e.id }); toast(garder.length + ' ligne' + (garder.length > 1 ? 's ajoutées' : ' ajoutée'));
    aller('#/p/progres?' + new URLSearchParams(mode === 'chapitres' ? { m } : { m, o }).toString());
  },
  exo(fd, form) { D.ajouterExercice(enfantCourant().id, form.dataset.o, String(fd.get('t') || '').trim()); toast('Exercice ajouté'); rendre(); },
  enfant(fd) { const f = fam(); const r = D.reglages(); if (r.enfantsMax && f.enfants.length >= r.enfantsMax) throw new Error('Nombre maximum d\'enfants atteint.'); D.ajouterEnfant(f.id, fd.get('prenom'), fd.get('niveau')); toast('Enfant ajouté'); rendre(); },
  'f-matiere'(fd) {
    const nom = String(fd.get('nom') || '').trim(); if (!nom) throw new Error('Donnez un nom à la matière.');
    const f = fam(); const id = D.ajouterMatierePerso(f.id, { nom, couleur: fd.get('couleur') });
    const pour = fd.getAll('pour'); const cibles = pour.length ? pour : [enfantCourant().id];
    for (const e of f.enfants) if (cibles.includes(e.id)) D.majEnfant(f.id, e.id, { matieres: e.matieres.concat(id) });
    feuille = null; toast('Matière « ' + nom + ' » créée'); aller('#/p/progres?m=' + id);
  },
  'f-matiere-edit'(fd) { D.renommerMatiere(fam().id, feuille.m, { nom: String(fd.get('nom')).trim(), couleur: fd.get('couleur') }); feuille = null; toast('Matière modifiée'); rendre(); },
  'f-chapitre'(fd) {
    const titre = String(fd.get('titre') || '').trim(); if (!titre) throw new Error('Donnez un nom au chapitre.');
    const cartes = String(fd.get('exos') || '').split('\n').map((x) => x.trim()).filter(Boolean);
    const m = feuille.m; const o = D.ajouterChapitre(enfantCourant(), { matiere: m, titre, cartes, description: String(fd.get('description') || '').trim() }); feuille = null;
    toast('Chapitre créé'); aller('#/p/progres?' + new URLSearchParams({ m, o }).toString());
  },
  'f-chapitre-edit'(fd) {
    const e = enfantCourant(); const o = D.majChapitre(e, feuille.o, { titre: String(fd.get('titre')).trim(), description: String(fd.get('description') || '').trim() }); const m = D.objectif(e, o).matiere; feuille = null;
    toast('Chapitre enregistré'); aller('#/p/progres?' + new URLSearchParams({ m, o }).toString());
  },
  'f-cartes'(fd) {
    const cartes = String(fd.get('exos') || '').split('\n').map((x) => x.trim()).filter(Boolean); if (!cartes.length) throw new Error('Écrivez au moins une carte.');
    const e = enfantCourant(); const o = D.ajouterCartes(e, feuille.o, cartes); const m = D.objectif(e, o).matiere; feuille = null;
    toast(cartes.length + ' carte' + (cartes.length > 1 ? 's ajoutées' : ' ajoutée')); aller('#/p/progres?' + new URLSearchParams({ m, o }).toString());
  },
  'f-carte-texte'(fd) {
    const t = String(fd.get('t') || '').trim(); if (!t) throw new Error('Le texte est vide.');
    const e = enfantCourant(); const r = D.modifierCarte(e, carteOuverte.o, carteOuverte.x, t); carteOuverte = { o: r.oid, x: r.exId };
    toast('Carte modifiée'); aller('#/p/progres?' + new URLSearchParams({ m: D.objectif(e, r.oid).matiere, o: r.oid }).toString());
  },
  pin(fd) { const p = fd.get('pin'); if (!/^[0-9]{4}$/.test(p)) throw new Error('4 chiffres.'); D.majFamille(fam().id, { pin: p }); toast('Code parent changé'); rendre(); },
  spect(fd) { D.ajouterSpectateur(fam().id, fd.get('nom')); toast('Lien créé'); rendre(); }
};

document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && (carteOuverte || feuille)) { carteOuverte = null; feuille = null; rendre(); } });
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]'); if (!el || !ACT[el.dataset.act]) return;
  ACT[el.dataset.act](el, ev);
});
document.addEventListener('submit', (ev) => {
  const form = ev.target.closest('[data-form]'); if (!form) return;
  ev.preventDefault();
  const er = form.querySelector('[data-erreur]'); if (er) er.hidden = true;
  const montrer = (err) => { if (er) { er.textContent = err.message; er.hidden = false; } else toast(err.message); };
  try { const r = FORMS[form.dataset.form](new FormData(form), form); if (r && r.catch) r.catch(montrer); }
  catch (err) { montrer(err); }
});
document.addEventListener('change', (ev) => {
  if (ev.target.dataset.change === 'epreuve-mat') { const f = fam(); const ms = [...document.querySelectorAll('[data-change=epreuve-mat]:checked')].map((x) => x.value); D.majFamille(f.id, { preferences: { ...D.prefs(f), epreuveMatieres: ms } }); toast('Épreuve du jour : matières enregistrées'); }
  if (carteOuverte && ev.target.dataset.change === 'carte-date') { D.majCarte(enfantCourant().id, carteOuverte.x, { [ev.target.dataset.k]: ev.target.value }); toast('Date enregistrée'); }
  if (carteOuverte && ev.target.dataset.change === 'carte-note') { D.majCarte(enfantCourant().id, carteOuverte.x, { note: ev.target.value }); toast('Note enregistrée'); }
  if (importLignes && ev.target.name === 'ok') { importLignes[Number(ev.target.value)].ok = ev.target.checked; ev.target.closest('label').style.background = ev.target.checked ? 'var(--fond)' : 'transparent'; }
  if (ev.target.dataset.change === 'restaurer') {
    const fi = ev.target.files[0]; if (!fi) return;
    if (!confirm('Remplacer toutes les données de cet appareil par cette sauvegarde ?')) { ev.target.value = ''; return; }
    fi.text().then((t) => { D.restaurer(t); toast('Sauvegarde restaurée'); aller('#/connexion'); }).catch((er) => toast(er.message || 'Fichier illisible'));
  }
  if (ev.target.dataset.change === 'age') { const n = { 3: 'PS', 4: 'MS', 5: 'GS', 6: 'CP', 7: 'CE1', 8: 'CE2', 9: 'CM1', 10: 'CM2', 11: '6e', 12: '5e', 13: '4e', 14: '3e' }[Number(ev.target.value)]; const sel = ev.target.closest('section').querySelector('select[name=niveau]'); if (n && sel) sel.value = n; }
  if (ev.target.dataset.change === 'nom-fichier') { const n = ev.target.files[0]?.name; const sp = ev.target.parentNode.querySelector('[data-nom]'); if (sp && n) sp.textContent = '📄 ' + n; }
  if (ev.target.dataset.change === 'heure') { const f = fam(); D.majFamille(f.id, { preferences: { ...f.preferences, heure: ev.target.value } }); toast('Rendez-vous enregistré'); }
});
document.addEventListener('input', (ev) => {
  const k = ev.target.dataset.check; if (!k) return;
  const v = ev.target.value.trim().toLowerCase(); const aide = $app.querySelector(`[data-aide="${k}"]`);
  let ok = null, txt = '';
  if (k === 'parrain') { if (!v) { ok = null; } else { const p = D.famille(v); ok = !!p; txt = p ? '✓ Parrain trouvé : ' + p.prenom : 'Code inconnu'; } }
  if (k === 'id') { if (v) { ok = D.identifiantLibre(v); txt = ok ? '✓ Disponible' : 'Déjà pris ou caractères non permis'; } }
  ev.target.classList.toggle('ok', ok === true); ev.target.classList.toggle('ko', ok === false);
  if (aide) { aide.textContent = txt; aide.className = 'aide ' + (ok === true ? 'ok' : ok === false ? 'ko' : ''); }
});
window.addEventListener('hashchange', () => { carteOuverte = null; feuille = null; rendre(); });
window.addEventListener('storage', () => { D.recharger(); rendre(); });

// lien d'invitation au format ?parrain=karim (sans #)
const qp = new URLSearchParams(location.search).get('parrain');
if (qp) { history.replaceState(null, '', location.pathname + '#/inscription?parrain=' + encodeURIComponent(qp)); }
rendre();
