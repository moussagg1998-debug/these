// Outils partagés par les modèles de CV : échappement, icônes, photo, groupes.
const fs = require('fs');
const path = require('path');

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

// Icônes au trait (24x24), style « Feather ».
const PATHS = {
  phone:
    '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  linkedin:
    '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
  globe:
    '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  briefcase:
    '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  cap: '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  award: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
  heart:
    '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z"/>',
  monitor:
    '<rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/>',
  zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  lang: '<path d="M5 8h14M9 4v4M7 8c0 4 3 7 7 8M15 8c-1 4-4 7-9 9"/><path d="M14 21l4-9 4 9M15.5 18h5"/>',
  plane:
    '<path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  film: '<rect x="2" y="2" width="20" height="20" rx="2.2"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/>',
  camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  sport: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  food: '<path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  car: '<path d="M5 17h14v-5l-2-5H7l-2 5v5z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/>',
};
const icon = (name, cls = 'ic') =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name] || PATHS.check}</svg>`;

// Photo -> data URI (le PDF reste autonome). Sans photo : initiales.
function photoSrc(data, baseDir) {
  if (!data.photo) return null;
  const p = path.resolve(baseDir, data.photo);
  if (!fs.existsSync(p)) {
    console.warn(`⚠️  Photo introuvable : ${p} (initiales utilisées)`);
    return null;
  }
  const ext = path.extname(p).slice(1).toLowerCase().replace('jpg', 'jpeg');
  return `data:image/${ext};base64,${fs.readFileSync(p).toString('base64')}`;
}
const initials = (d) => `${(d.prenom || ' ')[0]}${(d.nom || ' ')[0]}`.toUpperCase();
function photoHtml(d, src, cls = 'photo') {
  return src
    ? `<div class="${cls}"><img src="${src}" alt=""></div>`
    : `<div class="${cls} initials"><span>${esc(initials(d))}</span></div>`;
}

// Regroupe les expériences par « rubrique » (ex. « Expérience en officine »).
function groupExperiences(d) {
  const groups = [];
  for (const e of d.experiences || []) {
    const title = e.rubrique || d.titreExperiences || 'Expériences professionnelles';
    let g = groups.find((x) => x.title === title);
    if (!g) groups.push((g = { title, items: [] }));
    g.items.push(e);
  }
  return groups;
}

const contactItems = (d) => {
  const c = d.contact || {};
  return [
    c.telephone && ['phone', c.telephone],
    c.email && ['mail', c.email],
    c.adresse && ['pin', c.adresse],
    c.linkedin && ['linkedin', c.linkedin],
    c.site && ['globe', c.site],
    c.permis && ['car', c.permis],
  ].filter(Boolean);
};

// Niveau de langue -> pourcentage (si « score » n'est pas donné).
function langScore(l) {
  if (typeof l.score === 'number') return l.score;
  const n = (l.niveau || '').toLowerCase();
  if (/maternelle|natif|bilingue/.test(n)) return 100;
  if (/courant|c1|c2/.test(n)) return 85;
  if (/avanc|b2/.test(n)) return 70;
  if (/interm|b1/.test(n)) return 55;
  if (/scolaire|a2|notions/.test(n)) return 35;
  if (/débutant|a1/.test(n)) return 20;
  return 60;
}

// Une compétence peut être un texte ou { "nom": "...", "score": 0-100 }.
const label = (x) => (typeof x === 'string' ? x : x?.nom ?? '');
const score = (x) => (typeof x === 'object' && typeof x?.score === 'number' ? x.score : null);
const list = (arr, cls = '') =>
  arr && arr.length ? `<ul class="${cls}">${arr.map((x) => `<li>${esc(label(x))}</li>`).join('')}</ul>` : '';

// Icône devinée d'après un centre d'intérêt (« Voyages » -> avion…).
function hobbyIcon(t) {
  const s = t.toLowerCase();
  if (/voyag/.test(s)) return 'plane';
  if (/musi|chant/.test(s)) return 'music';
  if (/lect|livre|écri|ecri/.test(s)) return 'book';
  if (/ciné|cine|film|série|serie/.test(s)) return 'film';
  if (/photo/.test(s)) return 'camera';
  if (/sport|foot|basket|course|natation|danse|fitness|marche/.test(s)) return 'sport';
  if (/cuisin|pâtiss|patiss/.test(s)) return 'food';
  if (/bénévol|benevol|associ|humain|social/.test(s)) return 'users';
  if (/informat|tech|jeu/.test(s)) return 'monitor';
  return 'heart';
}

// Bloc de tâches d'une expérience, avec le résultat mis en valeur.
const tasks = (e) =>
  `<ul class="tasks">${(e.taches || []).map((t) => `<li>${esc(t)}</li>`).join('')}${
    e.resultat ? `<li class="res">${esc(e.resultat)}</li>` : ''
  }</ul>`;

function shell({ title, fonts, css, body, fs: baseFs }) {
  return `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>${esc(title)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?${fonts}&display=swap" rel="stylesheet">
<style>
@page { size: A4; margin: 0; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
html { font-size: ${baseFs}pt; }
body { margin: 0; }
ul { margin: 0; padding: 0; }
p { margin: 0; }
.ic { width: 1em; height: 1em; flex: none; }
.page { width: 210mm; height: 297mm; overflow: hidden; position: relative; }
body.multi .page { height: auto; min-height: 297mm; overflow: visible; }
.job, .edu { break-inside: avoid; }
${css}
</style></head><body>${body}</body></html>`;
}

module.exports = { label, score, hobbyIcon, esc, icon, photoSrc, photoHtml, groupExperiences, contactItems, langScore, list, tasks, shell };
