// App de la famille : landing, inscription, clé, connexion, choix Parent / Enfant,
// espace enfant, espace parent et vue spectateur. Routage par « # ».
import * as D from './store.js?v=8';
import { CYCLES, nomNiveau, cycleDe } from './programme.js?v=8';
import { esc, logo, ic, etoile, toast, copier, lireAVoixHaute, avatar, lignesDuPdf, nettoyer } from './ui.js?v=8';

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
  const auto = $app.querySelector('[autofocus]'); if (auto) auto.focus();
}

function barreDemo() {
  return `<div class="demo-bar"><span>Démo (version 8) : les données restent sur cet appareil.</span><a href="tour/">Ouvrir la tour</a><button type="button" data-act="reset">Tout remettre à zéro</button></div>`;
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
      <span>La tour : <a href="tour/">tour/</a>, clé du créateur <b>demo</b>. C'est là qu'on génère les clés.</span>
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
function etapes(n) { return `<div class="etapes">${[1, 2, 3].map((k) => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</div><span class="small" style="color:var(--bleu-f);font-weight:700">Étape ${n} sur 3</span>`; }
function installation(n) {
  const f = fam();
  if (n === 1) return `<div class="page"><div class="col">${etapes(1)}
    <h1>Bienvenue, ${esc(f.prenom)} !</h1><p class="muted">Trois petites étapes et votre espace est prêt.</p>
    <form class="pile" data-form="inst-pin">
      <label class="champ"><span>Choisissez un code parent à 4 chiffres</span><input class="entree cle" name="pin" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" value="${esc(f.pin)}" required autofocus placeholder="••••"></label>
      <p class="small muted">Il sert à revenir dans l'espace parent quand l'enfant a fini. Votre enfant ne doit pas le connaître.</p>
      <div class="erreur" data-erreur hidden></div>
      <button class="btn gros plein" type="submit">Continuer</button></form></div></div>`;
  if (n === 2) {
    const nb = nbEnfants || Math.max(1, f.enfants.length);
    const lignes = Array.from({ length: nb }, (_, i) => f.enfants[i] || { id: '', prenom: '', niveau: 'PS' });
    return `<div class="page"><div class="col large">${etapes(2)}
    <a class="retour" href="#/installation?etape=1">${ic('retour', 18)} Retour</a>
    <h1>Combien d'enfants ?</h1><p class="muted">Vous pourrez en ajouter ou en retirer à tout moment dans votre espace parent.</p>
    <div class="ligne" role="group" aria-label="Nombre d'enfants">${[1, 2, 3, 4, 5, 6, 7, 8].map((k) => `<button class="choix" type="button" data-act="nb-enfants" data-n="${k}" aria-pressed="${k === nb}" style="min-width:48px;justify-content:center">${k}</button>`).join('')}<button class="choix" type="button" data-act="nb-enfants" data-n="${nb + 1}" aria-label="Un de plus">+</button></div>
    <form class="pile" data-form="inst-enfants">
      ${lignes.map((e, i) => `<section class="carte"><div class="entre"><strong>Enfant ${i + 1}</strong>${nb > 1 ? `<button class="lien" type="button" data-act="nb-moins" data-i="${i}" style="color:var(--rouge-t)">Retirer</button>` : ''}</div>
        <input type="hidden" name="id" value="${esc(e.id)}">
        <div class="g2" style="gap:10px"><label class="champ"><span>Prénom</span><input class="entree" name="prenom" value="${esc(e.prenom)}" required ${i === 0 && !e.prenom ? 'autofocus' : ''}></label>
          <label class="champ"><span>Niveau scolaire</span><select class="entree" name="niveau">${optionsNiveaux(e.niveau)}</select></label></div></section>`).join('')}
      <div class="erreur" data-erreur hidden></div>
      <button class="btn gros plein" type="submit">Continuer</button></form>
  </div></div>`;
  }
  const options = [['officiel', 'Programme officiel', 'Déjà prêt pour son niveau. Conseillé.'], ['perso', 'Mes propres objectifs', 'Vous partez de zéro et vous les écrivez.'], ['import', 'Importer un document', 'Un PDF ou une liste : la progression de l\'école, une fiche…']];
  return `<div class="page"><div class="col large">${etapes(3)}
    <a class="retour" href="#/installation?etape=2">${ic('retour', 18)} Retour</a>
    <h1>Le programme de chaque enfant</h1><p class="muted">Vous pourrez tout changer ensuite dans la fiche de l'enfant.</p>
    <form class="pile" data-form="inst-programme">
    ${f.enfants.map((e) => `<section class="carte"><div class="ligne">${avatar(e.prenom, 36)}<div><strong>${esc(e.prenom)}</strong><div class="small muted">${esc(nomNiveau(e.niveau))}</div></div></div>
      <div class="pile" style="gap:8px">${options.map(([v, t, d]) => `<label class="choix-prog"><input type="radio" name="prog-${e.id}" value="${v}" ${(e.programme || 'officiel') === v ? 'checked' : ''}><span><strong>${t}</strong><br><span class="small muted">${d}</span></span></label>`).join('')}</div>
      <div class="pile" style="gap:6px"><span class="small muted" style="font-weight:600">Matières suivies</span><div class="ligne">${D.matieresDuNiveau(e.niveau).map((m) => `<label class="ligne" style="gap:6px;font-size:14px;padding:6px 10px;border:1px solid var(--bord);border-radius:999px"><input type="checkbox" name="mat-${e.id}" value="${m}" ${e.matieres.includes(m) ? 'checked' : ''}><i class="point" style="background:${M(m).couleur}"></i>${esc(M(m).nom)}</label>`).join('')}</div></div>
    </section>`).join('')}
    <button class="btn gros plein" type="submit">Terminer</button></form>
  </div></div>`;
}

// ---------- import d'un document (PDF ou liste) ----------
function importer(q) {
  const f = fam(); const e = f.enfants.find((x) => x.id === q.get('e')) || enfantCourant();
  const mats = D.matieresPossibles(e, f);
  const m = q.get('m') && mats.includes(q.get('m')) ? q.get('m') : (e.matieres[0] || mats[0]);
  const tete = `<a class="retour" href="#/p/enfant">${ic('retour', 18)} ${esc(e.prenom)}</a><h1>Importer un document</h1>
    <p class="muted">Pour ${esc(e.prenom)} (${esc(nomNiveau(e.niveau))}). L'app propose une ligne par objectif : vous relisez et vous gardez ce qui compte.</p>`;
  if (importLignes) {
    const n = importLignes.filter((l) => l.ok).length;
    return tete + `<form class="carte" data-form="import-valider" data-e="${e.id}" style="max-width:820px">
      <div class="entre"><h2>${importLignes.length} ligne${importLignes.length > 1 ? 's' : ''} trouvée${importLignes.length > 1 ? 's' : ''}</h2><span class="ligne"><button class="lien" type="button" data-act="import-tout" data-v="1">Tout cocher</button><button class="lien" type="button" data-act="import-tout" data-v="0">Tout décocher</button></span></div>
      <label class="champ"><span>Matière de ces objectifs</span><select class="entree" name="matiere">${mats.map((x) => `<option value="${x}" ${x === m ? 'selected' : ''}>${esc(M(x).long)}</option>`).join('')}</select></label>
      <div class="pile" style="gap:6px">${importLignes.map((l, i) => `<label class="ligne" style="flex-wrap:nowrap;align-items:flex-start;padding:8px 10px;border-radius:10px;background:${l.ok ? 'var(--fond)' : 'transparent'}"><input type="checkbox" name="ok" value="${i}" ${l.ok ? 'checked' : ''} style="width:20px;height:20px;margin-top:10px"><textarea class="entree" name="t${i}" rows="2" style="min-height:0;font-size:14px">${esc(l.t)}</textarea></label>`).join('')}</div>
      <p class="small muted">Chaque ligne gardée devient un objectif avec un premier exercice « vérifier ensemble ». Vous pourrez ajouter des exercices dans chaque objectif.</p>
      <div class="ligne"><button class="btn" type="submit">Ajouter les objectifs cochés</button><button class="btn blanc" type="button" data-act="import-annuler">Recommencer</button></div></form>`;
  }
  return tete + `<div class="g2" style="max-width:900px">
    <form class="carte" data-form="import-pdf" data-e="${e.id}"><h2>Un PDF</h2><p class="small muted">Un document avec du texte (pas une photo scannée).</p>
      <input class="entree" type="file" name="pdf" accept="application/pdf" required style="padding:10px;height:auto">
      <div class="erreur" data-erreur hidden></div><button class="btn" type="submit">Lire le PDF</button></form>
    <form class="carte" data-form="import-texte" data-e="${e.id}"><h2>Une liste collée</h2><p class="small muted">Un objectif par ligne, copié depuis un mail, un site ou un document.</p>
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
    ${liste.length ? liste.map((o) => `<button class="btn blanc gros plein" style="justify-content:flex-start;text-align:left" type="button" data-act="aller" data-h="#/e/mission/${o.id}">${etoile(24)} ${esc(o.titre)}</button>`).join('') : '<p class="muted">Tout est fait ici, bravo !</p>'}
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
  const items = [['jour', "Aujourd'hui", '#/p', 'jour', nb], ['enfant', f.enfants.length > 1 ? 'Enfants' : e.prenom, f.enfants.length > 1 ? '#/p/enfants' : '#/p/enfant', 'enfant'], ['progres', 'Progrès', '#/p/progres', 'progres'], ['compte', 'Compte', '#/p/compte', 'compte']];
  const nav = (cls) => items.map(([id, l, h, icn, n]) => `<a class="${cls}" href="${h}" ${id === actif ? 'aria-current="page"' : ''}>${ic(icn, cls === 'nav' ? 20 : 22)}<span>${esc(l)}</span>${n && cls === 'nav' ? `<span class="pastille">${n}</span>` : ''}</a>`).join('');
  const a = D.acces(f.id);
  return `<div class="shell"><nav class="side" aria-label="Navigation"><div class="marque">${logo(34)}<span>${esc(D.reglages().nomApp)}</span></div>${nav('nav')}
    <div class="side-bas"><a class="nav" href="#/qui" data-act="vers-enfant" style="border:1px dashed var(--bord-f);color:var(--bleu-f)">${ic('bascule')} Passer en mode enfant</a>
      <div class="ligne" style="padding:12px;border:1px solid var(--bord);border-radius:10px">${avatar(f.prenom, 32)}<div><div style="font-weight:600;font-size:14px">${esc(f.prenom)} · parent</div><div class="small muted">${a.actif ? 'Actif · ' + a.jours + ' jours' : 'Accès terminé'}</div></div></div></div></nav>
    <main class="main">${contenu}</main><nav class="tabbar" aria-label="Navigation">${nav('')}</nav></div>${fenetreCarte()}`;
}
function puceEnfants() {
  const f = fam(); const e = enfantCourant();
  return `<div class="ligne" role="group" aria-label="Enfant">${f.enfants.length > 1 ? f.enfants.map((x) => `<button class="choix" type="button" data-act="enfant-courant" data-id="${x.id}" aria-pressed="${x.id === e.id}">${avatar(x.prenom, 28)}${esc(x.prenom)} · ${esc(x.niveau)}</button>`).join('') : ''}<a class="choix" href="#/p/enfants" aria-label="Gérer les enfants">${ic('plus', 16)} ${f.enfants.length > 1 ? 'Gérer' : 'Ajouter un enfant'}</a></div>`;
}

function espaceParent(p, q) {
  switch (p[1]) {
    case 'verifier': return coque('jour', verifier());
    case 'faire': return coque('jour', faire(p[2], Number(q.get('i') || 0)));
    case 'enfant': return coque('enfant', p[2] === 'reglages' ? reglagesEnfant() : ficheEnfant());
    case 'seance': return coque('enfant', seance());
    case 'historique': return coque('enfant', historique());
    case 'acquis': return coque('enfant', acquis());
    case 'programme': return coque('compte', programmeNiveaux(q));
    case 'matieres': return coque('compte', pageMatieres(q));
    case 'enfants': return coque('enfant', mesEnfants());
    case 'progres': return coque('progres', progres(q));
    case 'objectif': return coque('progres', detailObjectif(p[2]));
    case 'ajouter': return coque('progres', ajouterObjectif(q));
    case 'importer': return coque('enfant', importer(q));
    case 'compte': return coque('compte', compte());
    case 'reglages': return coque('compte', reglagesParent());
    default: return coque('jour', aujourdhui());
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
function aujourdhui() {
  const f = fam(); const e = enfantCourant(); const sv = D.suivi(e.id); const a = D.acces(f.id);
  const o = D.epreuveDuJour(f, e);
  const debut = lundi();
  const jours = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((l, i) => { const d = D.ajouterJours(debut, i); const fait = D.joursTravailles(e.id).has(d); return `<span class="${fait ? 'fait' : d === D.jour() ? 'auj' : ''}">${l}</span>`; }).join('');
  const mats = e.matieres.map((m) => { const os = D.objectifsDe(e).filter((x) => x.matiere === m && D.statut(e, x) !== 'masque'); const v = os.filter((x) => D.statut(e, x) === 'valide').length;
    return `<div class="pile" style="gap:6px"><div class="entre small"><span class="ligne" style="gap:8px;font-size:14px"><i class="point" style="background:${M(m).couleur}"></i>${esc(M(m).nom)}</span><span class="muted">${v} sur ${os.length}</span></div><div class="barre"><i style="width:${os.length ? Math.round(v / os.length * 100) : 0}%;background:${M(m).couleur}"></i></div></div>`; }).join('');
  const retrav = D.objectifsDe(e).filter((x) => D.statut(e, x) === 'retravailler');
  return `<header class="entre"><div><span class="muted">Bonjour ${esc(f.prenom)}</span><h1>Aujourd'hui</h1></div><a class="rond cache-ordi" href="#/qui" data-act="vers-enfant" aria-label="Passer en mode enfant">${ic('bascule')}</a></header>
    ${puceEnfants()}
    ${rappelRdv(f, e)}
    ${a.bientot ? `<a class="bandeau orange" href="#/p/compte" style="text-decoration:none"><span>Votre accès se termine dans ${a.jours} jour${a.jours > 1 ? 's' : ''}.</span><strong>Voir</strong></a>` : ''}
    <div class="g2">
      <div class="pile">
        ${sv.aVerifier.length ? `<section class="bandeau"><div><strong>${esc(e.prenom)} a fini ${sv.aVerifier.length} défi${sv.aVerifier.length > 1 ? 's' : ''}</strong><div class="small" style="color:var(--jaune-t)">À vérifier ensemble</div></div><a class="btn sombre petit" href="#/p/verifier">Vérifier</a></section>` : ''}
        ${o ? `<section class="hero"><div class="entre"><span class="small" style="font-weight:600">Épreuve du jour · ${f.preferences.epreuve === 'choix' ? 'choisie par vous' : 'tirée au hasard'}</span><a class="lien" style="color:#fff;text-decoration:underline" href="#/p/progres">Choisir</a></div>
          <h2 style="font-size:24px;font-weight:700;letter-spacing:-.02em">${esc(o.titre)}</h2>
          <p class="small">${esc(M(o.matiere).nom)} · ${o.exos.length} exercice${o.exos.length > 1 ? 's' : ''}</p>
          <a class="btn jaune gros" href="#/p/faire/${o.id}">Commencer ensemble</a></section>`
        : `<section class="hero"><h2 style="font-size:22px">Tous les objectifs de ce niveau sont validés.</h2><a class="btn jaune" href="#/p/enfant">Changer de niveau</a></section>`}
        ${retrav.length ? `<section class="carte"><h2>À retravailler</h2>${retrav.slice(0, 3).map((x) => `<a class="obj" href="#/p/objectif/${x.id}"><span class="statut retravailler">!</span><span><strong>${esc(x.titre)}</strong><br><span class="small muted">${esc(M(x.matiere).nom)}</span></span></a>`).join('')}</section>` : ''}
      </div>
      <div class="pile">
        <section class="carte"><div class="entre"><h2>Cette semaine</h2><span class="small muted">Rendez-vous à ${esc(heureTexte(f.preferences.heure))}</span></div><div class="jours">${jours}</div></section>
        <section class="carte"><div class="entre"><h2>Où en est ${esc(e.prenom)}</h2><a class="lien" href="#/p/progres">Tout voir</a></div>${mats}</section>
      </div>
    </div>`;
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
      <a class="btn gros plein" href="#/p">Retour à aujourd'hui</a></div>`;
  }
  const o = D.objectif(e, x.objectif); const ex = o.exos.find((y) => y.id === x.exo);
  const h = new Date(x.le); const heure = h.getHours() + ' h ' + String(h.getMinutes()).padStart(2, '0');
  return `<div class="pile" style="max-width:600px;margin:0 auto;width:100%">
    <div class="entre"><a class="retour" href="#/p">${ic('retour', 18)} Aujourd'hui</a><span class="muted">${sv.aVerifier.length} à vérifier</span></div>
    <span class="small muted" style="font-weight:600">${esc(M(o.matiere).nom)} · ${esc(nomNiveau(o.niveau))}</span>
    <h1>${esc(o.titre)}</h1>
    <section class="carte"><span class="small" style="color:var(--bleu-f);font-weight:700">Exercice ${o.exos.indexOf(ex) + 1} sur ${o.exos.length}</span>
      <p style="font-size:19px;font-weight:500">${esc(ex.t)}</p>
      <div class="bandeau" style="padding:10px 12px"><span class="small" style="color:var(--jaune-t)">${esc(e.prenom)} a terminé le ${D.dateCourte(x.le)} à ${heure}.</span></div></section>
    <p class="small muted center">Refaites-le ensemble si besoin. « Pas encore » le fera revenir plus tard.</p>
    <div class="ligne" style="flex-wrap:nowrap"><button class="btn blanc gros" style="flex:1" type="button" data-act="verif" data-ok="0">Pas encore</button><button class="btn gros" style="flex:1.4" type="button" data-act="verif" data-ok="1">Réussi</button></div>
  </div>`;
}

function faire(oid, i) {
  const e = enfantCourant(); const o = D.objectif(e, oid);
  if (!o) return '<p>Objectif introuvable.</p>';
  if (i >= o.exos.length) {
    const st = D.statut(e, o);
    return `<div class="pile" style="max-width:600px;margin:0 auto;width:100%;align-items:center;text-align:center;padding-top:40px">
      <span class="rondicone" style="background:${st === 'valide' ? 'var(--vert)' : 'var(--orange-d)'};color:${st === 'valide' ? '#fff' : 'var(--orange-t)'}">${st === 'valide' ? ic('coche', 44, 2.6) : '<b style="font-size:40px">…</b>'}</span>
      <h1>${st === 'valide' ? 'Objectif validé' : 'Pas encore tout à fait'}</h1>
      <p class="muted">${st === 'valide' ? esc(e.prenom) + ' a réussi tous les exercices. Bravo à vous deux.' : 'Aucun souci : les exercices « Pas encore » seront reproposés dans quelques jours.'}</p>
      <span class="puce info" style="font-size:14px">${esc(o.titre)}</span>
      <a class="btn gros plein" href="#/p">Retour à aujourd'hui</a></div>`;
  }
  const ex = o.exos[i];
  return `<div class="pile" style="max-width:600px;margin:0 auto;width:100%">
    <div class="entre"><a class="retour" href="#/p">${ic('retour', 18)} Aujourd'hui</a><span class="muted">${i + 1} sur ${o.exos.length}</span></div>
    <div class="etapes" style="grid-template-columns:repeat(${o.exos.length},minmax(0,1fr))">${o.exos.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>
    <span class="small muted" style="font-weight:600">${esc(M(o.matiere).nom)} · ${esc(nomNiveau(o.niveau))}</span>
    <h1>${esc(o.titre)}</h1>
    <section class="carte"><span class="small" style="color:var(--bleu-f);font-weight:700">Exercice ${i + 1}</span><p style="font-size:19px;font-weight:500">${esc(ex.t)}</p></section>
    <p class="small muted center">Pas encore ? Aucun souci, on le reproposera dans quelques jours.</p>
    <div class="ligne" style="flex-wrap:nowrap"><button class="btn blanc gros" style="flex:1" type="button" data-act="faire" data-o="${o.id}" data-i="${i}" data-ok="0">Pas encore</button><button class="btn gros" style="flex:1.4" type="button" data-act="faire" data-o="${o.id}" data-i="${i}" data-ok="1">Réussi</button></div>
  </div>`;
}

function mesEnfants() {
  const f = fam(); const opts = [['officiel', 'Programme officiel'], ['perso', 'Mes propres objectifs'], ['import', 'Importer un document']];
  return `<header class="entre"><div><span class="muted">Famille ${esc(f.nom)}</span><h1>Mes enfants</h1></div></header>
    <div class="g2">
      <form class="carte" data-form="nouvel-enfant"><h2>Ajouter un enfant</h2>
        <label class="champ"><span>Prénom</span><input class="entree" name="prenom" required></label>
        <label class="champ"><span>Niveau scolaire</span><select class="entree" name="niveau">${optionsNiveaux('CP')}</select></label>
        <div class="pile" style="gap:8px"><span class="small muted" style="font-weight:600">Son programme</span>${opts.map(([v, l], i) => `<label class="choix-prog"><input type="radio" name="programme" value="${v}" ${i === 0 ? 'checked' : ''}><span><strong>${l}</strong></span></label>`).join('')}</div>
        <div class="erreur" data-erreur hidden></div>
        <button class="btn" type="submit">${ic('plus', 18)} Ajouter</button></form>
      <div class="pile">${f.enfants.map((e) => `<section class="carte">
        <div class="entre"><span class="ligne" style="flex-wrap:nowrap">${avatar(e.prenom, 44)}<span><strong style="font-size:17px">${esc(e.prenom)}</strong><br><span class="small muted">${esc(nomNiveau(e.niveau))} · ${e.programme === 'perso' ? 'objectifs perso' : 'programme officiel'}</span></span></span>
          <button class="btn blanc petit" type="button" data-act="ouvrir-enfant" data-id="${e.id}">Ouvrir</button></div>
        <form class="g2" data-form="maj-enfant" data-id="${e.id}" style="gap:10px;align-items:end"><label class="champ"><span>Prénom</span><input class="entree" name="prenom" value="${esc(e.prenom)}" required></label>
          <label class="champ"><span>Niveau</span><select class="entree" name="niveau">${optionsNiveaux(e.niveau)}</select></label>
          <button class="btn blanc petit" type="submit">Enregistrer</button>
          <button class="lien" type="button" data-act="suppr-enfant" data-id="${e.id}" style="color:var(--rouge-t);justify-self:start">Supprimer cet enfant</button></form>
      </section>`).join('')}</div>
    </div>`;
}

function ficheEnfant() {
  // Même chemin que la page d'une classe dans l'app mosquée : ① infos + session ② 4 boutons ③ Axe de travail / Remarques
  const e = enfantCourant(); const sv = D.suivi(e.id); const f = fam();
  const der = (sv.seances || [])[0]; const auj = D.seanceDuJour(e.id);
  const enCours = D.objectifsDe(e).filter((o) => D.statut(e, o) === 'encours').slice(0, 3);
  return `${puceEnfants()}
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
  return `<a class="retour" href="#/p/enfant">${ic('retour', 18)} ${esc(e.prenom)}</a><h1>Niveau, programme et matières</h1>
    <div class="g2"><div class="pile">
      <section class="carte"><h2>Niveau scolaire</h2><form class="ligne" data-form="niveau" style="flex-wrap:nowrap"><select class="entree" name="niveau">${optionsNiveaux(e.niveau)}</select><button class="btn petit" type="submit">Changer</button></form></section>
      <section class="carte"><h2>Programme</h2>
        <div class="seg" role="group" aria-label="Programme">${[['officiel', 'Programme officiel'], ['perso', 'Mes objectifs seulement']].map(([v, l]) => `<button type="button" data-act="programme" data-v="${v}" aria-pressed="${(e.programme || 'officiel') === v}">${l}</button>`).join('')}</div>
        <p class="small muted">${(e.programme || 'officiel') === 'officiel' ? 'Les objectifs officiels de son niveau, plus ceux que vous ajoutez.' : 'Seulement les objectifs que vous avez ajoutés ou importés.'}</p>
        <div class="ligne"><a class="btn blanc petit" href="#/p/ajouter?m=${e.matieres[0] || ''}">${ic('plus', 18)} Ajouter un objectif</a><a class="btn blanc petit" href="#/p/importer?e=${e.id}">Importer un document</a></div></section>
      <section class="carte" id="matieres"><h2>Matières suivies</h2><form class="pile" data-form="matieres" style="gap:8px">${possibles.map((m) => `<label class="entre" style="font-size:15px"><span class="ligne"><input type="checkbox" name="m" value="${m}" ${e.matieres.includes(m) ? 'checked' : ''} style="width:20px;height:20px"><i class="point" style="background:${M(m).couleur}"></i>${esc(M(m).long)}${M(m).perso ? ' <span class="puce jaune">À vous</span>' : ''}</span>${M(m).perso ? `<button class="lien" type="button" data-act="suppr-matiere" data-id="${m}" style="color:var(--rouge-t)">Supprimer</button>` : ''}</label>`).join('')}<button class="btn blanc petit" type="submit" style="align-self:flex-start">Enregistrer la liste</button></form>
        <form class="ligne" data-form="matiere-perso" style="flex-wrap:nowrap;border-top:1px solid #EEF1F8;padding-top:12px"><input class="entree" name="nom" placeholder="Créer une matière (ex. Arabe, Anglais, Piano)" required><input type="color" name="couleur" value="#0EA5E9" aria-label="Couleur" style="width:46px;height:46px;border:1px solid var(--bord-f);border-radius:12px;padding:4px;background:#fff;flex-shrink:0"><button class="btn petit" type="submit">Créer</button></form>
        <p class="small muted">Une matière que vous créez sert à tous vos enfants. Ajoutez-y vos objectifs avec « Ajouter un objectif » ou « Importer un document ».</p></section>
    </div></div>`;
}
function historique() {
  const e = enfantCourant(); const sv = D.suivi(e.id);
  const jours = [...new Set([...(sv.seances || []).map((x) => x.le), ...sv.sessions.map((x) => x.le)])].sort().reverse();
  return `<a class="retour" href="#/p/enfant">${ic('retour', 18)} ${esc(e.prenom)}</a><h1>Historique des sessions</h1>${puceEnfants()}
    ${jours.length ? jours.map((d) => { const se = (sv.seances || []).find((x) => x.le === d); const ex = sv.sessions.filter((x) => x.le === d);
      const ok = ex.reduce((a, x) => a + x.ok, 0), non = ex.reduce((a, x) => a + x.non, 0);
      const mats = se ? Object.entries(se.matieres).filter(([, v]) => v === 'oui').map(([m]) => M(m).nom) : [];
      return `<section class="carte" style="gap:8px"><div class="entre"><strong>${D.dateLongue(d)}</strong>${se && se.duree ? `<span class="puce info">${se.duree} min</span>` : ''}</div>
        ${mats.length ? `<div class="ligne" style="gap:6px">${mats.map((n) => `<span class="puce ok">✓ ${esc(n)}</span>`).join('')}</div>` : ''}
        ${ex.length ? `<span class="small muted">${ex.map((x) => esc(D.objectif(e, x.objectif)?.titre || '')).join(' · ')} — ${ok} réussi${ok > 1 ? 's' : ''}${non ? ', ' + non + ' pas encore' : ''}</span>` : ''}
        ${se && se.note ? `<p class="small">${esc(se.note)}</p>` : ''}</section>`; }).join('') : '<p class="muted">Aucune session pour l\'instant.</p>'}`;
}
function acquis() {
  const e = enfantCourant(); const sv = D.suivi(e.id);
  const fin = (o) => o.exos.map((x) => sv.exos[x.id]?.fin || sv.exos[x.id]?.le || '').sort().slice(-1)[0];
  return `<a class="retour" href="#/p/enfant">${ic('retour', 18)} ${esc(e.prenom)}</a><h1>Validation des acquis</h1>${puceEnfants()}
    <div class="g2">${e.matieres.map((m) => { const os = D.objectifsDe(e).filter((x) => x.matiere === m && D.statut(e, x) !== 'masque'); const v = os.filter((x) => D.statut(e, x) === 'valide');
      const cartes = os.reduce((a, o) => a + o.exos.length, 0), cok = os.reduce((a, o) => a + o.exos.filter((x) => sv.exos[x.id]?.etat === 'ok').length, 0);
      return `<section class="carte"><div class="entre"><h2 class="ligne" style="gap:8px"><i class="point" style="background:${M(m).couleur}"></i>${esc(M(m).nom)}</h2><a class="lien" href="#/p/progres?m=${m}">Ouvrir</a></div>
        <div class="kv"><span class="muted">Chapitres validés</span><strong>${v.length} / ${os.length}</strong></div><div class="kv"><span class="muted">Cartes validées</span><strong>${cok} / ${cartes}</strong></div>
        <div class="barre"><i style="width:${cartes ? Math.round(cok / cartes * 100) : 0}%;background:${M(m).couleur}"></i></div>
        ${v.map((o) => `<div class="entre small"><span>✓ ${esc(o.titre)}</span><span class="muted">${D.dateCourte(fin(o))}</span></div>`).join('')}</section>`; }).join('')}</div>`;
}
function seance() {
  // « L'appel » : chaque matière de l'enfant, travaillée ou pas aujourd'hui. On touche une matière pour ouvrir ses chapitres et ses cartes.
  const e = enfantCourant(); const d = D.seanceDuJour(e.id) || { matieres: {}, duree: '', note: '' };
  return `<a class="retour" href="#/p/enfant">${ic('retour', 18)} ${esc(e.prenom)}</a>
    <div class="entre"><div><span class="muted">${D.dateLongue(D.jour())}</span><h1>Session du jour</h1></div></div>${puceEnfants()}
    <form class="pile" data-form="seance">
      <div class="liste">${e.matieres.map((m) => { const v = d.matieres[m] || '';
        const enC = D.objectifsDe(e).find((o) => o.matiere === m && D.statut(e, o) === 'encours');
        return `<div class="rang" style="gap:10px"><a href="#/p/progres?m=${m}" style="display:flex;align-items:center;gap:10px;flex:1;min-width:0;text-decoration:none;color:inherit"><i class="point" style="background:${M(m).couleur};width:14px;height:14px"></i><span style="min-width:0"><strong>${esc(M(m).nom)}</strong><br><span class="small muted">${enC ? 'En cours : ' + esc(enC.titre) : 'Ouvrir les chapitres'}</span></span></a>
          <span class="seg" role="group" aria-label="${esc(M(m).nom)}" style="flex-shrink:0"><button type="button" data-act="seance-m" data-m="${m}" data-v="oui" aria-pressed="${v === 'oui'}">✓</button><button type="button" data-act="seance-m" data-m="${m}" data-v="non" aria-pressed="${v === 'non'}">—</button></span>
          <input type="hidden" name="m-${m}" value="${v}"></div>`; }).join('')}</div>
      <p class="small muted">✓ travaillée aujourd'hui · — pas aujourd'hui. Touchez une matière pour ouvrir ses chapitres et cocher les cartes.</p>
      <div class="g2" style="gap:10px"><label class="champ"><span>Durée (minutes)</span><input class="entree" name="duree" type="number" min="0" max="600" value="${esc(d.duree)}" placeholder="ex. 20"></label>
        <label class="champ"><span>Note</span><input class="entree" name="note" value="${esc(d.note)}" placeholder="ex. très concentré"></label></div>
      <button class="btn gros plein" type="submit">Enregistrer la session</button></form>`;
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

function progres(q) {
  const e = enfantCourant(); const cyc = cycleDe(e.niveau);
  const niveau = q.get('n') || e.niveau;
  const vue = { ...e, niveau };
  const mats = e.matieres.length ? e.matieres : D.matieresDuNiveau(e.niveau);
  const m = q.get('m') && mats.includes(q.get('m')) ? q.get('m') : mats[0];
  const os = D.objectifsDe(vue).filter((o) => o.matiere === m);
  const visibles = os.filter((o) => D.statut(vue, o) !== 'masque'); const masques = os.filter((o) => D.statut(vue, o) === 'masque');
  const themes = [...new Set(visibles.map((o) => o.theme))];
  const sym = { valide: '✓', encours: '•', retravailler: '!', afaire: '', masque: '' };
  const lib = (o) => { const st = D.statut(vue, o); const sv = D.suivi(e.id); const n = o.exos.filter((x) => sv.exos[x.id]?.etat === 'ok').length;
    return { valide: 'Validé', encours: 'En cours · ' + n + ' sur ' + o.exos.length, retravailler: 'À retravailler', afaire: 'À faire · ' + o.exos.length + ' exercice' + (o.exos.length > 1 ? 's' : ''), masque: 'Masqué' }[st]; };
  const ligne = (o) => `<a class="obj" href="#/p/objectif/${o.id}?n=${niveau}"><span class="statut ${D.statut(vue, o)}">${sym[D.statut(vue, o)]}</span><span><strong>${esc(o.titre)}</strong>${o.officiel ? '' : ' <span class="puce jaune">Ajouté par vous</span>'}<br><span class="small muted">${lib(o)}</span></span></a>`;
  const vueListe = q.get('v') === 'liste';
  const lien = (ch) => { const p = new URLSearchParams({ n: niveau, m, ...(vueListe ? { v: 'liste' } : {}), ...ch }); return '#/p/progres?' + p.toString(); };
  const entete = `<header class="entre"><div><span class="muted">${esc(e.prenom)} · ${esc(nomNiveau(e.niveau))}</span><h1>Progrès</h1></div><a class="btn petit" href="#/p/ajouter?m=${m}&n=${niveau}">${ic('plus', 18)} Ajouter</a></header>
    ${puceEnfants()}
    <div class="entre"><div class="seg" role="group" aria-label="Niveau">${cyc.niveaux.map(([n]) => `<button type="button" data-act="aller" data-h="#/p/progres?n=${n}&m=${m}${vueListe ? '&v=liste' : ''}" aria-pressed="${n === niveau}">${n}</button>`).join('')}</div>
      <div class="seg" role="group" aria-label="Affichage"><button type="button" data-act="aller" data-h="${lien({ v: 'cartes' })}" aria-pressed="${!vueListe}">Cartes</button><button type="button" data-act="aller" data-h="${lien({ v: 'liste' })}" aria-pressed="${vueListe}">Liste</button></div></div>
    <div class="ligne">${mats.map((x) => `<button class="choix" type="button" data-act="aller" data-h="#/p/progres?n=${niveau}&m=${x}${vueListe ? '&v=liste' : ''}" aria-pressed="${x === m}"><i class="point" style="background:${M(x).couleur}"></i>${esc(M(x).nom)}</button>`).join('')}</div>
    ${niveau !== e.niveau ? `<div class="bandeau bleu"><span>Vous regardez le niveau ${esc(niveau)}. ${esc(e.prenom)} est en ${esc(e.niveau)}.</span></div>` : ''}`;
  if (!vueListe) return entete + vueCartes(e, vue, visibles, q.get('o'), lien);
  return entete + `
    <section class="carte" style="gap:4px">${themes.length ? themes.map((t) => `<div class="theme">${esc(t)}</div>${visibles.filter((o) => o.theme === t).map(ligne).join('')}`).join('') : '<p class="muted">Pas encore d\'objectif pour cette matière à ce niveau dans la démo.</p>'}</section>
    ${masques.length ? `<section class="carte" style="gap:4px"><h2>Masqués pour ${esc(e.prenom)}</h2>${masques.map(ligne).join('')}</section>` : ''}`;
}

function vueCartes(e, vue, visibles, oid, lien) {
  if (!visibles.length) return `<section class="carte"><p class="muted">Pas encore de chapitre dans cette matière à ce niveau. Ajoutez-en avec « Ajouter », ou importez un document depuis la fiche de l'enfant.</p></section>`;
  const o = visibles.find((x) => x.id === oid) || visibles.find((x) => D.statut(vue, x) !== 'valide') || visibles[0];
  const sv = D.suivi(e.id); const f = fam();
  const etatDe = (x) => { const st = sv.exos[x.id]?.etat; return st === 'ok' ? 'ok' : st === 'c' ? 'c' : st === 'non' ? 'non' : 'n'; };
  const nbOk = o.exos.filter((x) => etatDe(x) === 'ok').length;
  const court = o.exos.every((x) => x.t.length <= 14);
  const LIB = { n: 'Pas encore vu', c: 'En cours', non: 'À revoir', ok: 'Validé' };
  const desc = M(o.matiere).description;
  return `${desc ? `<p class="small muted" style="margin-top:-4px">${esc(desc)}</p>` : ''}<nav class="onglets" aria-label="Chapitres">${visibles.map((x) => `<a href="${lien({ o: x.id })}" ${x.id === o.id ? 'aria-current="page"' : ''} title="${esc(x.titre)}">${D.statut(vue, x) === 'valide' ? '<span class="v">✓</span>' : ''}${esc(x.titre)}</a>`).join('')}</nav>
    <section class="carte">
      <div class="entre"><div><span class="small muted" style="font-weight:600">${esc(o.theme)}${o.officiel ? '' : ' · ajouté par vous'}</span><h2 style="font-size:20px;font-weight:700">${esc(o.titre)}</h2></div><strong style="white-space:nowrap">${nbOk} / ${o.exos.length}</strong></div>
      <div class="barre"><i style="width:${Math.round(nbOk / o.exos.length * 100)}%;background:var(--vert)"></i></div>
      <div class="legende"><span><i class="k-ok"></i>Validé</span><span><i class="k-c"></i>En cours</span><span><i class="k-non"></i>À revoir</span><span><i class="k-n"></i>Pas encore vu</span></div>
      <div class="cartes ${court ? 'court' : ''}">${o.exos.map((x, i) => `<button type="button" class="carte-ex k-${etatDe(x)}" data-act="carte" data-o="${o.id}" data-x="${x.id}" aria-label="${esc(x.t)} : ${LIB[etatDe(x)]}"><span>${esc(court ? x.t : x.t)}</span></button>`).join('')}</div>
      <p class="small muted">Touchez une carte pour la passer en cours ou validée, avec ses dates.</p>
      <div class="ligne" style="gap:6px"><span class="small muted" style="font-weight:600">Tout le chapitre :</span><button class="choix" type="button" data-act="chapitre" data-o="${o.id}" data-v="ok" style="min-height:36px;font-size:13px">Tout valider</button><button class="choix" type="button" data-act="chapitre" data-o="${o.id}" data-v="c" style="min-height:36px;font-size:13px">Tout en cours</button><button class="choix" type="button" data-act="chapitre" data-o="${o.id}" data-v="n" style="min-height:36px;font-size:13px">Remettre à zéro</button></div>
      <div class="ligne"><a class="btn petit" href="#/p/faire/${o.id}">Faire ensemble</a><button class="btn blanc petit" type="button" data-act="choisir-epreuve" data-o="${o.id}">${sv.choix === o.id && f.preferences.epreuve === 'choix' ? '✓ Épreuve du jour' : 'Épreuve du jour'}</button><a class="btn blanc petit" href="#/p/objectif/${o.id}">${o.officiel ? 'Détails' : 'Modifier'}</a></div>
    </section>`;
}
function fenetreCarte() {
  if (!carteOuverte) return '';
  const e = enfantCourant(); const o = D.objectif(e, carteOuverte.o); if (!o) return '';
  const x = o.exos.find((y) => y.id === carteOuverte.x); const sv = D.suivi(e.id); const d = sv.exos[x.id] || { etat: 'n' };
  const st = d.etat === 'non' ? 'c' : d.etat;
  return `<div class="voile" data-act="fermer-carte"><div class="feuille" role="dialog" aria-modal="true" aria-label="${esc(x.t)}" data-stop>
    <div class="entre"><span class="small muted" style="font-weight:600">${esc(o.titre)} · carte ${o.exos.indexOf(x) + 1} sur ${o.exos.length}</span><button class="rond" type="button" data-act="fermer-carte" aria-label="Fermer">✕</button></div>
    <p style="font-size:${x.t.length <= 14 ? 34 : 19}px;font-weight:${x.t.length <= 14 ? 800 : 600};line-height:1.3">${esc(x.t)}</p>
    <div class="seg" role="group" aria-label="État" style="align-self:flex-start">${[['n', 'Pas encore vu'], ['c', 'En cours'], ['ok', 'Validé']].map(([v, l]) => `<button type="button" data-act="etat-carte" data-v="${v}" aria-pressed="${st === v}">${l}</button>`).join('')}</div>
    ${d.etat === 'non' ? '<span class="puce warn" style="align-self:flex-start">« Pas encore » à la dernière vérification</span>' : ''}
    ${st !== 'n' ? `<div class="g2" style="gap:10px"><label class="champ"><span>Début d'apprentissage</span><input class="entree" type="date" data-change="carte-date" data-k="debut" value="${esc(d.debut || '')}"></label>
      ${st === 'ok' ? `<label class="champ"><span>Validé le</span><input class="entree" type="date" data-change="carte-date" data-k="fin" value="${esc(d.fin || '')}"></label>` : '<div class="champ"><span class="small muted" style="font-weight:600">Validé le</span><span class="muted" style="padding-top:12px">pas encore</span></div>'}</div>` : ''}
    <label class="champ"><span>Note (facultatif)</span><textarea class="entree" data-change="carte-note" rows="2" placeholder="ex. bloque sur le 7">${esc(d.note || '')}</textarea></label>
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
      <button class="btn blanc plein" type="button" data-act="choisir-epreuve" data-o="${o.id}">${sv.choix === o.id && f.preferences.epreuve === 'choix' ? '✓ C\'est l\'épreuve du jour' : 'Choisir comme épreuve du jour'}</button>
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
      <section class="carte"><h2>Épreuve du jour</h2><div class="seg" role="group">${[['hasard', 'Tirée au hasard'], ['choix', 'Choisie par moi']].map(([v, l]) => `<button type="button" data-act="pref-epreuve" data-v="${v}" aria-pressed="${pf.epreuve === v}">${l}</button>`).join('')}</div>
        <p class="small muted">${pf.epreuve === 'choix' ? 'Choisissez-la dans Progrès, sur un objectif : « Choisir comme épreuve du jour ».' : 'Un objectif non validé du niveau de l\'enfant, différent chaque jour.'}</p>
        ${pf.epreuve === 'hasard' ? `<span class="small muted" style="font-weight:600">Tirée parmi ces matières (rien de coché = toutes)</span><div class="ligne">${[...new Set(f.enfants.flatMap((e) => e.matieres))].map((m) => `<label class="ligne" style="gap:6px;font-size:14px;padding:6px 10px;border:1px solid var(--bord);border-radius:999px"><input type="checkbox" data-change="epreuve-mat" value="${m}" ${(D.prefs(f).epreuveMatieres || []).includes(m) ? 'checked' : ''}><i class="point" style="background:${M(m).couleur}"></i>${esc(M(m).nom)}</label>`).join('')}</div>` : ''}</section>
      <section class="carte"><div class="entre"><h2>Rendez-vous</h2><input class="entree" type="time" data-change="heure" value="${esc(pf.heure)}" style="width:130px"></div>
        <div class="jours">${jours.map((l, i) => `<button type="button" data-act="pref-jour" data-j="${i + 1}" class="${pf.jours.includes(i + 1) ? 'fait' : ''}" aria-pressed="${pf.jours.includes(i + 1)}">${l}</button>`).join('')}</div></section>
      <a class="bandeau bleu" href="#/p/programme" style="text-decoration:none;color:inherit"><span><strong>Niveaux scolaires et objectifs</strong><br><span class="small">Objectifs par cycle, pour chaque niveau scolaire</span></span><span>›</span></a>
      <a class="bandeau bleu" href="#/p/matieres" style="text-decoration:none;color:inherit"><span><strong>Matières</strong><br><span class="small">Toutes les matières, par cycle et par niveau · créer les vôtres</span></span><span>›</span></a>
      <section class="carte"><h2>Espace enfant</h2>
        ${[['enfantEtoiles', 'Étoiles à gagner'], ['enfantLecture', 'Bouton « Écouter la consigne »'], ['enfantChoixLibre', 'L\'enfant peut choisir une autre matière que la mission du jour']].map(([k, l]) => `<div class="entre"><span>${l}</span><button class="interrupteur" type="button" role="switch" aria-checked="${D.prefs(f)[k] !== false}" aria-label="${l}" data-act="pref-bool" data-k="${k}"></button></div>`).join('')}</section>
      <section class="carte"><div class="entre"><h2>Enfants</h2><a class="lien" href="#/p/enfants">Gérer</a></div>${f.enfants.map((e) => `<div class="entre"><span class="ligne">${avatar(e.prenom, 30)}${esc(e.prenom)}</span><span class="muted small">${esc(nomNiveau(e.niveau))}</span></div>`).join('')}
        <a class="btn blanc petit" href="#/p/enfants" style="align-self:flex-start">${ic('plus', 16)} Ajouter, modifier ou supprimer</a></section>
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
      <section class="bandeau vert"><span><strong>✓ Sauvegarde</strong><br><span class="small">Démo : les données sont sur cet appareil. En vrai : sur le Google Drive de la famille.</span></span></section>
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
  faire(el) {
    const e = enfantCourant(); const o = D.objectif(e, el.dataset.o); const i = Number(el.dataset.i);
    D.marquer(e.id, o, o.exos[i].id, el.dataset.ok === '1');
    aller(`#/p/faire/${o.id}?i=${i + 1}`);
  },
  'choisir-epreuve'(el) { const f = fam(); D.choisirEpreuve(enfantCourant().id, el.dataset.o); D.majFamille(f.id, { preferences: { ...f.preferences, epreuve: 'choix' } }); toast('C\'est l\'épreuve du jour'); rendre(); },
  masquer(el) { D.basculerMasque(enfantCourant().id, el.dataset.o); rendre(); },
  'suppr-perso'(el) { if (confirm('Supprimer cet objectif ?')) { D.supprimerObjectifPerso(enfantCourant().id, el.dataset.o); aller('#/p/progres'); } },
  reclamer() { try { D.reclamer(fam().id); toast(D.reglages().validationManuelle ? 'Demande envoyée' : 'Année offerte ajoutée'); } catch (err) { toast(err.message); } rendre(); },
  copier(el) { copier(el.dataset.t); },
  'pref-epreuve'(el) { const f = fam(); D.majFamille(f.id, { preferences: { ...f.preferences, epreuve: el.dataset.v } }); rendre(); },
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
  'ouvrir-enfant'(el) { majSession({ eid: el.dataset.id }); aller('#/p/enfant'); },
  'suppr-enfant'(el) {
    const f = fam(); if (f.enfants.length < 2) return toast('Il faut au moins un enfant. Modifiez plutôt son prénom ou son niveau.');
    const e = f.enfants.find((x) => x.id === el.dataset.id);
    if (confirm('Supprimer ' + e.prenom + ' et tout son suivi ?')) { D.retirerEnfant(f.id, e.id); if (sess().eid === e.id) majSession({ eid: '' }); toast(e.prenom + ' a été supprimé'); rendre(); }
  },
  'inst-retirer'(el) { D.retirerEnfant(fam().id, el.dataset.id); rendre(); },
  programme(el) { const e = enfantCourant(); D.majEnfant(fam().id, e.id, { programme: el.dataset.v }); rendre(); },
  'import-tout'(el) { importLignes.forEach((l) => { l.ok = el.dataset.v === '1'; }); rendre(); },
  'import-annuler'() { importLignes = null; rendre(); },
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
    const f = fam(); const ids = fd.getAll('id'), prenoms = fd.getAll('prenom').map((x) => String(x).trim()), niveaux = fd.getAll('niveau');
    if (prenoms.some((p) => !p)) throw new Error('Indiquez le prénom de chaque enfant.');
    const r = D.reglages(); if (r.enfantsMax && prenoms.length > r.enfantsMax) throw new Error('Maximum ' + r.enfantsMax + ' enfants.');
    const gardes = new Set();
    prenoms.forEach((p, i) => {
      const ex = ids[i] && f.enfants.find((x) => x.id === ids[i]);
      if (ex) { D.majEnfant(f.id, ex.id, { prenom: p, niveau: niveaux[i], matieres: ex.niveau === niveaux[i] ? ex.matieres : D.matieresDuNiveau(niveaux[i]) }); gardes.add(ex.id); }
      else gardes.add(D.ajouterEnfant(f.id, p, niveaux[i]).id);
    });
    for (const e of [...D.famille(f.id).enfants]) if (!gardes.has(e.id)) D.retirerEnfant(f.id, e.id);
    nbEnfants = 0; aller('#/installation?etape=3');
  },
  'maj-enfant'(fd, form) {
    const f = fam(); const e = f.enfants.find((x) => x.id === form.dataset.id); const n = fd.get('niveau');
    D.majEnfant(f.id, e.id, { prenom: String(fd.get('prenom')).trim() || e.prenom, niveau: n, matieres: n === e.niveau ? e.matieres : D.matieresDuNiveau(n) }); toast('Enregistré'); rendre();
  },
  'nouvel-enfant'(fd) {
    const f = fam(); const r = D.reglages(); const p = String(fd.get('prenom') || '').trim(); if (!p) throw new Error('Indiquez le prénom.');
    if (r.enfantsMax && f.enfants.length >= r.enfantsMax) throw new Error('Nombre maximum d\'enfants atteint.');
    const choix = fd.get('programme'); const e = D.ajouterEnfant(f.id, p, fd.get('niveau'), choix === 'officiel' ? 'officiel' : 'perso');
    majSession({ eid: e.id }); toast(p + ' a été ajouté');
    if (choix === 'import') { importLignes = null; aller('#/p/importer?e=' + e.id); } else rendre();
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
    D.enregistrerSeance(e.id, { matieres, duree: Number(fd.get('duree')) || 0, note: String(fd.get('note') || '').trim() });
    toast('Session enregistrée'); aller('#/p/enfant');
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
      const choix = fd.get('prog-' + e.id) || 'officiel'; const mats = fd.getAll('mat-' + e.id);
      D.majEnfant(f.id, e.id, { programme: choix === 'officiel' ? 'officiel' : 'perso', matieres: mats.length ? mats : D.matieresDuNiveau(e.niveau) });
      if (choix === 'import' && !aImporter) aImporter = e.id;
    }
    D.majFamille(f.id, { installe: true });
    if (aImporter) { majSession({ profil: 'parent', eid: aImporter }); importLignes = null; aller('#/p/importer?e=' + aImporter); }
    else aller('#/profil');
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
    const f = fam(); const e = f.enfants.find((x) => x.id === form.dataset.e); const m = fd.get('matiere');
    const garder = fd.getAll('ok').map(Number).map((i) => String(fd.get('t' + i) || '').trim()).filter(Boolean);
    if (!garder.length) throw new Error('Cochez au moins une ligne.');
    if (!e.matieres.includes(m)) D.majEnfant(f.id, e.id, { matieres: e.matieres.concat(m) });
    for (const t of garder) D.ajouterObjectifPerso(e, { matiere: m, titre: t, theme: 'Importé', exos: ['Vérifiez ensemble : ' + t] });
    importLignes = null; majSession({ eid: e.id }); toast(garder.length + ' objectif' + (garder.length > 1 ? 's ajoutés' : ' ajouté'));
    aller('#/p/progres?m=' + m);
  },
  exo(fd, form) { D.ajouterExercice(enfantCourant().id, form.dataset.o, String(fd.get('t') || '').trim()); toast('Exercice ajouté'); rendre(); },
  enfant(fd) { const f = fam(); const r = D.reglages(); if (r.enfantsMax && f.enfants.length >= r.enfantsMax) throw new Error('Nombre maximum d\'enfants atteint.'); D.ajouterEnfant(f.id, fd.get('prenom'), fd.get('niveau')); toast('Enfant ajouté'); rendre(); },
  pin(fd) { const p = fd.get('pin'); if (!/^[0-9]{4}$/.test(p)) throw new Error('4 chiffres.'); D.majFamille(fam().id, { pin: p }); toast('Code parent changé'); rendre(); },
  spect(fd) { D.ajouterSpectateur(fam().id, fd.get('nom')); toast('Lien créé'); rendre(); }
};

document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && carteOuverte) { carteOuverte = null; rendre(); } });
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
window.addEventListener('hashchange', () => { carteOuverte = null; rendre(); });
window.addEventListener('storage', () => { D.recharger(); rendre(); });

// lien d'invitation au format ?parrain=karim (sans #)
const qp = new URLSearchParams(location.search).get('parrain');
if (qp) { history.replaceState(null, '', location.pathname + '#/inscription?parrain=' + encodeURIComponent(qp)); }
rendre();
