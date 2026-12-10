// Petits outils d'affichage partagés par l'app famille et la tour.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function logo(size = 34) {
  return `<svg class="logo" width="${size}" height="${size}" viewBox="0 0 48 48" aria-hidden="true">
    <rect width="48" height="48" rx="13" fill="#2F5BEA"/>
    <path d="M12 12h24a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H22l-7 6v-6h-3a4 4 0 0 1-4-4V16a4 4 0 0 1 4-4z" fill="#fff"/>
    <text x="24" y="29" text-anchor="middle" font-family="Lexend, sans-serif" font-weight="800" font-size="17" fill="#2F5BEA">é</text>
    <circle cx="38" cy="11" r="5" fill="#FFD43B"/></svg>`;
}

const P = {
  jour: 'M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M6 18l1.4-1.4M16.6 7.4L18 6M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z',
  enfant: 'M12 12.5a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7zM6 21c0-3.6 2.7-6 6-6s6 2.4 6 6',
  progres: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  ecole: 'M2.5 9.5L12 4.5l9.5 5L12 14.5zM6.5 11.6v4.9c3.3 2.5 7.7 2.5 11 0v-4.9M21.5 9.5v5.5',
  compte: 'M4 7h16v12H4zM4 11h16M8 15h3',
  reglages: 'M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4',
  familles: 'M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7zM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5c1.8.8 3 2.6 3 5.5',
  cle: 'M14.5 9.5a4.5 4.5 0 1 1-1.3-3.2M13.2 6.3H21M18 6.3v3M15.5 6.3v2.2',
  coeur: 'M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z',
  tableau: 'M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z',
  bascule: 'M7 7h11l-3-3M17 17H6l3 3',
  cadenas: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  son: 'M4 9.5h4l5-4v13l-5-4H4zM16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11',
  coche: 'M5 12.5l4.5 4.5L19 7.5',
  doc: 'M7 3h7l5 5v13H7zM14 3v5h5M9.5 13h7M9.5 17h7',
  aide: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.2a2.6 2.6 0 0 1 5 .8c0 1.7-2.5 2.2-2.5 3.8M12 17v.01',
  suivant: 'M9 6l6 6-6 6',
  horloge: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l2.5 2M9 2h6',
  fleche: 'M5 12h14M13 6l6 6l-6 6',
  retour: 'M15 6l-6 6l6 6',
  plus: 'M12 5v14M5 12h14',
  crayon: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  partager: 'M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v5.5c0 .8.7 1.5 1.5 1.5h11c.8 0 1.5-.7 1.5-1.5V13',
  sortir: 'M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l-4-4l4-4M6 12h10'
};
export const ic = (n, s = 20, w = 1.9) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`;
export const etoile = (s = 28, plein = true) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 6 6.5.6-4.9 4.3 1.5 6.4L12 16.8 6.1 20.1l1.5-6.4L2.7 9.4l6.5-.6z" fill="${plein ? '#FFC21A' : '#EEF1F8'}" stroke="${plein ? '#E0A800' : '#D5DCEA'}" stroke-width="1.1"/></svg>`;

export function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600);
}
export async function copier(txt) {
  try { await navigator.clipboard.writeText(txt); toast('Copié'); }
  catch { window.prompt('Copiez ce texte :', txt); }
}
export function lireAVoixHaute(txt) {
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'fr-FR'; u.rate = 0.9; speechSynthesis.speak(u); }
  catch { toast('La lecture à voix haute n\'est pas disponible sur cet appareil.'); }
}
export const initiale = (s) => (s || '?').trim().charAt(0).toUpperCase();
const TEINTES = ['#2F5BEA', '#8B5CF6', '#16A34A', '#F59E0B', '#EC4899', '#0EA5E9'];
export const teinte = (s) => TEINTES[[...(s || '')].reduce((a, c) => a + c.charCodeAt(0), 0) % TEINTES.length];
export const avatar = (nom, size = 40) => `<span class="avatar" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.42)}px;background:${teinte(nom)}">${esc(initiale(nom))}</span>`;

// ---------- lecture d'un PDF ou d'une liste (import d'objectifs) ----------
let pdfjs = null;
function chargerPdfJs() {
  if (pdfjs) return Promise.resolve(pdfjs);
  return new Promise((ok, ko) => {
    const sc = document.createElement('script');
    sc.src = new URL('../vendor/pdfjs/pdf.min.js', import.meta.url).href;
    sc.onload = () => { pdfjs = window.pdfjsLib; pdfjs.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdfjs/pdf.worker.min.js', import.meta.url).href; ok(pdfjs); };
    sc.onerror = () => ko(new Error('Impossible de charger le lecteur de PDF. Vérifiez la connexion.'));
    document.head.appendChild(sc);
  });
}
export async function lignesDuPdf(fichier, maxPages = 40) {
  const lib = await chargerPdfJs();
  const doc = await lib.getDocument({ data: await fichier.arrayBuffer() }).promise;
  const lignes = [];
  for (let p = 1; p <= Math.min(doc.numPages, maxPages); p++) {
    const page = await doc.getPage(p); const c = await page.getTextContent();
    const parY = new Map();
    for (const it of c.items) { if (!it.str || !it.str.trim()) continue; const y = Math.round(it.transform[5] / 3); if (!parY.has(y)) parY.set(y, []); parY.get(y).push(it); }
    [...parY.entries()].sort((a, b) => b[0] - a[0]).forEach(([, its]) => lignes.push(its.sort((a, b) => a.transform[4] - b.transform[4]).map((i) => i.str).join(' ')));
  }
  return lignes;
}
export function nettoyer(lignes) {
  const vu = new Set();
  return lignes.map((l) => l.replace(/\s+/g, ' ').replace(/^[\s•·\-–—*▪●○◦]+/, '').replace(/^\d{1,2}[.)]\s+/, '').trim())
    .filter((l) => l.length >= 8 && l.length <= 220 && !/^(page\s*)?\d+(\s*\/\s*\d+)?$/i.test(l) && /[a-zà-ÿ]/i.test(l))
    .filter((l) => { const k = l.toLowerCase(); if (vu.has(k)) return false; vu.add(k); return true; });
}
