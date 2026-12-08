// Modèle « Vague » : page blanche encadrée de vagues bleu nuit et cyan,
// photo ronde en haut à gauche, titres en bandeaux, barres de niveau.
// Inspiré du CV « Adrian Rafael ».
const { esc, icon, photoHtml, groupExperiences, contactItems, langScore, label, score, hobbyIcon, tasks, shell } = require('../lib/common');

const DEFAULT = { fond: '#273a52', accent: '#19a7d8', texte: '#2b2f36', papier: '#ffffff' };

module.exports = function vague(d, photo, fs) {
  const c = { ...DEFAULT, ...(d.couleurs || {}) };
  const bar = (v) => `<span class="bar"><i style="width:${v}%"></i></span>`;
  const side = [];
  side.push(`<section><h3>Contact</h3><ul class="contact">${contactItems(d)
    .map(([i, v]) => `<li><span class="bubble">${icon(i)}</span><span>${esc(v)}</span></li>`)
    .join('')}</ul></section>`);
  if (d.competences?.length)
    side.push(`<section><h3>Compétences</h3><ul class="lvl">${d.competences
      .map((x) => (score(x) != null ? `<li><b>${esc(label(x))}</b>${bar(score(x))}</li>` : `<li class="dot">${esc(label(x))}</li>`))
      .join('')}</ul></section>`);
  if (d.logiciels?.length) side.push(`<section><h3>Informatique</h3><ul class="lvl">${d.logiciels.map((x) => `<li class="dot">${esc(label(x))}</li>`).join('')}</ul></section>`);
  if (d.langues?.length)
    side.push(`<section><h3>Langues</h3><ul class="lvl">${d.langues
      .map((l) => `<li><b>${esc(l.nom)}</b>${bar(langScore(l))}</li>`)
      .join('')}</ul></section>`);
  if (d.qualites?.length) side.push(`<section><h3>Qualités</h3><ul class="lvl">${d.qualites.map((x) => `<li class="dot">${esc(x)}</li>`).join('')}</ul></section>`);
  if (d.interets?.length)
    side.push(`<section><h3>Loisirs</h3><div class="hobbies">${d.interets
      .map((h) => `<div><span class="bubble big">${icon(hobbyIcon(h))}</span><small>${esc(h)}</small></div>`)
      .join('')}</div></section>`);

  const row = (date, head, sub, body) =>
    `<div class="row"><div class="when">${esc(date)}</div><div><div class="what">${esc(head)}</div>${sub ? `<div class="sub">${esc(sub)}</div>` : ''}${body || ''}</div></div>`;
  const main = [];
  if (d.profil) main.push(`<section><h2>Profil</h2><p class="profil">${esc(d.profil)}</p></section>`);
  for (const g of groupExperiences(d))
    main.push(`<section><h2>${esc(g.title)}</h2>${g.items
      .map((e) => row(e.dates, e.entreprise ? `${e.entreprise}${e.lieu ? `, ${e.lieu}` : ''}` : e.poste, e.entreprise ? e.poste : '', tasks(e)))
      .join('')}</section>`);
  if (d.formation?.length)
    main.push(`<section><h2>Formation</h2>${d.formation
      .map((f) => row(f.dates, f.diplome, `${f.etablissement}${f.lieu ? `, ${f.lieu}` : ''}${f.mention ? ` · ${f.mention}` : ''}`))
      .join('')}</section>`);
  if (d.certifications?.length) main.push(`<section><h2>Certifications</h2><ul class="tasks">${d.certifications.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`);
  if (d.references?.length)
    main.push(`<section><h2>Références</h2>${d.references
      .map((r) => row('', r.nom, [r.fonction, r.telephone].filter(Boolean).join(' · ')))
      .join('')}</section>`);

  const css = `
body { font-family: 'Open Sans', 'Inter', sans-serif; color: ${c.texte}; font-size: 1rem; line-height: 1.45; }
html { background: ${c.papier}; }
.page { display: grid; grid-template-columns: 70mm 1fr; padding-top: 60mm; padding-bottom: 20mm; }
body.multi .page { padding-bottom: 28mm; }
.top, .bottom { position: absolute; left: 0; width: 210mm; }
.top { top: 0; height: 62mm; } .bottom { bottom: 0; height: 24mm; }
.photo { position: absolute; top: 6mm; left: 12mm; width: 46mm; height: 46mm; border-radius: 50%; overflow: hidden; border: 1.6mm solid #fff; background: #e6eef5; z-index: 2; box-shadow: 0 1mm 3mm rgba(0,0,0,.18); }
.photo img { width: 100%; height: 100%; object-fit: cover; }
.photo.initials { display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 3rem; color: ${c.fond}; }
.ident { position: absolute; top: 9mm; left: 76mm; right: 10mm; color: #fff; z-index: 2; }
h1 { margin: 0; font-size: 2.7rem; font-weight: 800; text-transform: uppercase; letter-spacing: .02em; line-height: 1.05; }
h1 span { color: ${c.accent}; }
.role { font-size: 1.35rem; letter-spacing: .06em; opacity: .9; margin-top: .25rem; }
aside { padding: 2mm 7mm 0 9mm; }
aside h3 { text-align: center; text-transform: uppercase; color: ${c.fond}; font-size: 1.45rem; font-weight: 800; letter-spacing: .04em; margin: 0 0 .6rem; }
aside section { margin-bottom: 1.2rem; }
.contact { list-style: none; } .contact li { display: flex; gap: .6rem; align-items: center; margin-bottom: .5rem; word-break: break-word; font-size: .95em; }
.bubble { width: 1.9rem; height: 1.9rem; border-radius: 50%; background: ${c.accent}; color: #fff; display: flex; align-items: center; justify-content: center; flex: none; }
.bubble .ic { width: 1rem; height: 1rem; }
.bubble.big { width: 2.5rem; height: 2.5rem; margin: 0 auto .2rem; } .bubble.big .ic { width: 1.25rem; height: 1.25rem; }
.lvl { list-style: none; } .lvl li { display: flex; justify-content: space-between; align-items: center; gap: .6rem; margin-bottom: .4rem; }
.lvl b { font-weight: 700; color: ${c.fond}; font-size: .95em; }
.lvl li.dot { display: block; padding-left: .9rem; position: relative; margin-bottom: .3rem; } .lvl li.dot::before { content: ''; position: absolute; left: 0; top: .55em; width: .4rem; height: .4rem; border-radius: 50%; background: ${c.accent}; }
.bar { width: 45%; height: .45rem; background: #e3eaf0; border-radius: 99px; flex: none; } .bar i { display: block; height: 100%; background: ${c.accent}; border-radius: 99px; }
.hobbies { display: grid; grid-template-columns: repeat(4, 1fr); gap: .4rem; text-align: center; } .hobbies small { font-size: .75em; line-height: 1.15; display: block; }
main { border-left: 1.2px solid #c7ced8; padding: 2mm 10mm 0 7mm; }
h2 { color: #fff; font-size: 1.3rem; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; margin: 0 0 .7rem; padding: .35rem 1rem; background: linear-gradient(100deg, ${c.fond} 0 68%, ${c.accent} 68% 78%, transparent 78%); border-top-right-radius: 2rem; }
main section { margin-bottom: 1rem; }
.profil { text-align: justify; }
.row { display: grid; grid-template-columns: 6.6rem 1fr; gap: .7rem; margin-bottom: .65rem; break-inside: avoid; }
.when { font-weight: 700; color: ${c.fond}; font-size: .9em; }
.what { font-weight: 700; color: ${c.fond}; text-transform: uppercase; font-size: .95em; }
.sub { font-style: italic; color: #4b5563; margin-bottom: .15rem; }
.tasks { padding-left: 1rem; } .tasks li { margin-bottom: .1rem; } .tasks li.res { color: ${c.accent}; font-weight: 600; }`;

  const top = `<svg class="top" viewBox="0 0 210 62" preserveAspectRatio="none"><path d="M0 0 H210 V30 C160 24 120 46 70 42 C40 40 20 52 0 58 Z" fill="${c.fond}"/><path d="M0 58 C20 52 40 40 70 42 C120 46 160 24 210 30 V35 C160 29 120 52 72 48 C42 46 22 57 0 62 Z" fill="${c.accent}"/></svg>`;
  const bottom = `<svg class="bottom" viewBox="0 0 210 24" preserveAspectRatio="none"><path d="M0 6 C60 22 140 0 210 12 V24 H0 Z" fill="${c.accent}"/><path d="M0 10 C60 26 140 4 210 16 V24 H0 Z" fill="${c.fond}"/></svg>`;
  const body = `<div class="page">${top}${photoHtml(d, photo)}<div class="ident"><h1><span>${esc(d.prenom)}</span> ${esc(d.nom)}</h1><div class="role">${esc(
    d.titre,
  )}</div></div>
<aside class="fit">${side.join('')}</aside>
<main class="fit">${main.join('')}</main>${bottom}</div>`;

  return shell({ title: `CV – ${d.prenom} ${d.nom}`, fonts: 'family=Open+Sans:ital,wght@0,400;0,600;0,700;0,800;1,400', css, body, fs });
};
